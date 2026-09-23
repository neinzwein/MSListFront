// js/app.js
document.addEventListener('DOMContentLoaded', () => {
  // Роутинг по табам
  document.querySelectorAll('.nav__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));
      btn.classList.add('nav__btn--active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('tab--active');
    });
  });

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

  // ==== Распознать через ИИ ====
  const parseBtn = document.getElementById('parse-text');
  if (parseBtn) {
    parseBtn.addEventListener('click', async () => {
      const text = document.getElementById('raw-text').value.trim();
      if (!text) {
        showToast('Вставьте текст заявки', 'error');
        return;
      }

      parseBtn.disabled = true;
      parseBtn.textContent = 'Распознавание...';

      try {
        const catalog = CATALOG_DATA.map(obj => ({
          name: obj.name,
          group: obj.group,
          variants: obj.variants.map(v => ({
            id: v.id,
            label: v.label,
            sheetName: v.sheetName,
            groupNum: v.groupNum
          }))
        }));

        const result = await API.post({
          action: 'parseText',
          text: text,
          catalog: catalog
        });

        if (result.success && result.parsed) {
          Cart.applyParsed(result.parsed);

          const box = document.getElementById('parse-result');
          const objCount = (result.parsed.objects || []).length;
          const notFound = result.parsed.notFound || [];

          let html = '<h3>Распознано</h3>';
          html += `<p><strong>Мероприятие:</strong> ${result.parsed.event || '—'}</p>`;
          html += `<p><strong>Даты:</strong> ${result.parsed.date_start || '—'} — ${result.parsed.date_end || '—'}</p>`;
          html += `<p><strong>Место:</strong> ${result.parsed.place || '—'}</p>`;
          html += `<p><strong>Ответственный:</strong> ${result.parsed.responsible || '—'}</p>`;
          html += `<p><strong>Объектов найдено:</strong> ${objCount}</p>`;

          if (notFound.length) {
            html += `<p style="color: var(--color-danger);"><strong>Не найдено в справочнике:</strong> ${notFound.join(', ')}</p>`;
          }

          box.innerHTML = html;
          box.style.display = 'block';

          showToast('Распознано! Проверьте данные на вкладке «Каталог»', 'success');
        } else {
          showToast('Не удалось распознать: ' + (result.error || ''), 'error');
        }
      } catch (err) {
        showToast('Ошибка: ' + err.message, 'error');
      } finally {
        parseBtn.disabled = false;
        parseBtn.textContent = 'Распознать через ИИ';
      }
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

function openLightbox(src, caption) {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  img.src = src;
  cap.textContent = caption || '';
  box.classList.add('lightbox--visible');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const box = document.getElementById('lightbox');
  box.classList.remove('lightbox--visible');
  document.body.style.overflow = '';
}
