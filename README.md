# OFF FORM storefront

A frontend prototype for a fictional clothing label. The storefront uses plain
HTML, CSS, and JavaScript. Product photography is bundled locally from Unsplash.
Google Fonts load when connected, with local system fonts as fallback.

## Run locally

From this directory, run:

```sh
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000. The site uses hash routes, so the static server
requires no URL rewrites.

The demo stores bag items in localStorage and keeps the most recent demo order
in memory. Refreshing clears the order preview. Account forms clear their fields
when submitted. Checkout and account details are neither saved nor transmitted.

## Flask integration

Serve the files in `dist/` from Flask. The frontend currently uses hash routes
and bundles a sample catalog in `dist/app.js`. Keep those page routes and
replace the corresponding browser data operations with same-origin JSON calls.

| Proposed endpoint | Responsibility |
| --- | --- |
| GET /api/products and GET /api/products/<id> | Read catalog, prices, sizes, and availability from the database |
| GET /api/bag and PUT /api/bag | Load and update a server-backed bag |
| POST /api/auth/register, /login, /logout, /reset | Implement registration, sessions, and password recovery |
| POST /api/orders and GET /api/orders | Validate and create orders, then list orders for the signed-in customer |
| POST /api/stylist | Generate a look from occasion and mood using the current catalog |

Keep passwords, AI credentials, and payment integration on the server. Validate
sizes and quantities against inventory and calculate prices and totals on the
server. Have the stylist return product IDs and explanatory text, and resolve the
IDs against the catalog before displaying recommendations.
