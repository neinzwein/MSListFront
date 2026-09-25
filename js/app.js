// js/app.js
let manualEnd = false;
let manualInstall = false;
let manualDismantle = false;
let lastAutoInstall = '';
let lastAutoDismantle = '';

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

  // Подгружаем характеристики
  window.OBJECT_DETAILS = {};
  try {
    const res = await API.getObjectDetails();
    if (res && res.success && res.data) window.OBJECT_DETAILS = res.data;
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
  // Слушаем ТОЛЬКО 'change' — не мешаем вводу с клавиатуры
  if (startEl) {
    startEl.addEventListener('change', () => {
      // Копируем дату в конец, если пользователь её не трогал
      if (!manualEnd && endEl) endEl.value = startEl.value;
      // Начало поменялось — разрешаем пересчитать монтаж
      manualInstall = false;
      autoFillDerivedDates();
      validateAllDates();
    });
  }

  // ==== date_end ====
  if (endEl) {
    endEl.addEventListener('change', () => {
      manualEnd = !!endEl.value;
      // Конец поменялся — разрешаем пересчитать демонтаж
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
      } else if (installEl.value !== lastAutoInstall) {
        manualInstall = true;
      }
      validateAllDates();
    });
  }

  // ==== dismantle ====
  if (dismantleEl) {
    dismantleEl.addEventListener('change', () => {
      if (!dismantleEl.value) {
        manualDismantle = false;
      } else if (dismantleEl.value !== lastAutoDismantle) {
        manualDismantle = true;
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
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 4000);
}

// ==== АВТО-ПОДСТАНОВКА ДАТ ====
// Монтаж   = дата начала − 1 день (время 00:00 — нейтральное)
// Демонтаж = дата конца (время 00:00)
// Поля НЕ подсвечиваются жёлтым — это просто дата, пользователь сам выберет время.
function autoFillDerivedDates() {
  const form = document.getElementById('application-form');
  if (!form) return;

  const startEl     = form.querySelector('input[name="date_start"]');
  const endEl       = form.querySelector('input[name="date_end"]');
  const installEl   = form.querySelector('input[name="install"]');
  const dismantleEl = form.querySelector('input[name="dismantle"]');
  if (!startEl || !endEl || !installEl || !dismantleEl) return;

  if (!manualInstall) {
    if (startEl.value) {
      const d = computeInstall(startEl.value);
      installEl.value = d;
      lastAutoInstall = d;
    } else {
      installEl.value = '';
      lastAutoInstall = '';
    }
  }

  if (!manualDismantle) {
    if (endEl.value) {
      const d = computeDismantle(endEl.value);
      dismantleEl.value = d;
      lastAutoDismantle = d;
    } else {
      dismantleEl.value = '';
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
  return `${yyyy}-${mm}-${dd}T00:00`;
}

function computeDismantle(dateStr) {
  return dateStr + 'T00:00';
}

// ==== КОНФЛИКТЫ ====
// Возвращает Set имён полей, которые конфликтуют.
function getConflicts(data) {
  const startDate     = data.date_start ? data.date_start.slice(0, 10) : '';
  const endDate       = data.date_end   ? data.date_end.slice(0, 10)   : '';
  const installDate   = data.install    ? data.install.slice(0, 10)    : '';
  const dismantleDate = data.dismantle  ? data.dismantle.slice(0, 10)  : '';

  const conflicts = new Set();

  // Начало позже конца
  if (startDate && endDate && startDate > endDate) {
    conflicts.add('date_start');
    conflicts.add('date_end');
  }
  // Монтаж НЕ раньше начала (должен быть строго раньше)
  if (installDate && startDate && installDate >= startDate) {
    conflicts.add('install');
    conflicts.add('date_start');
  }
  // Демонтаж раньше конца
  if (dismantleDate && endDate && dismantleDate < endDate) {
    conflicts.add('dismantle');
    conflicts.add('date_end');
  }
  // Монтаж позже демонтажа
  if (installDate && dismantleDate && installDate > dismantleDate) {
    conflicts.add('install');
    conflicts.add('dismantle');
  }
  return conflicts;
}

// ==== ПОДСВЕТКА КОНФЛИКТУЮЩИХ ПОЛЕЙ ====
function validateAllDates() {
  const form = document.getElementById('application-form');
  if (!form) return;

  const data = Object.fromEntries(new FormData(form));
  const conflicts = getConflicts(data);

  ['date_start', 'date_end', 'install', 'dismantle'].forEach(name => {
    const el = form.querySelector(`input[name="${name}"]`);
    if (!el) return;
    el.classList.toggle('form__field--conflict', conflicts.has(name));
  });
}

// ==== ПРОВЕРКА ПЕРЕД ОТПРАВКОЙ ====
function validateDates(data) {
  const conflicts = getConflicts(data);
  if (conflicts.size === 0) return null;

  const startDate     = data.date_start ? data.date_start.slice(0, 10) : '';
  const endDate       = data.date_end   ? data.date_end.slice(0, 10)   : '';
  const installDate   = data.install    ? data.install.slice(0, 10)    : '';
  const dismantleDate = data.dismantle  ? data.dismantle.slice(0, 10)  : '';

  if (startDate && endDate && startDate > endDate) return 'Дата начала позже даты окончания';
  if (installDate && startDate && installDate >= startDate) return 'Монтаж должен быть раньше начала мероприятия';
  if (dismantleDate && endDate && dismantleDate < endDate) return 'Демонтаж не может быть раньше окончания мероприятия';
  if (installDate && dismantleDate && installDate > dismantleDate) return 'Монтаж не может быть позже демонтажа';
  return 'Проверьте даты';
}

// ==== Лайтбокс ====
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
    detailsEl.innerHTML = displayKeys
      .filter(k => details[k])
      .map(k => {
        const val = String(details[k]).replace(/\n/g, '<br>');
        return `<div class="lightbox__detail">
                  <div class="lightbox__detail-key">${k}</div>
                  <div class="lightbox__detail-val">${val}</div>
                </div>`;
      })
      .join('');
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
