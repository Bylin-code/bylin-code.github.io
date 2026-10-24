/* Optional Umami events. Never delay navigation or interfere with links. */
(() => {
  'use strict';
  const key = 'portfolio-campaign';
  const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const params = new URLSearchParams(window.location.search);
  const campaign = {};
  for (const field of fields) {
    const value = params.get(field);
    if (value) campaign[field] = value.slice(0, 100);
  }
  // Retain campaign labels across pages in this tab for up to 30 minutes.
  // No identity, email, form contents, or persistent visitor ID is stored.
  try {
    if (Object.keys(campaign).length) {
      sessionStorage.setItem(key, JSON.stringify({ expires: Date.now() + 1800000, campaign }));
    } else {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved && saved.expires > Date.now()) {
        for (const field of fields) {
          if (typeof saved.campaign?.[field] === 'string') campaign[field] = saved.campaign[field].slice(0, 100);
        }
      } else {
        sessionStorage.removeItem(key);
      }
    }
  } catch (_) { /* Storage may be disabled; current-page attribution still works. */ }

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented) return;
    let url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    let name = link.dataset.portfolioEvent;
    let channel;
    if (!name && url.protocol === 'mailto:') {
      name = 'contact_click'; channel = 'email';
    } else if (!name && (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com'))) {
      name = 'contact_click'; channel = 'linkedin';
    } else if (!name && url.origin === window.location.origin) {
      if (/\/resume\/?$/.test(url.pathname)) name = 'resume_click';
      if (/\/contact\/?$/.test(url.pathname)) { name = 'contact_click'; channel = 'contact_page'; }
    }
    if (!name || typeof window.umami?.track !== 'function') return;
    try {
      const data = { ...campaign, page: window.location.pathname };
      if (channel) data.channel = channel;
      // A click signals intent, not a confirmed download or message delivery.
      Promise.resolve(window.umami.track(name, data)).catch(() => {});
    } catch (_) { /* Analytics failures must not affect the site. */ }
  });
})();
