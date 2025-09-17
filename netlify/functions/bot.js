exports.handler = async (event) => {
  console.log('Function called:', event.httpMethod, event.path);
  
  const origin = event.headers.origin || "*";
  if (event.httpMethod === "OPTIONS") {
    console.log('Handling OPTIONS request');
    return { statusCode: 204, headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }};
  }
  if (event.httpMethod !== "POST") {
    console.log('Method not allowed:', event.httpMethod);
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    console.log('Processing POST request');
    const creds = Buffer.from(`${process.env.N8N_USER}:${process.env.N8N_PASS}`).toString("base64");
    const N8N_WEBHOOK = "https://systemixai.app.n8n.cloud/webhook/427c3729-0d16-412e-baa3-00d141c95a65";

    console.log('Forwarding to n8n webhook:', N8N_WEBHOOK);
    const resp = await fetch(N8N_WEBHOOK, {
      method: "POST",
      headers: {
        "Content-Type": event.headers["content-type"]?.includes("application/json")
          ? "application/json"
          : (event.headers["content-type"] || "application/json"),
        "Authorization": `Basic ${creds}`
      },
      body: event.body || ""
    });

    const text = await resp.text();
    console.log('n8n response status:', resp.status);
    return {
      statusCode: resp.status,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Content-Type": resp.headers.get("content-type") || "application/json",
        "Vary": "Origin"
      },
      body: text
    };
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Content-Type": "application/json",
        "Vary": "Origin"
      },
      body: JSON.stringify({ error: error.message })
    };
  }
};