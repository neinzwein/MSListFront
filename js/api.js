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

  // ==== Авто-подстановка даты конца ====
  const startEl = document.getElementById('date-start');
  const endEl = document.getElementById('date-end');

  if (startEl && endEl) {
    let manualEnd = false;

    const syncEnd = () => {
      if (!manualEnd) endEl.value = startEl.value;
    };

    startEl.addEventListener('input', syncEnd);
    startEl.addEventListener('change', syncEnd);

    endEl.addEventListener('input', (e) => {
      if (e.isTrusted) manualEnd = !!endEl.value;
    });
  }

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
    const displayKeys = ['ХАРАКТЕРИСТИКИ', 'МОНТАЖ СТОИМОСТЬ', 'ДЕМОНТАЖ СТОИМОСТЬ'];
    const rows = displayKeys
      .filter(k => details[k])
      .map(k => {
        const valHtml = String(details[k]).replace(/\n/g, '<br>');
        return `<div class="lightbox__detail">
                  <span class="lightbox__detail-key">${k}:</span>
                  <span class="lightbox__detail-val">${valHtml}</span>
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
