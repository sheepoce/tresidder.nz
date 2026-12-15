'use strict';
// One-sentence enquiry form. Posts JSON to /api/contact, the same API the earlier form used.
(() => {
  const form = document.getElementById('brief-form');
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const fields = { name: $('contact-name'), email: $('contact-email'), type: $('project-type'), goal: $('project-goal'), website: $('contact-website') };
  const button = form.querySelector('button[type="submit"]');
  const status = $('form-status');
  const draftBox = $('draft-result');
  const draftText = $('draft-text');
  const openDraft = $('open-draft');
  const copyButton = $('copy-draft');
  const copyStatus = $('copy-status');
  let typeEdited = false;
  let lastPayload = '';
  let submissionId = '';

  document.querySelectorAll('[data-project-type]').forEach((link) => {
    link.addEventListener('click', () => { if (!typeEdited) fields.type.value = link.dataset.projectType; });
  });
  fields.type.addEventListener('change', () => { typeEdited = true; });

  // Grow inline inputs with their text so the sentence reads naturally.
  const fit = (input) => { input.style.setProperty('--chars', Math.max(input.value.length, input.placeholder.length) + 1); };
  [fields.name, fields.email, fields.goal].forEach((input) => { fit(input); input.addEventListener('input', () => fit(input)); });

  const reset = () => {
    status.textContent = ''; status.classList.remove('is-error');
    draftBox.hidden = true;
    button.disabled = false; button.textContent = 'Send to Freddie';
  };
  form.addEventListener('input', reset);
  form.addEventListener('change', reset);

  const values = () => ({
    name: fields.name.value, email: fields.email.value, type: fields.type.value,
    goal: fields.goal.value, timing: '', budget: '', website: fields.website.value,
  });

  const problem = (v) => {
    if (!v.name.trim()) return [fields.name, 'Please add your name.'];
    if (!v.email.trim() || !fields.email.checkValidity()) return [fields.email, 'Please enter a valid email address.'];
    if (!v.goal.trim()) return [fields.goal, 'Please add a little about what you would like to improve.'];
    return null;
  };

  const showDraft = (v, message) => {
    status.textContent = message; status.classList.add('is-error');
    const subject = `Project enquiry - ${v.type}`;
    const body = `Hi Freddie,\n\nI'm ${v.name.trim() || '[Your name]'} (${v.email.trim()}) and I'm after ${fields.type.selectedOptions[0].textContent}.\n\nI'd like to ${v.goal.trim()}.\n\nThanks,\n${v.name.trim() || '[Your name]'}`;
    draftText.value = `To: freddie@tresidder.nz\nSubject: ${subject}\n\n${body}`;
    openDraft.href = `mailto:freddie@tresidder.nz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    copyStatus.textContent = 'Review this draft, then send it from your email.';
    draftBox.hidden = false;
  };

  copyButton.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(draftText.value); copyStatus.textContent = 'Copied. Paste the draft into your email to review it.'; }
    catch { draftText.focus(); draftText.select(); copyStatus.textContent = 'Select and copy the highlighted draft using your keyboard.'; }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const v = values();
    const issue = problem(v);
    if (issue) { status.textContent = issue[1]; status.classList.add('is-error'); issue[0].focus(); return; }
    const json = JSON.stringify(v);
    if (json !== lastPayload || !submissionId) { lastPayload = json; submissionId = crypto.randomUUID(); }
    button.disabled = true; button.textContent = 'Sending…'; form.setAttribute('aria-busy', 'true');
    status.textContent = ''; status.classList.remove('is-error');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, submissionId }), signal: AbortSignal.timeout(15000),
      });
      const data = await res.json();
      if (res.ok) {
        status.textContent = 'Your enquiry has been submitted. Freddie can reply to the email address you provided.';
        button.textContent = 'Enquiry submitted';
      } else {
        button.disabled = false; button.textContent = 'Send to Freddie';
        showDraft(v, typeof data.message === 'string' ? data.message : 'We could not submit your enquiry. Please try again or email Freddie directly.');
      }
    } catch {
      button.disabled = false; button.textContent = 'Send to Freddie';
      showDraft(v, 'We could not confirm submission. Please try again or email Freddie directly.');
    } finally { form.removeAttribute('aria-busy'); }
  });
})();
