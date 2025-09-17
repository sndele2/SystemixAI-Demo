exports.handler = async (event) => {
  console.log('RunWorkflow function called:', event.httpMethod, event.path);
  
  const origin = event.headers.origin || "*";
  
  // Handle CORS preflight requests
  if (event.httpMethod === "OPTIONS") {
    console.log('Handling OPTIONS request');
    return { 
      statusCode: 204, 
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    };
  }
  
  if (event.httpMethod !== "POST") {
    console.log('Method not allowed:', event.httpMethod);
    return { 
      statusCode: 405, 
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Content-Type": "application/json",
        "Vary": "Origin"
      },
      body: "Method Not Allowed" 
    };
  }

  try {
    console.log('Processing POST request to OpenAI workflow');
    
    // Parse the incoming message
    const { message } = JSON.parse(event.body);
    
    if (!message) {
      return {
        statusCode: 400,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Content-Type": "application/json",
          "Vary": "Origin"
        },
        body: JSON.stringify({ error: "Message is required" })
      };
    }

    // Check for required environment variable
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY environment variable not set');
      return {
        statusCode: 500,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Content-Type": "application/json",
          "Vary": "Origin"
        },
        body: JSON.stringify({ error: "OpenAI API key not configured" })
      };
    }

    // Your workflow ID
    const workflowId = "wf_68e6a656e800819090006a1ee35303a4047ef4b0a8ab99f7";
    
    console.log('Sending message to OpenAI workflow:', workflowId);
    
    // Call OpenAI Responses API
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        input: message,
        workflow_id: workflowId
      })
    });

    const data = await response.json();
    
    console.log('OpenAI response status:', response.status);
    console.log('OpenAI response data:', JSON.stringify(data, null, 2));

    return {
      statusCode: response.status,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Content-Type": "application/json",
        "Vary": "Origin"
      },
      body: JSON.stringify(data)
    };

  } catch (error) {
    console.error('RunWorkflow function error:', error);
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
