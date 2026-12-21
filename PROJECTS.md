# Current project layout

| Area | Location | Notes |
|---|---|---|
| Bhavana storefront | `src/app/(storefront)` and `src/bhavana` | Root site routes use the copied Bhavana UI and local JSON catalog. |
| Bhavana CMS | `src/app/admin` | Existing admin functions and styling are retained with Bhavana branding. |
| Bhavana APIs | `src/app/api` | Existing route URLs and payloads are retained over MongoDB-backed model adapters. |
| Shared setup | `src/redux`, `src/sagas`, `services`, `helper`, `src/models` | Preserved for the existing admin/API architecture. |
| Standalone API starter | `backend/` | Separate partial migration with FAQ and offering endpoints. |

The Bhavana storefront is not yet connected to the CMS catalog. It reads products and categories from `src/bhavana/data` and stores cart/wishlist state in browser local storage. The APIs now expect MongoDB credentials from `MONGODB_URI` and the database name from `MONGODB_DB` (default `bhavana_sweets`). Existing SQL data is not migrated automatically; import it into MongoDB before switching production traffic.
