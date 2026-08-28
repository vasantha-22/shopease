# ShopEase - Modern E-Commerce Application

A production-ready Next.js e-commerce application built with TypeScript, Tailwind CSS, and MongoDB.

## Features

- Customer-facing store with product catalog, search, filters, and sorting
- Shopping cart with localStorage persistence
- Wishlist with localStorage persistence
- Secure authentication (signup, login, logout, profile, password reset)
- Checkout with order placement
- Order history and order details
- Product reviews with ratings
- Admin dashboard with product, order, and customer management
- Razorpay payment integration

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB
- **Payments**: Razorpay

## Prerequisites

- Node.js 18+
- MongoDB database
- Razorpay account (optional, for online payments)

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```
MONGODB_URI=your_mongodb_connection_string
NEXT_PUBLIC_SITE_URL=https://your-production-domain.com
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_public_key_id
```

| Variable | Purpose | Server-side or client-safe | Required |
|----------|---------|----------------------------|----------|
| `MONGODB_URI` | MongoDB connection string | Server-side only | Yes |
| `NEXT_PUBLIC_SITE_URL` | Production site URL for metadata, sitemap, and canonical links | Client-safe (`NEXT_PUBLIC_`) | Yes |
| `RAZORPAY_KEY_ID` | Razorpay secret key ID | Server-side only | Yes (if using online payments) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key | Server-side only | Yes (if using online payments) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay public key ID | Client-safe (`NEXT_PUBLIC_`) | Yes (if using online payments) |

**Important**: Never commit `.env.local` to version control. The `.gitignore` file already excludes `.env*` files.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables (see above).

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Production Deployment

### Pre-Deployment Checklist

- [ ] MongoDB production database is configured and accessible
- [ ] All required environment variables are set in the hosting platform
- [ ] `npm run lint` passes with no errors
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] `npm run build` completes successfully
- [ ] MongoDB network access is configured (IP allowlist, VPC, etc.)
- [ ] Authentication secrets are securely stored in the hosting platform's secret manager
- [ ] Payment environment variables are configured (if using Razorpay)

### Deploy to Vercel

1. Push your code to a GitHub repository.
2. Import the project in [Vercel](https://vercel.com/new).
3. Configure the environment variables in the Vercel project settings.
4. Deploy.

### Post-Deployment Checklist

- [ ] Homepage loads without errors
- [ ] Products load and images display
- [ ] Search, filters, and sorting work
- [ ] Product details page works
- [ ] Add to Cart and Cart persistence work
- [ ] Wishlist works
- [ ] Checkout and order placement work
- [ ] Order history and order details work
- [ ] Login, signup, logout, and profile work
- [ ] Forgot password and reset password work
- [ ] Admin dashboard is accessible only to admin users
- [ ] `/sitemap.xml` is accessible
- [ ] `/robots.txt` is accessible
- [ ] Production build succeeds with no errors

### Deploy to Other Platforms

This is a standard Next.js application. It can be deployed to any platform that supports Next.js, including:

- Netlify
- Railway
- Render
- AWS Amplify
- DigitalOcean App Platform

Ensure the platform supports:
- Node.js 18+
- Serverless/Edge functions (for API routes)
- Environment variable configuration

## MongoDB Setup

1. Create a MongoDB Atlas cluster or use a self-hosted MongoDB instance.
2. Ensure the database is accessible from your deployment platform.
3. Add the connection string to `MONGODB_URI`.
4. The application will create collections automatically on first use.

## Security Notes

- Passwords are hashed with `scrypt` (64-byte output, random salt).
- Session tokens are HTTP-only, secure (in production), and SameSite.
- Admin APIs verify authorization server-side.
- Order APIs verify ownership server-side.
- Product write operations require admin authorization.
- No secrets are exposed to client components.
- All API inputs are validated server-side.

## Performance Considerations

- Product images use external URLs. Consider configuring `next.config.ts` with an image loader for production optimization.
- MongoDB connection pooling is configured via `lib/mongodb.ts`.
- Static pages are pre-rendered where possible.
- Dynamic pages are server-rendered on demand.

## Known Limitations

- Password reset requires an email provider integration (currently logs reset URL in development only).
- No rate limiting on authentication endpoints. Consider adding rate limiting for high-traffic production deployments.
- Guest checkout orders cannot be viewed through `/orders` because they lack a user ID.
