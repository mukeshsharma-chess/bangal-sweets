import { backendApiUrl } from '@/bhavana/lib/backend-api';

export async function proxyCatalogRequest(request, context, resource) {
  try {
    const { path = [] } = await context.params;
    const backendPath = [resource, ...path].map((part) => encodeURIComponent(part)).join('/');
    const query = new URL(request.url).search;
    const headers = new Headers({ accept: request.headers.get('accept') || 'application/json' });
    const contentType = request.headers.get('content-type');
    const authorization = request.headers.get('authorization');
    if (contentType) headers.set('content-type', contentType);
    if (authorization) headers.set('authorization', authorization);

    const method = request.method.toUpperCase();
    const upstream = await fetch(`${backendApiUrl(`${backendPath}${query}`)}`, {
      method,
      headers,
      ...(method === 'GET' || method === 'HEAD' ? {} : { body: await request.arrayBuffer() }),
      cache: 'no-store',
    });
    const responseHeaders = new Headers({ 'cache-control': 'no-store' });
    const upstreamContentType = upstream.headers.get('content-type');
    if (upstreamContentType) responseHeaders.set('content-type', upstreamContentType);
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch (error) {
    console.error(`Catalog proxy failed for ${resource}:`, error);
    return Response.json({ message: 'Catalog backend is unavailable.' }, { status: 502 });
  }
}
