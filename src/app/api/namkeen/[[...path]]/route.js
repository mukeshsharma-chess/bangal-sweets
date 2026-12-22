import { proxyCatalogRequest } from '@/app/api/_lib/backend-proxy';

export const dynamic = 'force-dynamic';

export const GET = (request, context) => proxyCatalogRequest(request, context, 'namkeen');
export const POST = (request, context) => proxyCatalogRequest(request, context, 'namkeen');
export const PUT = (request, context) => proxyCatalogRequest(request, context, 'namkeen');
export const DELETE = (request, context) => proxyCatalogRequest(request, context, 'namkeen');
