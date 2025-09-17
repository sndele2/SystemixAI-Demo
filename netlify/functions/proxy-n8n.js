export async function handler(event) {
  const cors = {
    'Access-Control-Allow-Origin': 'https://systemixai-demopage.netlify.app',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: cors, body: '' };
  }

  try {
    const n8nUrl = process.env.N8N_WEBHOOK_URL;
    const headerName = process.env.N8N_HEADER_NAME;   // e.g. "x-bot-token"
    const headerValue = process.env.N8N_HEADER_VALUE; // secret value

    if (!n8nUrl || !headerName || !headerValue) {
      console.error('Missing env vars: N8N_WEBHOOK_URL, N8N_HEADER_NAME, N8N_HEADER_VALUE');
      return { statusCode: 500, headers: cors, body: 'Server misconfigured: missing env vars' };
    }

    const headers = { 'Content-Type': 'application/json' };
    headers[headerName] = headerValue;

    const res = await fetch(n8nUrl, {
      method: 'POST',
      headers,
      body: event.body || '{}',
    });

    const text = await res.text();
    return { statusCode: res.status, headers: cors, body: text };
  } catch (err) {
    console.error('Proxy error:', err);
    return { statusCode: 502, body: `Proxy error: ${err.message}` };
  }
}