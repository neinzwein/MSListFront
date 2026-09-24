// js/app.js
document.addEventListener('DOMContentLoaded', async () => {
  // Роутинг по табам
  document.querySelectorAll('.nav__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));
      btn.classList.add('nav__btn--active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('tab--active');
    });
  });

  // Подгружаем характеристики из листа «Наличие» (один раз)
  window.OBJECT_DETAILS = {};
  try {
    const res = await API.getObjectDetails();
    if (res && res.success && res.data) {
      window.OBJECT_DETAILS = res.data;
    }
  } catch (err) {
    console.warn('Не удалось загрузить характеристики:', err);
  }

  Catalog.init();
  Cart.init();

  // ==== Авто-подстановка даты конца + валидация ====
  const startEl = document.getElementById('date-start');
  const endEl = document.getElementById('date-end');
  const formEl = document.getElementById('application-form');
  const installEl = formEl ? formEl.querySelector('input[name="install"]') : null;
  const dismantleEl = formEl ? formEl.querySelector('input[name="dismantle"]') : null;

  if (startEl && endEl) {
    let manualEnd = false;

    const syncEnd = () => {
      if (!manualEnd) endEl.value = startEl.value;
      validateAllDates();
    };

    startEl.addEventListener('input', syncEnd);
    startEl.addEventListener('change', syncEnd);

    endEl.addEventListener('input', (e) => {
      if (e.isTrusted) manualEnd = !!endEl.value;
      validateAllDates();
    });
    endEl.addEventListener('change', validateAllDates);
  }

  if (installEl)   installEl.addEventListener('change', validateAllDates);
  if (dismantleEl) dismantleEl.addEventListener('change', validateAllDates);

  // ==== Лайтбокс ====
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightbox-close');

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lightboxClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});

function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast toast--visible' + (type ? ' toast--' + type : '');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = 'toast';
  }, 4000);
}

// ==== ВАЛИДАЦИЯ ДАТ ====
// Возвращает текст ошибки или null, если всё ок.
function validateDates(data) {
  const dStart     = data.date_start ? new Date(data.date_start) : null;
  const dEnd       = data.date_end   ? new Date(data.date_end)   : null;
  const dInstall   = data.install    ? new Date(data.install)    : null;
  const dDismantle = data.dismantle  ? new Date(data.dismantle)  : null;

  if (dStart && dEnd && dStart > dEnd) {
    return 'Дата начала позже даты окончания';
  }
  if (dInstall && dStart && dInstall > dStart) {
    return 'Монтаж не может быть позже начала мероприятия';
  }
  if (dDismantle && dEnd && dDismantle < dEnd) {
    return 'Демонтаж не может быть раньше окончания мероприятия';
  }
  if (dInstall && dDismantle && dInstall > dDismantle) {
    return 'Монтаж не может быть позже демонтажа';
  }
  return null;
}

// Живая подсветка полей. Ошибку не выкидываем, только красим.
function validateAllDates() {
  const form = document.getElementById('application-form');
  if (!form) return;
  const data = Object.fromEntries(new FormData(form));
  const err = validateDates(data);

  const fields = ['date_start', 'date_end', 'install', 'dismantle'];
  fields.forEach(name => {
    const el = form.querySelector(`input[name="${name}"]`);
    if (!el) return;
    el.style.borderColor = err ? '#B03A3A' : '';
  });
}

function openLightbox(src, caption, lookupKey) {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  const detailsEl = document.getElementById('lightbox-details');

  img.src = src;
  cap.textContent = caption || '';

  const all = window.OBJECT_DETAILS || {};
  const details = lookupKey ? all[lookupKey] : null;

  if (details && Object.keys(details).length) {
    const displayKeys = ['ХАРАКТЕРИСТИКИ'];
    const rows = displayKeys
      .filter(k => details[k])
      .map(k => {
        const val = String(details[k]).replace(/\n/g, '<br>');
        return `<div class="lightbox__detail">
                  <div class="lightbox__detail-key">${k}</div>
                  <div class="lightbox__detail-val">${val}</div>
                </div>`;
      })
      .join('');
    detailsEl.innerHTML = rows;
  } else {
    detailsEl.innerHTML = '';
  }

  box.classList.add('lightbox--visible');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const box = document.getElementById('lightbox');
  box.classList.remove('lightbox--visible');
  document.body.style.overflow = '';
}
