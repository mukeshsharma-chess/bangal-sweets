import { proxyCatalogRequest } from '@/app/api/_lib/backend-proxy';

export const GET = (request, context) => proxyCatalogRequest(request, context, 'banners');
export const POST = (request, context) => proxyCatalogRequest(request, context, 'banners');
export const PUT = (request, context) => proxyCatalogRequest(request, context, 'banners');
export const DELETE = (request, context) => proxyCatalogRequest(request, context, 'banners');
