# Netlify Deployment Setup

## Quick Setup

### 1. Connect Repository to Netlify
1. Go to [Netlify Dashboard](https://app.netlify.com/)
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **"Deploy with GitHub"** (or your Git provider)
4. Select your repository
5. Configure build settings:
   - **Publish directory**: `dist` (or leave blank if using root)
   - **Build command**: Leave blank (or `npm run build` if you have one)

### 2. Set Environment Variables
In Netlify Dashboard → Site settings → Environment variables:
- `N8N_USER` = your n8n username
- `N8N_PASS` = your n8n password

### 3. Expected Deploy Summary
After deployment, you should see:
- ✅ **"1 function deployed"** (not "No functions deployed")
- ✅ **"3 redirect rules processed"** 
- ✅ **"4 header rules processed"**

### 4. Test Your Function
- Visit `/api/bot` endpoint to test the function
- Check Netlify function logs for any errors

## Local Development

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Test locally with functions
npm run dev

# Deploy to production
npm run deploy
```

## Troubleshooting

- **"No functions deployed"** → Check that `functions/` folder exists at repo root
- **404 on `/api/bot`** → Verify `_redirects` file contains the correct route
- **Function errors** → Check Netlify function logs in dashboard
