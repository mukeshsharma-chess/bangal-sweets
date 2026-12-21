# Bhavana Sweets API starter

This is an independent API service. It exposes `GET /api/health` and CMS CRUD endpoints for FAQs and offerings, backed by MongoDB. The root application's existing Next.js routes remain in place and keep their URLs and payload shapes.

## Run locally

```sh
cp .env.example .env
npm install
npm run dev
```

The API listens on port 4000. Check `http://localhost:4000/api/health`. CMS routes include `GET/POST /api/faqs`, `GET/PUT/DELETE /api/faqs/:id`, and equivalent offerings routes.

Sweets API:

- `GET /api/sweets/categories` lists the configured sweet categories.
- `GET /api/sweets?category=dry-fruits&search=kaju` lists sweets, optionally filtered by category slug and search text.
- `POST /api/sweets` creates a sweet. Required fields: `name` and `categorySlug` (`baklawa`, `mawa`, `desi-ghee`, or `dry-fruits`). Optional fields include `tag`, `description`, `shelfLife`, `sku`, `packaging`, `imageUrl`, `gallery`, and `art`. The product title is kept the same as `name`. Each packaging option needs a `label` and `price`; the API assigns sequential string IDs starting at `1`. The API sets `category` to `Sweets`; `tag` uses the submitted value or defaults to the selected category name. Pack prices drive the displayed price range. Short description and subcategory are not part of the sweets API.
- `GET /api/sweets/:id`, `PUT /api/sweets/:id`, and `DELETE /api/sweets/:id` manage an individual sweet.

Namkeen API uses the same product fields and CRUD behavior, with records stored separately in the `namkeen` collection:

- `GET /api/namkeen/categories` lists configured namkeen categories.
- `GET /api/namkeen?category=manwaar&search=bhujia` lists products, optionally filtered by category slug and search text.
- `POST /api/namkeen` creates a namkeen item with `name`, `categorySlug`, optional editable `tag`, `description`, `shelfLife`, `sku`, `imageUrl`, and `packaging` (`label` and `price`; IDs are assigned automatically).
- `GET /api/namkeen/:id`, `PUT /api/namkeen/:id`, and `DELETE /api/namkeen/:id` manage an individual item.

Example create request:

```sh
curl -X POST http://localhost:4000/api/sweets -H 'Content-Type: application/json' -d '{"name":"Kaju Katli","categorySlug":"dry-fruits","description":"Cashew mithai","shelfLife":"15 Days","sku":"JS-021","packaging":[{"label":"250 g","price":600}]}'
```

Set `MONGODB_URI` and `MONGODB_DB` in `.env`; never commit credentials.

## Migration layout

- `src/config`: MongoDB connection and runtime configuration
- `src/models`: MongoDB collection adapters for FAQs and offerings
- `src/routes`: migrate API groups from `../src/app/api`
- `src/middleware`: move authentication and request validation out of Next.js
- `src/services`: isolate payment, email, SMS, and upload integrations

The migration must preserve existing URL shapes (for example `/api/pujas`, `/api/users/login`, and `/api/payment/order`) because the current CMS and storefront call those endpoints. Keep the root app's current API base URL until all endpoint groups it uses have been migrated; switching it early would send unsupported requests to this service.
