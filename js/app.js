// js/app.js
// Флаги «ручного» ввода. Пока false — поле синхронизируется автоматически.
let manualEnd = false;
let manualInstall = false;
let manualDismantle = false;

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

  // ==== Даты: авто-подстановка + валидация ====
  const formEl       = document.getElementById('application-form');
  const startEl      = document.getElementById('date-start');
  const endEl        = document.getElementById('date-end');
  const installEl    = formEl ? formEl.querySelector('input[name="install"]')   : null;
  const dismantleEl  = formEl ? formEl.querySelector('input[name="dismantle"]') : null;

  if (startEl && endEl) {
    startEl.addEventListener('input', () => {
      if (!manualEnd) endEl.value = startEl.value;
      // Пользователь меняет дату начала — разрешаем пересчитать монтаж заново
      if (startEl.value) {
        manualInstall = false;
      }
      autoFillDerivedDates();
      validateAllDates();
    });

    endEl.addEventListener('input', (e) => {
      if (e.isTrusted) {
        manualEnd = !!endEl.value;
        if (manualEnd) endEl.classList.remove('form__field--auto');
        if (endEl.value) manualDismantle = false;
      }
      autoFillDerivedDates();
      validateAllDates();
    });
  }

  if (installEl) {
    installEl.addEventListener('input', (e) => {
      if (e.isTrusted) {
        manualInstall = !!installEl.value;
        installEl.classList.toggle('form__field--auto', !manualInstall && !!installEl.value);
      }
      validateAllDates();
    });
  }

  if (dismantleEl) {
    dismantleEl.addEventListener('input', (e) => {
      if (e.isTrusted) {
        manualDismantle = !!dismantleEl.value;
        dismantleEl.classList.toggle('form__field--auto', !manualDismantle && !!dismantleEl.value);
      }
      validateAllDates();
    });
  }

  autoFillDerivedDates();
  validateAllDates();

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

// ==== АВТО-ПОДСТАНОВКА МОНТАЖА И ДЕМОНТАЖА ====
// Монтаж   = дата начала − 1 день, 09:00
// Демонтаж = дата конца, 18:00
function autoFillDerivedDates() {
  const form = document.getElementById('application-form');
  if (!form) return;

  const startEl     = form.querySelector('input[name="date_start"]');
  const endEl       = form.querySelector('input[name="date_end"]');
  const installEl   = form.querySelector('input[name="install"]');
  const dismantleEl = form.querySelector('input[name="dismantle"]');
  if (!startEl || !endEl || !installEl || !dismantleEl) return;

  // Монтаж
  if (!manualInstall) {
    if (startEl.value) {
      const desired = computeInstall(startEl.value);
      if (installEl.value !== desired) {
        installEl.value = desired;
      }
      installEl.classList.add('form__field--auto');
    } else {
      installEl.value = '';
      installEl.classList.remove('form__field--auto');
    }
  }

  // Демонтаж
  if (!manualDismantle) {
    if (endEl.value) {
      const desired = computeDismantle(endEl.value);
      if (dismantleEl.value !== desired) {
        dismantleEl.value = desired;
      }
      dismantleEl.classList.add('form__field--auto');
    } else {
      dismantleEl.value = '';
      dismantleEl.classList.remove('form__field--auto');
    }
  }
}

function computeInstall(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T09:00`;
}

function computeDismantle(dateStr) {
  return dateStr + 'T18:00';
}

// ==== ОГРАНИЧЕНИЯ min/max НА ИНПУТАХ ====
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

  if (startVal) endEl.min = startVal;
  else endEl.removeAttribute('min');

  if (startVal) installEl.max = startVal + 'T23:59';
  else installEl.removeAttribute('max');

  if (endVal) dismantleEl.min = endVal + 'T00:00';
  else dismantleEl.removeAttribute('min');

  if (dismantleVal && (!installEl.max || dismantleVal < installEl.max)) {
    installEl.max = dismantleVal;
  }
  if (installVal && (!dismantleEl.min || installVal > dismantleEl.min)) {
    dismantleEl.min = installVal;
  }
}

// ==== ЛОГИЧЕСКАЯ ВАЛИДАЦИЯ ДАТ ====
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
