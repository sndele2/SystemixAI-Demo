# PreQuoteBot

Demo project for Netlify + n8n integration.
- Deploys to Netlify with GitHub integration
- Uses Netlify Functions in /functions for secure API calls
- Redirect rule maps /api/bot → function
- Env vars: N8N_WEBHOOK_URL, N8N_HEADER_NAME, N8N_HEADER_VALUE (set in Netlify dashboard)

## Netlify Proxy for n8n (Header Auth) + Health Check

All browser requests go through a Netlify function that injects custom header authentication for n8n.

### Environment Variables (Netlify -> Site Settings -> Environment)
- `N8N_WEBHOOK_URL` = https://systemixai.app.n8n.cloud/webhook/427c3729-0d16-412e-baa3-00d141c95a65
- `N8N_HEADER_NAME` = Custom header name (e.g. "x-bot-token", "Authorization", etc.)
- `N8N_HEADER_VALUE` = Secret value for the custom header

> After changing env vars, **trigger a new deploy**.

### Endpoints
- Proxy: `/.netlify/functions/proxy-n8n` (POST)
- Health: `/.netlify/functions/health` (GET)

### Test
```bash
chmod +x test-proxy.sh test-health.sh
./test-health.sh   # should return 200 and env booleans true
./test-proxy.sh    # should return your n8n workflow response (2xx)
```

## Local Development
- Install Netlify CLI: `npm i -g netlify-cli`
- Run `netlify dev` to test locally at http://localhost:8888
- Test function: `curl -X POST http://localhost:8888/.netlify/functions/proxy-n8n -H 'Content-Type: application/json' --data '{"message":"test"}'`

## Deployment
- Push this repo to GitHub
- On Netlify: Add new site → Import from Git → select repo
- Publish directory: `dist/`
- Env vars: add N8N_WEBHOOK_URL, N8N_HEADER_NAME, N8N_HEADER_VALUE in Site Settings → Environment variables
- Deploy summary should show "2 functions deployed"# Trigger deployment Thu Oct  9 17:47:44 CDT 2025
# Deployment Test Thu Oct  9 17:55:25 CDT 2025
