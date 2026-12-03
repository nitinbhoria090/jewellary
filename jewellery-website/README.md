# Royal Jewellers MERN Website

A reusable jewellery catalogue and lightweight e-commerce administration platform for Royal Jewellers. The current catalogue is demonstration content and does not enable checkout or payment processing.

## Structure

- `frontend/` - React, Vite and responsive storefront/admin interface
- `backend/` - Express, MongoDB/Mongoose API

## Local setup

Requirements: Node.js 20+ and MongoDB local or MongoDB Atlas.

### Backend

```powershell
cd jewellery-website/backend
Copy-Item .env.example .env
# Edit .env with MongoDB and optional Cloudinary credentials
npm install
npm run seed
npm run dev
```

The seed creates demonstration products and an administrator. Default credentials come from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`; with no overrides they are `admin@royaljewellers.test` / `ChangeMe123!`. Change these values before deployment.

### Frontend

```powershell
cd jewellery-website/frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Admin login is at `http://localhost:5173/admin/login`.

## Environment variables

### Backend

- `NODE_ENV`: `development` or `production`
- `PORT`: API port
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: long random signing secret
- `CLIENT_ORIGIN`: trusted frontend URL(s), comma-separated
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: image upload credentials
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: seed administrator credentials

### Frontend

- `VITE_API_URL`: public API base URL, normally ending in `/api`

## Testing

```powershell
cd jewellery-website/backend
npm test
cd ../frontend
npm run build
```

Backend tests cover health, public settings, enquiry validation and protected APIs. Run MongoDB-backed integration testing when a database is available.

## Deployment

### Frontend: Vercel

1. Import `jewellery-website/frontend` as a Vercel project.
2. Set build command `npm run build`, output directory `dist`, and framework Vite.
3. Set `VITE_API_URL` to the deployed backend `/api` URL.
4. Configure SPA rewrites to `/index.html`.

### Backend: Render

1. Create a Node web service from `jewellery-website/backend`.
2. Set build command `npm install`; start command `npm start`.
3. Configure all backend environment variables.
4. Set `NODE_ENV=production`, `CLIENT_ORIGIN` to the Vercel origin, and the Atlas connection URI.
5. Run `npm run seed` once from a controlled environment if an initial database is needed.

Use HTTPS and secure cookies in production. Configure MongoDB Atlas network access and Cloudinary. Replace the example sitemap domain and legal copy with the deployed business domain and approved terms.

## Reusing for another jewellery business

Update business settings from `/admin`, add the shop logo and social links, replace demonstration products/categories, and review or replace all sample copy and images. Configure the real WhatsApp number, showroom details and legal policies before launch.

## Known limitations

- Checkout and payments are not enabled.
- Newsletter submission is not connected to an email provider.
- Cloudinary image upload is implemented, but credentials must be configured.
- Sample product purity, pricing and certifications are demonstration values and are not claims of verified facts.
