// js/api.js
const API = {
  async post(payload) {
    if (CONFIG.DEMO_MODE) {
      console.log('DEMO POST:', payload);
      await new Promise(r => setTimeout(r, 800));
      return { success: true, applicationId: 'DEMO_' + Date.now(), row: 2 };
    }

    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }

    return await response.json();
  },

  async get(params) {
    if (CONFIG.DEMO_MODE) {
      console.log('DEMO GET:', params);
      return {};
    }
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${CONFIG.API_URL}?${query}`);
    return await response.json();
  },

  async getObjectDetails() {
    if (CONFIG.DEMO_MODE) return { success: true, data: {} };
    const response = await fetch(CONFIG.API_URL + '?action=getObjectDetails');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  },

  async getApplication(row) {
    if (CONFIG.DEMO_MODE) {
      return { success: true, row: row, data: {} };
    }
    const response = await fetch(CONFIG.API_URL + '?action=getApplication&row=' + encodeURIComponent(row));
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  },

  async generatePresentation(objects) {
    if (CONFIG.DEMO_MODE) {
      await new Promise(r => setTimeout(r, 800));
      return { success: true, pptxUrl: '#', pdfUrl: '#', slideCount: 10 };
    }
    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'generatePresentation',
        objects: objects
      })
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  }
};
