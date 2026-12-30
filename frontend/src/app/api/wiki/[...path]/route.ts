import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = (
  process.env.API_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api'
).replace(/\/$/, '');

const INTERNAL_API_KEY =
  process.env.WIKI_INTERNAL_API_KEY || 'wm-internal-dev-key-change-me';

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const joinedPath = path.map(encodeURIComponent).join('/');
  const queryString = req.nextUrl.search;
  const targetUrl = `${BACKEND_BASE}/${joinedPath}${queryString}`;

  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const authHeader = req.headers.get('authorization');
  if (authHeader) headers.set('authorization', authHeader);

  // If caller explicitly supplied a developer X-API-Key (e.g., API Key tester), forward it directly.
  // Otherwise attach server-only internal API key (never exposed to browser JS).
  const explicitKey = req.headers.get('x-api-key');
  headers.set('x-api-key', explicitKey ?? INTERNAL_API_KEY);

  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor);

  const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
  const bodyBuffer = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body:
        hasBody && bodyBuffer && bodyBuffer.byteLength > 0
          ? bodyBuffer
          : undefined,
      cache: 'no-store',
    });

    const responseBuffer = await upstream.arrayBuffer();
    const resContentType =
      upstream.headers.get('content-type') || 'application/json';

    return new NextResponse(responseBuffer, {
      status: upstream.status,
      headers: {
        'content-type': resContentType,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        statusCode: 502,
        message:
          err instanceof Error
            ? `ไม่สามารถเชื่อมต่อ Backend API ได้: ${err.message}`
            : 'ไม่สามารถเชื่อมต่อ Backend API ได้',
      },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
