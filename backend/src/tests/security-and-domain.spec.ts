import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import {
  hashPassword,
  verifyPassword,
} from '../modules/auth/utils/password.util';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard';
import { AdminRole } from '../modules/auth/entities/admin-user.entity';
import { hashApiKey } from '../modules/api-keys/api-keys.service';
import { ApiKeyGuard } from '../modules/api-keys/guards/api-key.guard';
import { MediaService } from '../modules/media/media.service';

function createMockHttpContext(req: Record<string, unknown>) {
  return {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
    getHandler: () => () => undefined,
    getClass: () => class MockController {},
  } as never;
}

test('Password hashing uses unique random salt and verifies securely', () => {
  const h1 = hashPassword('super-secret-pass');
  const h2 = hashPassword('super-secret-pass');
  assert.notEqual(h1, h2, 'Two hashes of the same password must have different salts');
  assert.equal(verifyPassword('super-secret-pass', h1), true);
  assert.equal(verifyPassword('wrong-password', h1), false);
  assert.equal(verifyPassword('super-secret-pass', 'malformed-hash'), false);
});

test('JwtAuthGuard blocks missing/invalid tokens and accepts signed JWT', async () => {
  const jwt = new JwtService({ secret: 'unit-test-secret' });
  const guard = new JwtAuthGuard(jwt);

  await assert.rejects(
    () => guard.canActivate(createMockHttpContext({ headers: {} })),
    UnauthorizedException,
  );

  await assert.rejects(
    () =>
      guard.canActivate(
        createMockHttpContext({
          headers: { authorization: 'Bearer invalid.jwt.token' },
        }),
      ),
    UnauthorizedException,
  );

  const token = await jwt.signAsync({
    sub: 'admin-1',
    username: 'admin',
    displayName: 'Wiki Moon Admin',
    role: AdminRole.ADMIN,
  });
  const req: Record<string, unknown> = {
    headers: { authorization: `Bearer ${token}` },
  };
  const allowed = await guard.canActivate(createMockHttpContext(req));
  assert.equal(allowed, true);
  assert.equal((req.user as { username: string }).username, 'admin');
});

test('ApiKeyGuard blocks unknown keys and allows internal key, active developer key, or valid Admin JWT', async () => {
  const jwt = new JwtService({ secret: 'unit-test-secret' });
  const config = new ConfigService({
    API_KEY_REQUIRED: 'true',
    INTERNAL_API_KEY: 'internal-secret-123',
  });
  const reflector = {
    getAllAndOverride: () => false,
  } as unknown as Reflector;

  const validDevKey = 'wm_live_valid_test_key';
  const apiKeysService = {
    validateRawKey: async (raw: string) =>
      raw === validDevKey
        ? { id: 'k1', name: 'Test Bot', keyPrefix: 'wm_live_valid...' }
        : null,
  } as never;

  const guard = new ApiKeyGuard(reflector, config, apiKeysService, jwt);

  // 1. Missing key -> 401
  await assert.rejects(
    () => guard.canActivate(createMockHttpContext({ method: 'GET', headers: {} })),
    UnauthorizedException,
  );

  // 2. Wrong key -> 401
  await assert.rejects(
    () =>
      guard.canActivate(
        createMockHttpContext({
          method: 'GET',
          headers: { 'x-api-key': 'wm_live_wrong' },
        }),
      ),
    UnauthorizedException,
  );

  // 3. Internal server key -> allowed
  assert.equal(
    await guard.canActivate(
      createMockHttpContext({
        method: 'GET',
        headers: { 'x-api-key': 'internal-secret-123' },
      }),
    ),
    true,
  );

  // 4. Approved developer key -> allowed & attaches owner
  const devReq: Record<string, unknown> = {
    method: 'GET',
    headers: { 'x-api-key': validDevKey },
  };
  assert.equal(await guard.canActivate(createMockHttpContext(devReq)), true);
  assert.equal((devReq.apiKeyOwner as { name: string }).name, 'Test Bot');

  // 5. SHA-256 hash determinism check
  assert.equal(hashApiKey(validDevKey).length, 64);
  assert.equal(hashApiKey(validDevKey), hashApiKey(validDevKey));
});

test('MediaService validates MIME type and file size limits', async () => {
  const config = new ConfigService({ PORT: 4000 });
  const media = new MediaService(config);

  assert.equal(media.getStatus().provider, 'local');

  await assert.rejects(
    () =>
      media.uploadImage({
        originalname: 'evil.exe',
        mimetype: 'application/octet-stream',
        size: 100,
        buffer: Buffer.from('abc'),
      }),
    /PNG, JPG, WEBP/,
  );

  await assert.rejects(
    () =>
      media.uploadImage({
        originalname: 'huge.png',
        mimetype: 'image/png',
        size: 6 * 1024 * 1024,
        buffer: Buffer.alloc(10),
      }),
    /5 MB/,
  );
});
