document.documentElement.classList.add('js');

const siteData = window.SMART_AIR_DATA || {};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const toggle = header.querySelector('.nav__toggle');
  const links = header.querySelector('.nav__links');
  const indicator = header.querySelector('.nav__indicator');

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Tutup' : 'Menu';
    }
  };

  const updateIndicator = () => {
    if (!links || !indicator) return;

    const active = links.querySelector('a[aria-current="page"]');
    if (!active || window.innerWidth < 960) {
      indicator.style.width = '0px';
      return;
    }

    const linkRect = active.getBoundingClientRect();
    const wrapRect = links.getBoundingClientRect();
    links.classList.add('has-indicator');
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translateX(${linkRect.left - wrapRect.left}px)`;
  };

  const updateScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  toggle?.addEventListener('click', () => {
    setOpen(!header.classList.contains('is-open'));
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', () => {
    updateIndicator();
    updateScrolled();
  });
  let scrollPending = false;
  window.addEventListener('scroll', () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(() => {
      updateScrolled();
      scrollPending = false;
    });
  }, { passive: true });
  document.fonts?.ready.then(updateIndicator);
  updateIndicator();
  updateScrolled();
}

function initScrollMotion() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  const elements = Array.from(document.querySelectorAll(
    '.section-head, .flow__item, .advantage-list__item, .model-card, .diagram-shell, .cta-band'
  ));
  if (!elements.length) return;

  const groupCounts = new Map();
  elements.forEach((element) => {
    const group = element.parentElement;
    const count = groupCounts.get(group) || 0;
    groupCounts.set(group, count + 1);
    element.classList.add('motion-reveal');
    element.style.setProperty('--reveal-delay', `${Math.min(count * 65, 260)}ms`);
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) {
      element.classList.add('is-visible');
    }
  });

  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });

  document.documentElement.classList.add('motion-ready');
  elements.filter((element) => !element.classList.contains('is-visible'))
    .forEach((element) => observer.observe(element));
}

function setStatus(element, status, label) {
  if (!element) return;
  element.classList.remove('status--ok', 'status--warn', 'status--bad');
  if (['ok', 'warn', 'bad'].includes(status)) element.classList.add(`status--${status}`);
  const statusLabel = element.querySelector('.status__label');
  if (statusLabel && label) statusLabel.textContent = label;
}

function sparklinePath(series) {
  if (!Array.isArray(series) || series.length === 0) return '';
  const width = 320;
  const height = 120;
  const padding = 8;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const step = width - padding * 2;

  return series.map((value, index) => {
    const x = padding + (index / Math.max(series.length - 1, 1)) * step;
    const y = height - padding - ((value - min) / span) * (height - padding * 2);
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

function initReadout() {
  const readout = siteData.readout;
  if (!readout) return;

  Object.entries(readout).forEach(([key, item]) => {
    const value = document.querySelector(`[data-readout="${key}"]`);
    if (!value) return;

    if (item.display) value.textContent = item.display;
    setStatus(value.closest('.readout__item')?.querySelector('.status'), item.status, item.statusLabel);
  });

  const sparkline = document.querySelector('.sparkline');
  const path = sparklinePath(readout.mq135?.series);
  if (sparkline && path) {
    sparkline.querySelectorAll('path').forEach((line) => line.setAttribute('d', path));
  }
}

function initModelData() {
  const models = siteData.models;
  if (!Array.isArray(models)) return;

  document.querySelectorAll('.model-card').forEach((card, index) => {
    const model = models[index];
    if (!model) return;

    const heading = card.querySelector('h2, h3');
    if (heading) heading.textContent = model.name;
    card.dataset.model = model.name;

    const list = card.querySelector('.spec-list');
    if (list && Array.isArray(model.bullets)) {
      list.replaceChildren(...model.bullets.map((text) => {
        const item = document.createElement('li');
        item.textContent = text;
        return item;
      }));
    }

    const ask = card.querySelector('[data-ask-model]');
    if (ask) ask.dataset.askModel = model.name;
  });
}

function initComparison() {
  const table = document.querySelector('.compare-table');
  const rows = siteData.comparison;
  const models = siteData.models;
  if (!table || !Array.isArray(rows) || !Array.isArray(models)) return;

  const body = table.querySelector('tbody');
  if (!body) return;

  body.replaceChildren(...rows.map((row) => {
    const tr = document.createElement('tr');

    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = row.label;
    tr.append(th);

    models.forEach((model) => {
      const td = document.createElement('td');
      td.textContent = model[row.key] || '';
      tr.append(td);
    });

    return tr;
  }));
}

function initDialog() {
  const dialog = document.getElementById('contact-dialog');
  if (!dialog) return;

  const form = document.getElementById('contact-form');
  const context = document.getElementById('dialog-context');
  const success = document.getElementById('form-success');
  const modelSelect = document.getElementById('contact-model');
  const nameInput = document.getElementById('contact-name');
  const messageInput = document.getElementById('contact-message');
  let lastTrigger = null;

  const fields = [
    {
      input: nameInput,
      error: document.getElementById('name-error'),
      validate: (value) => value.trim() ? '' : 'Isi nama supaya kami bisa menyapa kembali.'
    },
    {
      input: document.getElementById('contact-email'),
      error: document.getElementById('email-error'),
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Tulis email seperti nama@contoh.com.'
    },
    {
      input: modelSelect,
      error: document.getElementById('model-error'),
      validate: (value) => value ? '' : 'Pilih AQ-1 Home, AQ-2 Office, atau AQ-3 Industrial.'
    },
    {
      input: messageInput,
      error: document.getElementById('message-error'),
      validate: (value) => value.trim().length >= 10 ? '' : 'Tulis minimal 10 karakter, misalnya luas ruangan dan sensor yang dibutuhkan.'
    }
  ];

  const clearErrors = () => {
    fields.forEach(({ input, error }) => {
      input?.removeAttribute('aria-invalid');
      if (error) {
        error.textContent = '';
        error.hidden = true;
      }
    });
    if (success) success.hidden = true;
  };

  const validateField = (field) => {
    const message = field.validate(field.input.value);
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (field.error) {
      field.error.textContent = message;
      field.error.hidden = !message;
    }
    return !message;
  };

  const openDialog = (model, trigger) => {
    lastTrigger = trigger || null;
    clearErrors();

    if (modelSelect) modelSelect.value = model || '';
    if (context) {
      context.textContent = model
        ? `Model terpilih: ${model}. Lengkapi data di bawah untuk bertanya.`
        : 'Model belum dipilih. Kamu bisa memilih salah satu di daftar.';
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');

    const firstFocus = model && messageInput ? messageInput : nameInput;
    firstFocus?.focus();
  };

  document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
    trigger.addEventListener('click', () => openDialog('', trigger));
  });

  document.querySelectorAll('[data-ask-model]').forEach((trigger) => {
    trigger.addEventListener('click', () => openDialog(trigger.dataset.askModel, trigger));
  });

  dialog.querySelectorAll('[data-dialog-close]').forEach((trigger) => {
    trigger.addEventListener('click', () => dialog.close());
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    form?.reset();
    clearErrors();
    lastTrigger?.focus();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;

    const focusable = Array.from(dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  fields.forEach((field) => {
    field.input?.addEventListener('input', () => validateField(field));
    field.input?.addEventListener('change', () => validateField(field));
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = fields.filter((field) => !validateField(field));

    if (invalid.length > 0) {
      invalid[0].input?.focus();
      return;
    }

    const whatsappNumber = '6282243493544';
    const name = document.getElementById('contact-name')?.value.trim() || '';
    const email = document.getElementById('contact-email')?.value.trim() || '';
    const model = document.getElementById('contact-model')?.value || '';
    const message = document.getElementById('contact-message')?.value.trim() || '';
    const text = `Halo Smart Air Monitoring,%0A%0ANama: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}%0AModel: ${encodeURIComponent(model)}%0APesan: ${encodeURIComponent(message)}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');

    if (success) {
      success.textContent = 'Pertanyaan dibuka di WhatsApp.';
      success.hidden = false;
    }
  });
}

