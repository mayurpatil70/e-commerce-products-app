# Mizaat: shop and tour packages

React website, Java Spring Boot API, Neon PostgreSQL database.

## Run it on your computer

You need Java 17 or newer, Maven 3.6.3 or newer, and Node.js 22 or newer.

1. **Database.** Open [console.neon.tech](https://console.neon.tech), choose the project, press **Connect**, turn connection pooling off and copy the connection string.
2. **Settings.** In `backend`, copy `.env.example` to `.env`. Paste the connection string into `DATABASE_URL`. Fill in `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 or more characters) for your own admin login.
3. **Start the API.**

   ```
   cd backend
   mvn spring-boot:run
   ```

   The first start creates every table, adds the sample products and tours, and creates your admin login.
4. **Start the website** in a second terminal.

   ```
   cd frontend
   npm install
   npm run dev
   ```

Open http://localhost:5173. The admin panel is at http://localhost:5173/admin.

## Before real customers use it

- [ ] Put your business name, phone, WhatsApp, email, address and social links in `frontend/src/site.js`. If you change the name, also change it in `frontend/index.html` and `frontend/public/manifest.json`.
- [ ] Replace the sample products, prices, tours and departure dates from the admin panel. The photos are free stock photos from Unsplash, not your stock. Customers must see the item they will receive, so upload your own.
- [ ] Rewrite the policies in `frontend/src/pages/Policy.jsx` to match how you work, and have them checked.
- [ ] Turn on online payment (below), and make one test payment and one refund.
- [ ] Check what registrations your business needs, such as GST.

## Online payment

Cash on delivery works at once. For UPI, cards and net banking:

1. Create a Razorpay account and generate **test** keys.
2. Put them in `backend/.env` as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, then restart the API.
3. In the Razorpay dashboard, set payments to be captured automatically.
4. Use live keys only after a test payment works.

Refunds are sent from the Razorpay dashboard. The admin panel shows which ones are due and lets you mark them as done.

## Put it online

**One server.** The `Dockerfile` packs the website and API together. On Render, Railway, or any Docker host, point to this folder and set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and the Razorpay keys as environment variables.

**Two servers.** Host `frontend` on Vercel with `VITE_API_URL` set to the API address, and host the API elsewhere with `ALLOWED_ORIGINS` set to the website address. Vercel cannot run Spring Boot directly.

**Your own domain.** Add `mizaat.in` in your host's domain settings and follow its DNS steps. With two servers, set `ALLOWED_ORIGINS` to `https://mizaat.in,https://www.mizaat.in`.

**Demo shop.** Until the website can reach an API, it shows the sample products from `frontend/src/demo-data.json` with a note that orders are not open. Once `VITE_API_URL` is set, or the website and API share one address, the real shop is used and demo mode never appears.

## Phone app

The website installs like an app. On Android or a computer, use **Browse > Install app**. On an iPhone, open it in Safari and choose **Share > Add to Home Screen**. This is a web app, not an App Store or Play Store listing.

## What is inside

```
backend/src/main/java/in/mizaat
  auth      accounts, sign-in, passwords
  catalog   products, search, reviews, wishlist
  order     cart prices, orders, returns, Razorpay
  tour      tours, departures, bookings
  admin     everything the shop team can change
  site      addresses, enquiries, newsletter, pictures
  config    database, security, page addresses
backend/src/main/resources
  application.yml   shop rules: delivery fee, free delivery limit, return days
  db/               tables and sample data
frontend/src
  site.js   business details
  pages     customer pages
  admin     admin panel
```

## Good to know

- Prices, coupons, stock and seats are always checked by the API, so two people cannot buy the last piece.
- An unpaid online order gives its stock back after 30 minutes. The API asks Razorpay first, in case the customer did pay.
- Uploaded pictures are kept in the database. That is simple and fine for a small shop. For thousands of photos, move them to a storage service.
- The app sends no email or SMS. A customer who forgets their password contacts you, and you create a one-time link in **Customers**.
- Sample coupons: `NAMASTE10` and `SHAADI500`. Change or delete them in **Coupons**. Only coupons marked "Show on the Offers page" are public.
