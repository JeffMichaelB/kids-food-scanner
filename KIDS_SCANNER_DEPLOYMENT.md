# Kids Food Scanner - Deployment Guide

This guide covers the deployment of the Kids Food Scanner app, including both the client-side React Native app and the server-side Supabase infrastructure.

## 🏗️ Architecture Overview

- **Client**: React Native (Expo) app with TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (email/password + Google)
- **Edge Functions**: Supabase Edge Functions (Deno)
- **External APIs**: Open Food Facts, OpenAI GPT-4
- **Subscriptions**: RevenueCat for premium features
- **Caching**: Local AsyncStorage + Supabase caching tables

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI (`npm install -g @expo/cli`)
- Supabase CLI (`npm install -g supabase`)
- Supabase account and project
- OpenAI API key
- RevenueCat account (optional for premium features)

## 🚀 Deployment Steps

### 1. Supabase Setup

#### Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key
3. Set up environment variables

#### Deploy Database Schema
```bash
# Initialize Supabase in your project
supabase init

# Link to your remote project
supabase link --project-ref YOUR_PROJECT_REF

# Push the schema
supabase db push

# Run migrations
supabase migration up
```

#### Configure Environment Variables
Create a `.env` file in your project root:
```env
# Supabase
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# OpenAI (for Edge Functions)
OPENAI_API_KEY=your-openai-api-key

# RevenueCat (optional)
REVENUECAT_API_KEY=your-revenuecat-api-key

# Google OAuth (optional)
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=your-google-client-id
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=your-google-secret
```

### 2. Deploy Edge Functions

```bash
# Deploy all Edge Functions
supabase functions deploy fetch-and-score
supabase functions deploy expert-summary
supabase functions deploy find-alternatives
supabase functions deploy search-products
supabase functions deploy entitlements-sync

# Set secrets for Edge Functions
supabase secrets set OPENAI_API_KEY=your-openai-api-key
supabase secrets set REVENUECAT_API_KEY=your-revenuecat-api-key
```

### 3. Seed Reference Data

Run the following SQL in your Supabase SQL editor to seed reference data:

```sql
-- This data is already included in the schema.sql file
-- Age bands, nutrient limits, additives reference, etc.
-- Check supabase/schema.sql for the complete seed data
```

### 4. Configure Authentication

#### Enable Google OAuth (Optional)
1. Go to Authentication > Providers in Supabase dashboard
2. Enable Google provider
3. Add your Google OAuth credentials
4. Add redirect URLs for your app

#### Configure Email Templates (Optional)
1. Go to Authentication > Templates
2. Customize email templates for signup, password reset, etc.

### 5. RevenueCat Setup (Optional)

#### Create RevenueCat Project
1. Create account at [revenuecat.com](https://revenuecat.com)
2. Create a new project
3. Configure products (e.g., "premium_monthly", "premium_yearly")
4. Set up webhook to sync with Supabase

#### Configure Webhook
1. In RevenueCat dashboard, go to Integrations > Webhooks
2. Add webhook URL: `https://your-project.supabase.co/functions/v1/entitlements-sync`
3. Select events: Initial Purchase, Renewal, Cancellation, etc.

### 6. Client App Configuration

#### Update Supabase Configuration
Update `src/utils/api/supabaseClient.ts` with your Supabase credentials:

```typescript
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'your-url';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-key';
```

#### Install Dependencies
```bash
npm install
```

#### Configure App Config
Update `app.config.ts` with your app details:

```typescript
export default {
  expo: {
    name: "Kids Food Scanner",
    slug: "kids-food-scanner",
    // ... other config
  },
};
```

### 7. Build and Deploy Client App

#### Development Build
```bash
# Start development server
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android
```

#### Production Build
```bash
# Build for iOS
eas build --platform ios --profile production

# Build for Android
eas build --platform android --profile production

# Submit to app stores
eas submit --platform ios
eas submit --platform android
```

## 🔧 Configuration Details

### Edge Functions Environment Variables

The following environment variables need to be set in Supabase:

- `OPENAI_API_KEY`: Your OpenAI API key for expert summaries
- `REVENUECAT_API_KEY`: RevenueCat API key for subscription management

### Database Indexes

The schema includes optimized indexes for:
- Product barcode lookups
- Full-text search on product names/brands
- User-specific queries (scan history, favorites)
- Age band and category filtering

### Caching Strategy

- **Client Cache**: 7-day TTL for product data using AsyncStorage
- **Server Cache**: 24-hour TTL for alternatives, 7-day TTL for expert summaries
- **Open Food Facts**: ETag-based caching with 24-hour fallback

## 📊 Monitoring and Analytics

### Supabase Dashboard
- Monitor API usage and performance
- Track user authentication and activity
- Review Edge Function logs and errors

### RevenueCat Dashboard
- Track subscription metrics
- Monitor conversion rates
- Analyze revenue trends

### Recommended Monitoring
- Set up alerts for API rate limits
- Monitor Edge Function execution times
- Track user engagement metrics

## 🔒 Security Considerations

### Row Level Security (RLS)
- Enabled on all user-specific tables
- Users can only access their own data
- Service role bypasses RLS for Edge Functions

### API Rate Limiting
- Free tier: 10 scans per day per user
- Premium: Unlimited scans
- Implemented in `fetch-and-score` Edge Function

### Data Privacy
- No personal health data stored
- User preferences stored with consent
- GDPR-compliant data handling

## 🐛 Troubleshooting

### Common Issues

1. **Edge Function Timeouts**
   - Check OpenAI API response times
   - Verify Open Food Facts API availability
   - Review function logs in Supabase dashboard

2. **Authentication Issues**
   - Verify Google OAuth configuration
   - Check redirect URLs
   - Review Supabase Auth logs

3. **Database Performance**
   - Monitor query performance
   - Check index usage
   - Review connection pooling settings

4. **RevenueCat Integration**
   - Verify webhook configuration
   - Check entitlement sync logs
   - Test subscription flows

### Support Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Expo Documentation](https://docs.expo.dev/)
- [RevenueCat Documentation](https://docs.revenuecat.com/)
- [Open Food Facts API](https://wiki.openfoodfacts.org/API)

## 📈 Scaling Considerations

### Database Scaling
- Monitor connection usage
- Consider read replicas for heavy read workloads
- Implement database connection pooling

### Edge Function Scaling
- Functions auto-scale with Supabase
- Monitor execution times and memory usage
- Consider caching strategies for expensive operations

### Client Performance
- Implement progressive loading
- Optimize image loading and caching
- Use React Native performance monitoring tools

## 🔄 Maintenance

### Regular Tasks
- Update Open Food Facts data
- Monitor and update additive reference data
- Review and update age-band nutrition guidelines
- Update expert summary prompts based on user feedback

### Updates
- Keep dependencies updated
- Monitor Expo SDK updates
- Review Supabase feature updates
- Update OpenAI model versions as needed

---

This deployment guide provides a comprehensive overview of setting up the Kids Food Scanner app. For specific technical issues, refer to the individual service documentation or create an issue in the project repository.
