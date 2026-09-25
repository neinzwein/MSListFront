// js/app.js
let manualEnd = false;
let manualInstall = false;
let manualDismantle = false;
let lastAutoInstall = '';
let lastAutoDismantle = '';

window.editingRow = null;

document.addEventListener('DOMContentLoaded', async () => {
  // ==== Роутинг по табам (кроме кнопки «Презентация» — её обрабатываем отдельно) ====
  document.querySelectorAll('.nav__btn[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));
      btn.classList.add('nav__btn--active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('tab--active');
    });
  });

  // ==== Характеристики из «Наличия» ====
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

  // ==== Даты ====
  const formEl      = document.getElementById('application-form');
  const startEl     = document.getElementById('date-start');
  const endEl       = document.getElementById('date-end');
  const installEl   = formEl ? formEl.querySelector('input[name="install"]')   : null;
  const dismantleEl = formEl ? formEl.querySelector('input[name="dismantle"]') : null;

  if (startEl && endEl) {
    startEl.addEventListener('change', () => {
      if (!manualEnd) endEl.value = startEl.value;
      manualInstall = false;
      autoFillDerivedDates();
      validateAllDates();
    });
  }

  if (endEl) {
    endEl.addEventListener('change', () => {
      manualEnd = !!endEl.value;
      manualDismantle = false;
      autoFillDerivedDates();
      validateAllDates();
    });
  }

  if (installEl) {
    installEl.addEventListener('change', () => {
      if (!installEl.value) manualInstall = false;
      else if (installEl.value !== lastAutoInstall) manualInstall = true;
      validateAllDates();
    });
  }

  if (dismantleEl) {
    dismantleEl.addEventListener('change', () => {
      if (!dismantleEl.value) manualDismantle = false;
      else if (dismantleEl.value !== lastAutoDismantle) manualDismantle = true;
      validateAllDates();
    });
  }

  autoFillDerivedDates();
  validateAllDates();

  // ==== Лайтбокс ====
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightbox-close');
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  lightboxClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLightbox(); closeEditModal(); }
  });

  // ==== Модалка редактирования ====
  const editBtn = document.getElementById('edit-application-btn');
  if (editBtn) editBtn.addEventListener('click', openEditModal);

  const editCancelBtn = document.getElementById('edit-cancel-btn');
  if (editCancelBtn) editCancelBtn.addEventListener('click', clearEditingMode);

  const modalCancel = document.getElementById('edit-modal-cancel');
  if (modalCancel) modalCancel.addEventListener('click', closeEditModal);

  const modalLoad = document.getElementById('edit-modal-load');
  if (modalLoad) modalLoad.addEventListener('click', loadApplicationForEdit);

  const editModal = document.getElementById('edit-modal');
  if (editModal) editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });

  const editInput = document.getElementById('edit-row-input');
  if (editInput) editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadApplicationForEdit();
  });

  // ==== Google-авторизация ====
  initGoogleAuth();
});

function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast toast--visible' + (type ? ' toast--' + type : '');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 4000);
}

// ============ GOOGLE AUTH ============
function initGoogleAuth() {
  if (!window.google || !CONFIG.GOOGLE_CLIENT_ID ||
      CONFIG.GOOGLE_CLIENT_ID.indexOf('ВСТАВЬ') === 0) {
    console.warn('Google Identity Services не подключён или не задан CLIENT_ID');
    return;
  }

  try {
    google.accounts.id.initialize({
      client_id: CONFIG.GOOGLE_CLIENT_ID,
      callback: handleGoogleCredential,
      auto_select: true,
      cancel_on_tap_outside: false
    });
    google.accounts.id.prompt();
  } catch (e) {
    console.warn('Ошибка инициализации Google Auth:', e);
  }
}

function handleGoogleCredential(response) {
  let payload;
  try {
    payload = parseJwt(response.credential);
  } catch (e) {
    console.warn('Не удалось прочитать токен Google:', e);
    return;
  }
  const email = (payload.email || '').toLowerCase();
  const allowed = (CONFIG.ALLOWED_EMAILS || []).map(e => e.toLowerCase());

  if (!allowed.includes(email)) {
    console.log('Google-вход: email не в списке — ' + email);
    return;
  }

  console.log('Google-вход: доступ разрешён — ' + email);
  grantPresentationAccess();
}

