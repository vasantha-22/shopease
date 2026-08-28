# ShopEase Deployment Checklist

## Pre-Deployment

- [ ] **MongoDB**: Production database is running and accessible from the deployment platform.
- [ ] **Environment Variables**: All required variables are configured in the hosting platform:
  - `MONGODB_URI`
  - `RAZORPAY_KEY_ID`
  - `RAZORPAY_KEY_SECRET`
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- [ ] **Secrets**: No secrets are committed to the repository. `.env.local` is gitignored.
- [ ] **Build**: `npm run build` completes successfully.
- [ ] **Lint**: `npm run lint` passes with no errors.
- [ ] **TypeScript**: `npx tsc --noEmit` passes with no errors.

## Security

- [ ] **Authentication**: Session cookies are HTTP-only, secure (production), and SameSite.
- [ ] **Admin Authorization**: All admin APIs verify `getAdminUser()` server-side.
- [ ] **Order Security**: Users cannot access other users' orders.
- [ ] **Input Validation**: All API routes validate inputs server-side.
- [ ] **Error Handling**: No stack traces or sensitive data are returned to clients.

## MongoDB

- [ ] **Connection**: `MONGODB_URI` uses the production database URL.
- [ ] **Network Access**: Deployment platform IP is whitelisted in MongoDB Atlas (if applicable).
- [ ] **Indexes**: Consider adding indexes for:
  - `users.email` (unique)
  - `orders.userId`
  - `orders.createdAt`
  - `reviews.productId`

## Payment (Razorpay)

- [ ] **Environment Variables**: Razorpay keys are set in the hosting platform.
- [ ] **Webhooks**: Configure Razorpay webhooks for payment verification (if applicable).
- [ ] **Testing**: Test payment flow in Razorpay test mode before going live.

## Post-Deployment

- [ ] **Smoke Test**: Verify the following flows work in production:
  - Homepage loads
  - Products load
  - Search/filter/sort works
  - Product details load
  - Add to cart works
  - Checkout works
  - Order placement works
  - Login/signup works
  - Admin dashboard loads (if applicable)
- [ ] **Monitoring**: Set up error monitoring (e.g., Vercel Analytics, Sentry).
- [ ] **Backups**: Ensure MongoDB backups are configured.
