export async function handler(event) {
  const cors = {
    'Access-Control-Allow-Origin': 'https://systemixai-demopage.netlify.app',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: cors, body: '' };
  }

  const res = {
    ok: true,
    env: {
      N8N_WEBHOOK_URL: !!process.env.N8N_WEBHOOK_URL,
      N8N_HEADER_NAME: !!process.env.N8N_HEADER_NAME,
      N8N_HEADER_VALUE: !!process.env.N8N_HEADER_VALUE,
      // Add future tokens here, e.g. N8N_BOT_TOKEN
    },
    timestamp: new Date().toISOString(),
  };

  const allPresent = res.env.N8N_WEBHOOK_URL && res.env.N8N_HEADER_NAME && res.env.N8N_HEADER_VALUE;

  return {
    statusCode: allPresent ? 200 : 500,
    headers: { ...cors, 'Content-Type': 'application/json' },
    body: JSON.stringify(res),
  };
}