function grantPresentationAccess() {
  const btn = document.getElementById('presentation-tab-btn');
  if (!btn) return;
  btn.style.display = '';

  if (window.Presentation && !Presentation._initialized) {
    Presentation.init();
    Presentation._initialized = true;
  }

  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));
    btn.classList.add('nav__btn--active');
    document.getElementById('tab-presentation').classList.add('tab--active');
  });
}

function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const json = decodeURIComponent(atob(base64).split('').map(c =>
    '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
  ).join(''));
  return JSON.parse(json);
}

// ============ МОДАЛКА РЕДАКТИРОВАНИЯ ============
function openEditModal() {
  const modal = document.getElementById('edit-modal');
  const input = document.getElementById('edit-row-input');
  const err = document.getElementById('edit-error');
  if (!modal) return;
  err.textContent = '';
  input.value = '';
  modal.classList.add('modal--visible');
  setTimeout(() => input.focus(), 50);
}

function closeEditModal() {
  const modal = document.getElementById('edit-modal');
  if (modal) modal.classList.remove('modal--visible');
}

async function loadApplicationForEdit() {
  const input = document.getElementById('edit-row-input');
  const err = document.getElementById('edit-error');
  const row = Number(input.value);
  if (!row || row < 2) {
    err.textContent = 'Введите корректный номер заявки';
    return;
  }

  err.textContent = 'Загрузка...';
  try {
    const res = await API.getApplication(row);
    if (!res.success) {
      err.textContent = res.error || 'Заявка не найдена';
      return;
    }
    fillFormFromApplication(row, res.data);
    closeEditModal();
    showToast('Заявка №' + row + ' загружена', 'success');
  } catch (e) {
    err.textContent = 'Ошибка: ' + e.message;
  }
}

function fillFormFromApplication(row, appData) {
  const form = document.getElementById('application-form');
  if (!form) return;

  ['event', 'participants', 'date_start', 'date_end', 'install', 'dismantle', 'place', 'responsible']
    .forEach(name => {
      const el = form.querySelector(`[name="${name}"]`);
      if (el) el.value = appData[name] || '';
    });

  const rawText = document.getElementById('raw-text');
  if (rawText) rawText.value = appData.text || '';

  Cart.loadFromObjects(appData.objects || []);
  Catalog.render();

  manualEnd = !!appData.date_end;
  manualInstall = !!appData.install;
  manualDismantle = !!appData.dismantle;

  window.editingRow = row;
  const banner = document.getElementById('edit-banner');
  const bannerRow = document.getElementById('edit-banner-row');
  if (banner) banner.style.display = 'block';
  if (bannerRow) bannerRow.textContent = '№' + row;

  const submitBtn = document.getElementById('submit-application');
  if (submitBtn) submitBtn.textContent = 'Обновить заявку №' + row;

  validateAllDates();
}

function clearEditingMode() {
  window.editingRow = null;
  const banner = document.getElementById('edit-banner');
  if (banner) banner.style.display = 'none';

  const submitBtn = document.getElementById('submit-application');
  if (submitBtn) submitBtn.textContent = 'Отправить заявку';

  showToast('Режим редактирования отменён');
}

// ============ АВТО-ПОДСТАНОВКА ============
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

// ============ КОНФЛИКТЫ ДАТ ============
function getConflicts(data) {
  const startDate     = data.date_start ? data.date_start.slice(0, 10) : '';
  const endDate       = data.date_end   ? data.date_end.slice(0, 10)   : '';
  const installDate   = data.install    ? data.install.slice(0, 10)    : '';
  const dismantleDate = data.dismantle  ? data.dismantle.slice(0, 10)  : '';
  const conflicts = new Set();

  if (startDate && endDate && startDate > endDate) {
    conflicts.add('date_start'); conflicts.add('date_end');
  }
  if (installDate && startDate && installDate >= startDate) {
    conflicts.add('install'); conflicts.add('date_start');
  }
  if (dismantleDate && endDate && dismantleDate < endDate) {
    conflicts.add('dismantle'); conflicts.add('date_end');
  }
  if (installDate && dismantleDate && installDate > dismantleDate) {
    conflicts.add('install'); conflicts.add('dismantle');
  }
  return conflicts;
}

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

// ============ ЛАЙТБОКС ============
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
