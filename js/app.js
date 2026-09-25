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
  if (installEl)   installEl.addEventListener('input', validateAllDates);
  if (dismantleEl) dismantleEl.addEventListener('change', validateAllDates);
  if (dismantleEl) dismantleEl.addEventListener('input', validateAllDates);

  // Первичная установка ограничений
  updateDateConstraints();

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

// ==== ОГРАНИЧЕНИЯ min/max НА ИНПУТАХ ====
// Устанавливает браузерные ограничения, чтобы нельзя было даже
// выбрать нелогичные даты в календаре.
function updateDateConstraints() {
  const form = document.getElementById('application-form');
  if (!form) return;

  const startEl     = form.querySelector('input[name="date_start"]');
  const endEl       = form.querySelector('input[name="date_end"]');
  const installEl   = form.querySelector('input[name="install"]');
  const dismantleEl = form.querySelector('input[name="dismantle"]');
  if (!startEl || !endEl || !installEl || !dismantleEl) return;

  const startVal     = startEl.value;
  const endVal       = endEl.value;
  const installVal   = installEl.value;
  const dismantleVal = dismantleEl.value;

  // 1. Конец — не раньше начала
  if (startVal) endEl.min = startVal;
  else endEl.removeAttribute('min');

  // 2. Монтаж — не позже конца дня начала мероприятия
  if (startVal) installEl.max = startVal + 'T23:59';
  else installEl.removeAttribute('max');

  // 3. Демонтаж — не раньше начала дня окончания мероприятия
  if (endVal) dismantleEl.min = endVal + 'T00:00';
  else dismantleEl.removeAttribute('min');

  // 4. Монтаж не позже демонтажа (если демонтаж уже указан)
  if (dismantleVal) {
    if (!installEl.max || dismantleVal < installEl.max) {
      installEl.max = dismantleVal;
    }
  }

  // 5. Демонтаж не раньше монтажа (если монтаж уже указан)
  if (installVal) {
    if (!dismantleEl.min || installVal > dismantleEl.min) {
      dismantleEl.min = installVal;
    }
  }
}

// ==== ЛОГИЧЕСКАЯ ВАЛИДАЦИЯ ДАТ ====
// Возвращает текст ошибки или null, если всё ок.
// Сравниваем «по-человечески»:
//   монтаж <= конец дня начала мероприятия
//   демонтаж >= начало дня окончания мероприятия
function validateDates(data) {
  const dStart     = data.date_start ? new Date(data.date_start) : null;
  const dEnd       = data.date_end   ? new Date(data.date_end)   : null;
  const dInstall   = data.install    ? new Date(data.install)    : null;
  const dDismantle = data.dismantle  ? new Date(data.dismantle)  : null;

  if (dStart && dEnd && dStart > dEnd) {
    return 'Дата начала позже даты окончания';
  }

  if (dInstall && dStart) {
    const startEndOfDay = new Date(dStart);
    startEndOfDay.setHours(23, 59, 59, 999);
    if (dInstall > startEndOfDay) {
      return 'Монтаж не может быть позже начала мероприятия';
    }
  }

  if (dDismantle && dEnd) {
    const endStartOfDay = new Date(dEnd);
    endStartOfDay.setHours(0, 0, 0, 0);
    if (dDismantle < endStartOfDay) {
      return 'Демонтаж не может быть раньше окончания мероприятия';
    }
  }

  if (dInstall && dDismantle && dInstall > dDismantle) {
    return 'Монтаж не может быть позже демонтажа';
  }

  return null;
}

// Проверяет логику и подсвечивает поля
function validateAllDates() {
  updateDateConstraints();

  const form = document.getElementById('application-form');
  if (!form) return null;

  const data = Object.fromEntries(new FormData(form));
  const err = validateDates(data);

  const fields = ['date_start', 'date_end', 'install', 'dismantle'];
  fields.forEach(name => {
    const el = form.querySelector(`input[name="${name}"]`);
    if (!el) return;
    el.style.borderColor = err ? '#B03A3A' : '';
  });

  return err;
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
