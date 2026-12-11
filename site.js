(() => {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#mobile-nav');
  if (button && nav) {
    nav.hidden = true;
    button.hidden = false;
    let closeTimer = null;
    const setOpen = open => {
      clearTimeout(closeTimer);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
      if (open) {
        nav.hidden = false;
        void nav.offsetWidth;
        nav.classList.add('is-open');
      } else {
        nav.classList.remove('is-open');
        const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
        closeTimer = setTimeout(() => {
          if (button.getAttribute('aria-expanded') !== 'true') {
            nav.hidden = true;
          }
        }, duration);
      }
    };
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false); button.focus();
      }
    });
    document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setOpen(false); });
    matchMedia('(min-width: 768px)').addEventListener('change', () => setOpen(false));
  }

  const dialog = document.querySelector('#contact-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  let trigger = null;
  let source = '';
  const LEAD_URL = 'https://shop-api.goria.co/lead';
  const form = document.querySelector('#lead-form');
  const status = document.querySelector('#lead-status');
  const submit = document.querySelector('#lead-submit');
  const done = document.querySelector('#lead-done');
  const dialogHead = [document.querySelector('#contact-dialog-title'), document.querySelector('#lead-intro')];
  const showForm = () => { dialogHead.forEach(el => { el.hidden = false; }); form.hidden = false; done.hidden = true; status.textContent = ''; submit.disabled = false; };
  document.querySelectorAll('[data-contact]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      event.preventDefault();
      const parent = link.closest('dialog');
      if (parent && parent !== dialog) parent.close();
      trigger = link;
      source = link.dataset.source || location.pathname;
      const topic = link.dataset.topic || 'Обговоримо вашу задачу';
      document.querySelector('#contact-dialog-title').textContent = topic;
      document.querySelector('#lead-intro').textContent = link.dataset.intro || 'Залиште контакт. Я напишу вам.';
      document.querySelector('#lead-field-label').textContent = link.dataset.field || 'Коротко про задачу, за бажанням';
      submit.textContent = link.dataset.submit || 'Надіслати →';
      showForm();
      dialog.showModal();
      form.elements.name.focus();
    });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim() || !data.contact.trim()) {
      status.textContent = 'Вкажіть ім’я та контакт.';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Надсилаю…';
    data.source = source;
    try {
      const response = await fetch(LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (response.status === 429) throw new Error('rate');
      if (!response.ok) throw new Error('fail');
      form.reset();
      form.hidden = true;
      dialogHead.forEach(el => { el.hidden = true; });
      done.hidden = false;
      document.querySelector('#lead-done-close').focus();
    } catch (error) {
      submit.disabled = false;
      const lead = error.message === 'rate' ? 'Забагато спроб.' : 'Не вдалося надіслати.';
      status.innerHTML = `${lead} Напишіть мені в <a href="https://t.me/Goria_Konstantin" target="_blank" rel="noopener noreferrer">Telegram</a> або на <a href="mailto:kostya.gorya@gmail.com">kostya.gorya@gmail.com</a>.`;
    }
  });
  document.querySelector('#lead-done-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => { if (trigger) trigger.focus(); });
})();
