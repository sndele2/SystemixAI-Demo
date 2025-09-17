exports.handler = async (event) => {
  const origin = event.headers.origin || "*";
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }};
  }
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

  const creds = Buffer.from(`${process.env.N8N_USER}:${process.env.N8N_PASS}`).toString("base64");
  const N8N_WEBHOOK = "https://systemixai.app.n8n.cloud/webhook/427c3729-0d16-412e-baa3-00d141c95a65";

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
  return {
    statusCode: resp.status,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Content-Type": resp.headers.get("content-type") || "application/json",
      "Vary": "Origin"
    },
    body: text
  };
};