// js/app.js
let manualEnd = false;
let manualInstall = false;
let manualDismantle = false;
let lastAutoInstall = '';
let lastAutoDismantle = '';
let prevStart = '';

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

  const formEl      = document.getElementById('application-form');
  const startEl     = document.getElementById('date-start');
  const endEl       = document.getElementById('date-end');
  const installEl   = formEl ? formEl.querySelector('input[name="install"]')   : null;
  const dismantleEl = formEl ? formEl.querySelector('input[name="dismantle"]') : null;

  // ==== date_start ====
  // При изменении даты начала:
  //   — если пользователь не трогал дату конца, копируем её из начала;
  //   — пересчитываем монтаж (если он не «ручной»);
  //   — пересчитываем демонтаж (если он не «ручной» и зависит от конца).
  if (startEl) {
    startEl.addEventListener('change', () => {
      const v = startEl.value;

      if (!manualEnd) {
        if (!endEl.value || endEl.value === prevStart) {
          endEl.value = v;
          endEl.classList.toggle('form__field--auto', !!v);
        }
      }
      prevStart = v;

      // Дата начала поменялась — разрешаем пересчитать монтаж
      manualInstall = false;

      autoFillDerivedDates();
      validateAllDates();
    });
  }

  // ==== date_end ====
  if (endEl) {
    endEl.addEventListener('change', () => {
      if (!endEl.value) {
        manualEnd = false;
        endEl.classList.remove('form__field--auto');
      } else {
        manualEnd = true;
        endEl.classList.remove('form__field--auto');
      }
      // Дата конца поменялась — разрешаем пересчитать демонтаж
      manualDismantle = false;

      autoFillDerivedDates();
      validateAllDates();
    });
  }

  // ==== install ====
  if (installEl) {
    installEl.addEventListener('change', () => {
      if (!installEl.value) {
        manualInstall = false;
        installEl.classList.remove('form__field--auto');
      } else if (installEl.value !== lastAutoInstall) {
        manualInstall = true;
        installEl.classList.remove('form__field--auto');
      }
      validateAllDates();
    });
  }

  // ==== dismantle ====
  if (dismantleEl) {
    dismantleEl.addEventListener('change', () => {
      if (!dismantleEl.value) {
        manualDismantle = false;
        dismantleEl.classList.remove('form__field--auto');
      } else if (dismantleEl.value !== lastAutoDismantle) {
        manualDismantle = true;
        dismantleEl.classList.remove('form__field--auto');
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
// Монтаж   = дата начала − 1 день, 12:00
// Демонтаж = дата конца, 19:00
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
      installEl.value = desired;
      installEl.classList.add('form__field--auto');
      lastAutoInstall = desired;
    } else {
      installEl.value = '';
      installEl.classList.remove('form__field--auto');
      lastAutoInstall = '';
    }
  }

  // Демонтаж
  if (!manualDismantle) {
    if (endEl.value) {
      const desired = computeDismantle(endEl.value);
      dismantleEl.value = desired;
      dismantleEl.classList.add('form__field--auto');
      lastAutoDismantle = desired;
    } else {
      dismantleEl.value = '';
      dismantleEl.classList.remove('form__field--auto');
      lastAutoDismantle = '';
    }
  }
}

function computeInstall(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T12:00`;
}

function computeDismantle(dateStr) {
  return dateStr + 'T19:00';
}

function prevDay(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// ==== ОГРАНИЧЕНИЯ min/max ====
// Правила (по календарным датам, время не учитывается):
//   монтаж   — СТРОГО раньше даты начала
//   демонтаж — не раньше даты конца (можно в день конца)
//   монтаж   — не позже демонтажа
function updateDateConstraints() {
  const form = document.getElementById('application-form');
  if (!form) return;

  const startEl     = form.querySelector('input[name="date_start"]');
  const endEl       = form.querySelector('input[name="date_end"]');
  const installEl   = form.querySelector('input[name="install"]');
  const dismantleEl = form.querySelector('input[name="dismantle"]');
  if (!startEl || !endEl || !installEl || !dismantleEl) return;

  const startDate     = startEl.value     ? startEl.value.slice(0, 10)     : '';
  const endDate       = endEl.value       ? endEl.value.slice(0, 10)       : '';
  const installDate   = installEl.value   ? installEl.value.slice(0, 10)   : '';
  const dismantleDate = dismantleEl.value ? dismantleEl.value.slice(0, 10) : '';

  // Дата конца — не раньше начала
  if (startDate) endEl.min = startDate;
  else endEl.removeAttribute('min');

  // Монтаж — строго до начала: max = (start − 1), 23:59
  if (startDate) installEl.max = prevDay(startDate) + 'T23:59';
  else installEl.removeAttribute('max');

  // Демонтаж — не раньше конца
  if (endDate) dismantleEl.min = endDate + 'T00:00';
  else dismantleEl.removeAttribute('min');

  // Монтаж не позже демонтажа
  if (dismantleDate) {
    const candidate = dismantleDate + 'T23:59';
    if (!installEl.max || candidate < installEl.max) installEl.max = candidate;
  }

  // Демонтаж не раньше монтажа
  if (installDate) {
    const candidate = installDate + 'T00:00';
    if (!dismantleEl.min || candidate > dismantleEl.min) dismantleEl.min = candidate;
  }
}

// ==== ЛОГИЧЕСКАЯ ВАЛИДАЦИЯ ====
// Сравниваем только календарные даты (год-месяц-день). Время игнорируем.
function validateDates(data) {
  const startDate     = data.date_start ? data.date_start.slice(0, 10) : '';
  const endDate       = data.date_end   ? data.date_end.slice(0, 10)   : '';
  const installDate   = data.install    ? data.install.slice(0, 10)    : '';
  const dismantleDate = data.dismantle  ? data.dismantle.slice(0, 10)  : '';

  if (startDate && endDate && startDate > endDate) {
    return 'Дата начала позже даты окончания';
  }
  if (installDate && startDate && installDate >= startDate) {
    return 'Монтаж должен быть раньше начала мероприятия';
  }
  if (dismantleDate && endDate && dismantleDate < endDate) {
    return 'Демонтаж не может быть раньше окончания мероприятия';
  }
  if (installDate && dismantleDate && installDate > dismantleDate) {
    return 'Монтаж не может быть позже демонтажа';
  }
  return null;
}

// Подсветка красным — ТОЛЬКО когда есть ошибка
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
