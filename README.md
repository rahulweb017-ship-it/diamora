# DIAMORA — website + admin (client demo)

React (Vite) storefront + Node/Express API + admin panel.

```
npm install
npm run install:all
npm run dev        # store: http://localhost:5173   admin: http://localhost:5173/admin
```

## Admin panel
URL: `/admin`. Demo logins (each staff member has their own account):

| Account | Email | Password | Sees |
|---|---|---|---|
| Owner | owner@diamora.com.au | `diamora-admin` (or `ADMIN_PASSWORD` in `server/.env`) | Everything |
| Fulfilment | dispatch@diamora.com.au | `dispatch-demo` | Orders, Products |

Demo **shopper** account (storefront `/account`): `customer@example.com` / `customer-demo` — has past orders.

Owners add staff under **Team & permissions**: pick a role (Store manager, Fulfilment, Sales consultant, Content editor) or tick individual permissions. The server enforces permissions on every request, not just the menu.

**Homepage slider** (admin → Homepage slider): add, reorder, hide or edit slides — headings, text, buttons, background image or looping video — then Publish.

**Uploads**: product photos, extra gallery photos, product videos and slider backgrounds can be uploaded (button or drag-and-drop) or linked. Files are checked by their contents (JPG/PNG/WebP/AVIF up to 10 MB, MP4/MOV/WebM up to 80 MB) and saved in `server/uploads/`; production should move these to cloud storage with a CDN (e.g. S3 + CloudFront or Cloudinary). Product videos show in the gallery with a play button. Demo videos are free-licence clips from Pexels.

Dashboard (revenue chart, KPIs, payment mix, top sellers, low stock) · Orders (fulfil → shipped → delivered, tracking, notes, refunds, CSV export) · Products & stock (add/edit/archive, ready-to-ship stock counts) · Customers · Enquiries (consultation pipeline) · Discount codes · Lifetime Buyback (calculator, saved calculations, customer requests) · Payments & settings (gateways, ABN, contact details, policy approval, Founding Customer program).

"Reset demo data" in the sidebar (local computer only, refused on the live site) restores the sample products and 90 days of sample orders, and the demo team accounts.

## Payments (Australia)
Gateway: **Stripe** (AUD) — cards, Apple Pay, Google Pay and Afterpay/Clearpay through one integration. PayPal and Zip are listed as optional extras.

- No key → **demo mode**: checkout completes without charging anything.
- Real test payments: copy `server/.env.example` to `server/.env`, set `STRIPE_SECRET_KEY=sk_test_...`, restart. Checkout redirects to Stripe's hosted page (test card 4242 4242 4242 4242).

## Data
`server/db.json` (created on first run) holds products, orders, enquiries and settings. Product data and photos (Unsplash) are illustrative placeholders.

## Customer accounts
Shoppers can create an account or sign in at `/account` (header person icon). Accounts keep order history, saved name/phone/address (pre-filled at checkout) and marketing consent (opt-in, unticked by default). Guest checkout still works. Admin → Customers marks each customer as Registered or Guest.
Not in the demo yet: email verification, password-reset emails, login rate-limiting — add these (or use Shopify customer accounts) before launch.

## Promotions
Admin → **Promotions**: automatic sales with no code needed — percent or fixed amount, for everything / categories / specific products, lab-created only / natural only / both, start and end dates, a product badge and optional announcement-bar text. Sale prices show with the old price struck through, and `/shop/sale` lists everything on promotion. If several promotions match, the customer gets the best one; a discount code can still be used on top at checkout. The server re-applies promotions when pricing every order.

## Stone type (Lab-created / Natural)
Diamond pieces can offer both stone types. In the product editor, tick "Let customers choose" and set a lab-created and a natural price. The product page shows both options with prices. The default stone is the one held in stock; the other is made to order (3–4 weeks). Natural prices in the sample data are illustrative (about 2.4× the lab price).

## Live demo deployment (diamora.com.au)
Server: Contabo (`ssh poozari`), aaPanel-managed nginx.

| What | Where |
|---|---|
| Code | `/www/wwwroot/diamora` (git clone of this repo) |
| Settings | `/www/wwwroot/diamora/server/.env` — API_PORT=4100, admin/staff passwords (not in git) |
| API process | pm2 app `diamora` (`pm2 logs diamora`, `pm2 restart diamora`) |
| Website files | nginx serves `client/dist`; `/api` and `/uploads` proxy to 127.0.0.1:4100 |
| nginx config | `/www/server/panel/vhost/nginx/diamora.com.au.conf` (added by hand, not via the aaPanel UI) |
| SSL | Let's Encrypt via acme.sh, auto-renews |

The demo sends `X-Robots-Tag: noindex` so search engines don't index it before launch.
The server's global npm registry points elsewhere, so always pass `--registry=https://registry.npmjs.org/`.

Update after pushing to GitHub:
```
cd /www/wwwroot/diamora && git pull
cd server && npm ci --omit=dev --registry=https://registry.npmjs.org/ && pm2 restart diamora
cd ../client && npm ci --registry=https://registry.npmjs.org/ && npx vite build
```

## Founding Customer Lifetime Buyback
Amount = price actually paid (after discounts) ÷ 1.1 × 60%, worked out in cents and rounded once (`server/rules.js`, identical copy in `client/src/rules.js`). Each order stores its own percentage, amount and policy version, so later changes never affect past customers. Set the launch date in Payments & settings; with no date, every order is enrolled.

## Pages for Google
Node sends each page with its own title, description, text and structured data (`server/seo.js`), plus `/sitemap.xml`, `/robots.txt` and real 404s. nginx must pass page requests to Node. Replace the `location /` block in the live config with:

```nginx
location / { root /www/wwwroot/diamora/client/dist; index nofile; try_files $uri @app; }
location @app {
  proxy_pass http://127.0.0.1:4100;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  add_header Cache-Control "no-cache";
  add_header X-Robots-Tag "noindex, nofollow" always;  # remove when the client approves the launch
}
```

## Deploying this version
1. Back up `server/db.json` and `server/uploads`.
2. `git pull`, then `npm install` in `server/` (new package: nodemailer) and `npm install && npx vite build` in `client/`.
3. Copy the new colour photos and videos in `server/uploads/catalog/` (not in git).
4. `pm2 restart diamora`, update nginx as above, `nginx -t`, reload.
