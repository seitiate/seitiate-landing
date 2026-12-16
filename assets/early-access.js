(() => {
  'use strict';
  const API_URL = 'https://seitiate-plus-backend-424038820765.us-central1.run.app/api/v1/early-access/apply';
  const form = document.getElementById('access-form');
  const status = document.getElementById('access-status');
  const draft = document.getElementById('access-draft');
  const fallback = document.getElementById('access-fallback');
  const recipient = 'bot@seitiate.com';
  form.querySelector('button[type="submit"]').disabled = false;
  const tiers = ['Starter', 'Pro', 'Max'];
  const requested = new URLSearchParams(location.search).get('plan');
  const selected = tiers.find(t => t.toLowerCase() === requested?.toLowerCase());
  if (selected) form.elements.tier.value = selected;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const tier = form.elements.tier.value;
    const idea = form.elements.idea.value.trim();
    if (!name || !tiers.includes(tier)) { status.textContent = 'Please enter your name and select a starting point.'; return; }
    const subject = `Seitiate early access — ${tier}`;
    const body = `Hello Seitiate,\n\nI’d like to request early access.\n\nName: ${name}\nEmail: ${email}\nInterested in: ${tier}\n\nWhat I have in mind:\n${idea || 'I would like to explore the possibilities.'}\n\nThank you,\n${name}`;
    draft.value = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    status.textContent = 'Submitting your request…';
    fallback.hidden = true;
    let received = false;
    let reference = '';
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify({
          product: 'sakme',
          display_name: name,
          email,
          use_case: `[Tier: ${tier}]${idea ? ` ${idea}` : ''}`,
          metadata: {source: 'seitiate.com/early-access', tier}
        }),
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      });
      let data = null;
      try { const raw = await res.text(); data = raw ? JSON.parse(raw) : null; } catch (_) {}
      const detail = data && typeof data === 'object' ? data.detail : null;
      const code = detail && typeof detail === 'object' ? detail.code : null;
      if (
        res.status === 201 ||
        (res.status === 409 && (code === 'application_pending' || code === 'application_approved'))
      ) {
        received = true;
        if (data && data.application_id) {
          reference = ` Reference: ${String(data.application_id).slice(0, 8)}.`;
        }
      }
    } catch (_) {}
    btn.disabled = false;
    if (received) {
      fallback.hidden = true;
      status.textContent = `Thank you — your early-access request has been received.${reference} Once approved, we’ll email your personal sign-in link. For further information, contact bot@seitiate.com.`;
    } else {
      fallback.hidden = false;
      status.textContent = 'Your email draft is ready below — please send it from your email app to complete your request.';
      location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  });
  document.getElementById('access-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(draft.value); status.textContent = 'Request copied. Paste it into an email and send it to bot@seitiate.com.'; }
    catch (_) { draft.focus(); draft.select(); status.textContent = 'Select and copy the prepared request below, then send it by email.'; }
  });
})();
