# QUEEN LOVÉ

A frontend-only premium beauty storefront and admin management demo built with HTML, CSS and vanilla JavaScript.

## Run

Open the project through VS Code Live Server or any local static server. Start at `index.html`.

- Storefront: `index.html`
- Admin dashboard: `admin/index.html`

The admin sign-in is a frontend demonstration and accepts any non-empty email and password. It is not production authentication.

## Data

Demonstration products, customers and orders are stored in browser `localStorage`. Changes made in the admin dashboard appear in the storefront after refresh. Authentication state uses `sessionStorage`.

No payment is processed and no order or courier integration is live. Replace the local data services and demo authentication with a secure backend before production use.
