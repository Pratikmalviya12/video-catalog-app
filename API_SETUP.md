# API Configuration Guide

## StreamingAvailability API Setup

This app uses the StreamingAvailability API from RapidAPI to provide real-time streaming information for movies.

### Step 1: Get Your API Key

1. Go to [RapidAPI StreamingAvailability](https://rapidapi.com/movie-of-the-night-movie-of-the-night-default/api/streaming-availability/)
2. Sign up for a free RapidAPI account if you don't have one
3. Subscribe to the StreamingAvailability API
   - **Free Tier Available**: 100 requests per month
   - **Paid Tiers**: Higher limits available if needed

### Step 2: Configure Your Environment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and replace `your_rapidapi_key_here` with your actual API key:
   ```
   VITE_RAPIDAPI_KEY=your_actual_api_key_here
   ```

### Step 3: Restart Development Server

After adding your API key, restart your development server:
```bash
npm run dev
```

### Step 4: Verify Setup

1. Open the app and navigate to any movie details page
2. Look for the "Where to Watch" section
3. If configured correctly, you should see real streaming availability data
4. If not configured, you'll see a message about API configuration

### Troubleshooting

- **Still seeing "API key not configured"**: Make sure you restarted the dev server after adding the key
- **Getting API errors**: Verify your RapidAPI subscription is active
- **No streaming data**: The API may not have data for all movies - this is normal

### API Limits

- **Free Tier**: 100 requests/month
- **Rate Limiting**: Be mindful of usage to stay within limits
- **Caching**: The app caches responses for 24 hours to reduce API calls

### Security Note

The API key is exposed in the browser (required for client-side apps). Only use this setup for development or if you're comfortable with the exposure. For production apps handling sensitive data, consider a backend proxy.