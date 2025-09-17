const $ = (id) => document.getElementById(id);

// load/save endpoint
(function initEndpoint(){
  const saved = localStorage.getItem('pq_endpoint');
  if(saved){ $('endpoint').value = saved; }
  $('saveEndpoint').onclick = () => {
    const v = $('endpoint').value.trim();
    localStorage.setItem('pq_endpoint', v);
    alert('Saved');
  };
})();

// tabs
(function initTabs(){
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(btn => btn.onclick = () => {
    document.querySelectorAll('.tab, .tabpane').forEach(el => el.classList.remove('active'));
    btn.classList.add('active');
    $(btn.dataset.tab).classList.add('active');
  });
})();

function setOut(el, data){
  el.textContent = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
}

async function postJSON(payload, outEl){
  const url = $('endpoint').value.trim();
  if(!url || !/^https?:\/\//i.test(url)) { setOut(outEl, 'Set a valid Trigger URL.'); return; }
  setOut(outEl, { sending_to:url, payload });
  try{
    const res = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(payload) });
    const text = await res.text();
    try { setOut(outEl, JSON.parse(text)); } catch { setOut(outEl, text); }
  }catch(e){ setOut(outEl, 'Fetch error (likely CORS)\n\n' + (e?.message || e)); }
}

// lead form
$('sendLead').onclick = () => {
  const payload = {
    cust_name: $('cust_name').value || undefined,
    cust_phone: $('cust_phone').value || undefined,
    cust_email: $('cust_email').value || undefined,
    cust_location: $('cust_location').value || undefined,
    trade: $('trade').value || undefined,
    urgency: $('urgency').value || undefined,
    range_low: Number($('range_low').value) || undefined,
    range_high: Number($('range_high').value) || undefined,
    currency: $('currency').value || undefined,
    job_description: $('job_description').value || undefined,
    images: $('images').value || undefined,
    booking_link: $('booking_link').value || undefined
  };
  postJSON(payload, $('outLead'));
};

$('fillGood').onclick = () => {
  $('cust_name').value = 'Jane Doe';
  $('cust_phone').value = '+1 555 123 4567';
  $('cust_email').value = 'jane@example.com';
  $('cust_location').value = 'Austin, TX';
  $('trade').value = 'plumbing';
  $('urgency').value = 'standard';
  $('range_low').value = 300;
  $('range_high').value = 600;
  $('currency').value = 'USD';
  $('job_description').value = 'Leaking pipe under kitchen sink; slow drip, accessible.';
  $('images').value = '';
  $('booking_link').value = 'https://calendly.com/your-link/15min';
};

$('fillMissing').onclick = () => {
  $('cust_name').value = '';
  $('cust_phone').value = '';
  $('cust_email').value = '';
  $('cust_location').value = 'Denver, CO';
  $('trade').value = 'electrical';
  $('urgency').value = '';
  $('range_low').value = '';
  $('range_high').value = '';
  $('currency').value = 'USD';
  $('job_description').value = 'Breaker tripping intermittently in the kitchen; not sure why.';
  $('images').value = '';
  $('booking_link').value = '';
};

$('fillUrgent').onclick = () => {
  $('cust_name').value = 'Mark';
  $('cust_phone').value = '+1 555 987 6543';
  $('cust_email').value = 'mark@example.com';
  $('cust_location').value = 'Miami, FL';
  $('trade').value = 'hvac';
  $('urgency').value = 'emergency';
  $('range_low').value = 150;
  $('range_high').value = 300;
  $('currency').value = 'USD';
  $('job_description').value = 'AC stopped working; water leaking from indoor unit. Need asap.';
  $('images').value = '';
  $('booking_link').value = 'https://calendly.com/your-link/30min';
};

// chat
$('sendChat').onclick = () => {
  const message = $('chat_text').value.trim();
  if(!message) { setOut($('outChat'), 'Type a message first.'); return; }
  postJSON({ message }, $('outChat'));
};

// widget
$('renderWidget').onclick = () => {
  const code = $('widget_code').value;
  const frame = document.createElement('iframe');
  frame.style.width = '100%';
  frame.style.height = '360px';
  frame.style.border = '0';
  frame.sandbox = 'allow-scripts allow-same-origin allow-forms';
  frame.srcdoc = `<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head><body>${code}</body></html>`;
  const preview = $('widget_preview');
  preview.innerHTML = '';
  preview.appendChild(frame);
};
