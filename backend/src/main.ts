import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Serve local uploaded images when Supabase Storage is not configured yet
  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  const corsOrigin = configService.get<string>(
    'CORS_ORIGIN',
    'http://localhost:3000',
  );
  app.enableCors({
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
    credentials: true,
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const enableSwagger =
    configService.get<string>('ENABLE_SWAGGER', 'true') !== 'false';

  if (enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Wiki Moon API')
      .setDescription(
        'REST API สำหรับเว็บบทสรุปเกมหลายเกม (Multi-Game Walkthrough & Wiki) — ป้องกันด้วย X-API-Key, Rate Limiting และ JWT Admin Auth',
      )
      .setVersion('1.0.0')
      .addApiKey(
        {
          type: 'apiKey',
          name: 'x-api-key',
          in: 'header',
          description: 'แนบ Developer API Key (wm_live_...) ที่ได้รับอนุมัติ',
        },
        'api-key',
      )
      .addBearerAuth()
      .addSecurityRequirements('api-key')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = configService.get<number>('PORT', 4000);
  await app.listen(port);
  console.log(`Wiki Moon API running at http://localhost:${port}/api`);
  if (enableSwagger) {
    console.log(`Swagger Docs available at http://localhost:${port}/api/docs`);
  }
}

void bootstrap();
