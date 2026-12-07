(() => {
  'use strict';
  const form = document.querySelector('#request-form');
  const review = document.querySelector('#review');
  const status = document.querySelector('#draft-status');
  const intake = document.querySelector('#google-intake');
  const endpoint = window.VULLO_INTAKE_URL || '';
  if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    intake.action = endpoint;
    intake.hidden = false;
    document.querySelector('#submission-note').textContent =
      'Your request will be sent to Player Development.';
  }
  const role = form.elements.role;
  const playerInput = form.elements.player;
  const syncPlayerField = () => {
    const isCoach = role.value === 'Coach';
    document.querySelector('#player-field').hidden = !isCoach;
    playerInput.disabled = !isCoach;
    playerInput.required = isCoach;
  };
  role.addEventListener('change', syncPlayerField);
  syncPlayerField();
  let requestText = '', subject = '';
  const fields = [['role','Requester role'],['requester','Requested by'],['email','Reply to'],['player','Player'],['modelChoice','Same or New Model'],['length','Length (inches)'],['quantity','Quantity'],['remaining','How many do you have left?'],['notes','Notes']];
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.role === 'Player') data.player = data.requester;
    subject = `Vullo bat request — ${data.player}`;
    const summary = document.querySelector('#summary'); summary.replaceChildren();
    const lines = [];
    const submissionFields = document.querySelector('#submission-fields');
    submissionFields.replaceChildren();
    fields.forEach(([key,label]) => {
      const value = data[key] || '—';
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value; summary.append(dt,dd);
      lines.push(`${label}: ${value}`);
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = data[key] || '';
      submissionFields.append(input);
    });
    requestText = lines.join('\n');
    status.textContent = ''; form.hidden = true; review.hidden = false;
    document.querySelector('#review-title').tabIndex = -1;
    document.querySelector('#review-title').focus();
  });
  const submitButton = intake.querySelector('button[type="submit"]');
  intake.addEventListener('submit', () => { submitButton.disabled = true; });
  window.addEventListener('pageshow', () => { submitButton.disabled = false; });
  document.querySelector('#edit').addEventListener('click', () => {
    review.hidden = true; form.hidden = false; form.elements.role.focus();
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(subject + '\n\n' + requestText); status.textContent = 'Request copied.'; }
    catch { status.textContent = 'Copy is unavailable in this browser. Select and copy the review details above.'; }
  });
})();