function initAdvantageData() {
  const advantages = siteData.advantages;
  if (!Array.isArray(advantages)) return;

  document.querySelectorAll('.advantage-list__title').forEach((heading, index) => {
    if (advantages[index]) heading.textContent = advantages[index];
  });
}

function cssMs(name, fallback) {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

function initHeroNumbers() {
  const button = document.querySelector('[data-toggle-readout]');
  if (reduceMotion) return;

  const readout = siteData.readout || {};
  const keys = Object.keys(readout).filter((key) => {
    return Array.isArray(readout[key].variants) && document.querySelector(`[data-readout="${key}"]`);
  });
  if (keys.length === 0) return;
  if (button) button.hidden = false;

  const interval = cssMs('--readout-interval', 5000);
  let index = 0;
  let timer = null;
  let paused = false;

  const render = () => {
    keys.forEach((key) => {
      const values = readout[key].variants;
      const value = values[index % values.length];
      const element = document.querySelector(`[data-readout="${key}"]`);
      if (!element) return;

      element.textContent = value;
    });
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  const start = () => {
    if (timer || paused || document.hidden) return;
    timer = window.setInterval(() => {
      index += 1;
      render();
    }, interval);
  };

  button?.addEventListener('click', () => {
    paused = !paused;
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Lanjutkan angka' : 'Jeda angka';
    if (paused) stop();
    else start();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  start();
}

function initWhatsAppChat() {
  const toggle = document.querySelector('[data-wa-toggle]');
  if (!toggle) return;
  const number = '6282243493544';
  const overlay = document.createElement('div');
  overlay.className = 'wa-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wa-overlay__panel" role="dialog" aria-label="Chat WhatsApp">
      <header class="wa-overlay__header">
        <div class="wa-avatar">WA</div>
        <div>
          <div class="wa-title">Smart Air Monitoring</div>
        </div>
        <button type="button" data-wa-close aria-label="Tutup">×</button>
      </header>
      <div class="wa-overlay__body">
        <p class="wa-overlay__hint">Ketik pesan, lalu kirim ke WhatsApp.</p>
      </div>
      <form class="wa-overlay__form">
        <input type="text" placeholder="Tulis pesan..." aria-label="Pesan">
        <button type="submit">Kirim</button>
      </form>
    </div>`;
  document.body.append(overlay);
  const close = () => { overlay.hidden = true; };
  const open = () => { overlay.hidden = false; overlay.querySelector('input')?.focus(); };
  toggle.addEventListener('click', open);
  overlay.querySelector('[data-wa-close]')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) close(); });
  overlay.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = overlay.querySelector('input')?.value.trim();
    if (!text) return;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    close();
  });
}

function initMain() {
  initHeader();
  initScrollMotion();
  initReadout();
  initModelData();
  initComparison();
  initAdvantageData();
  initDialog();
  initHeroNumbers();
  initWhatsAppChat();
}

initMain();

window.SMART_AIR_MAIN = {
  reduceMotion,
  data: siteData
};
