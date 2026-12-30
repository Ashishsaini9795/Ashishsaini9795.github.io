/* =========================================================================
   DrPhysioIQ — Shared App Shell (Drawer, Search Overlay, Theme & Data Loader)
   ========================================================================= */

window.DrPhysio = (function () {
  'use strict';

  let cachedPosts = null;

  const ICONS = {
    clock: '<svg class="ico ico-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrowRight: '<svg class="ico ico-xs" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    chevronDown: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    chevronUp: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09171e' : '#f7feff');
    document.querySelectorAll('[data-theme-label]').forEach(function (el) {
      el.textContent = theme === 'dark' ? 'Dark' : 'Light';
    });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.textContent = theme === 'dark' ? 'Switch to Light' : 'Switch to Dark';
    });
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('dp_theme'); } catch (e) {}
    applyTheme(saved || 'light');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('dp_theme', next); } catch (e) {}
      });
    });
  }

  function initDrawer() {
    const toggle = document.getElementById('menuToggle');
    const closeBtn = document.getElementById('drawerClose');
    const drawer = document.getElementById('navDrawer');
    const backdrop = document.getElementById('drawerBackdrop');

    function setOpen(open) {
      if (!drawer || !backdrop) return;
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (toggle) toggle.addEventListener('click', function () { setOpen(!drawer.classList.contains('open')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    let activeKey = 'home';
    if (page === 'articles.html' || page === 'post.html') activeKey = 'articles';
    else if (page === 'study-notes.html') activeKey = 'study-notes';
    else if (page === 'exercises.html') activeKey = 'exercises';
    else if (page === 'about.html') activeKey = 'about';
    else if (page === 'contact.html') activeKey = 'contact';

    document.querySelectorAll('[data-nav]').forEach(function (el) {
      if (el.getAttribute('data-nav') === activeKey) {
        el.classList.add('active');
        el.setAttribute('aria-current', 'page');
      }
    });
  }

  function initSearchOverlay() {
    const openBtn = document.getElementById('searchOpenBtn');
    const overlay = document.getElementById('searchOverlay');
    const closeBtn = document.getElementById('searchCloseBtn');
    const input = document.getElementById('globalSearchInput');
    const resultsEl = document.getElementById('globalSearchResults');
    if (!openBtn || !overlay || !input || !resultsEl) return;

    function open() {
      overlay.classList.add('open');
      setTimeout(function () { input.focus(); }, 60);
      renderResults('');
    }
    function close() { overlay.classList.remove('open'); }

    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    async function renderResults(q) {
      let posts = [];
      try { posts = await loadPosts(); } catch (e) { resultsEl.innerHTML = '<p style="padding:14px;color:var(--ink-muted);margin:0;">Unable to load.</p>'; return; }
      const list = filterPosts(posts, q, 'All', 'All').slice(0, 10);
      if (!list.length) {
        resultsEl.innerHTML = '<p style="padding:16px;text-align:center;color:var(--ink-muted);margin:0;">No matches found.</p>';
        return;
      }
      resultsEl.innerHTML = list.map(function (p) {
        return '<a class="search-result-item" href="post.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '<img src="' + escapeHtml(p.image) + '" alt="" loading="lazy"/>' +
          '<div><strong>' + escapeHtml(p.title) + '</strong><span>' + escapeHtml(p.category) + ' · ' + p.readingTime + ' min</span></div>' +
        '</a>';
      }).join('');
    }

    let timer;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { renderResults(input.value); }, 100);
    });
  }

  function showToast(msg) {
    let el = document.getElementById('dpToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dpToast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  async function loadPosts() {
    if (cachedPosts) return cachedPosts;
    const res = await fetch('data/posts.json?v=7');
    if (!res.ok) throw new Error('Failed to load posts');
    const data = await res.json();
    cachedPosts = data.posts || [];
    return cachedPosts;
  }

  function renderPostCard(post) {
    const url = 'post.html?slug=' + encodeURIComponent(post.slug);
    const yearTag = post.bptYear
      ? '<span class="year-badge">' + escapeHtml(post.module ? post.bptYear + ' · ' + post.module : post.bptYear) + '</span>'
      : '';
    return (
      '<article class="post-card">' +
        '<a class="post-card-media" href="' + url + '" aria-label="Read ' + escapeHtml(post.title) + '">' +
          '<img src="' + escapeHtml(post.image) + '" alt="' + escapeHtml(post.title) + '" loading="lazy" width="640" height="400"/>' +
        '</a>' +
        '<div class="post-card-body">' +
          '<div class="post-card-tags"><span class="cat-badge">' + escapeHtml(post.category) + '</span>' + yearTag + '</div>' +
          '<h3><a href="' + url + '">' + escapeHtml(post.title) + '</a></h3>' +
          '<p class="post-card-excerpt">' + escapeHtml(post.excerpt) + '</p>' +
          '<div class="post-card-footer">' +
            '<span class="read-time">' + ICONS.clock + ' ' + post.readingTime + ' min · ' + escapeHtml(post.dateFormatted) + '</span>' +
            '<a class="read-more-link" href="' + url + '">Read ' + ICONS.arrowRight + '</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function filterPosts(posts, query, category, year) {
    const q = (query || '').trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    return posts.filter(function (p) {
      if (category && category !== 'All' && p.category !== category) return false;
      if (year && year !== 'All' && p.bptYear !== year) return false;
      if (!terms.length) return true;
      const hay = (p.title + ' ' + p.excerpt + ' ' + p.category + ' ' + p.bptYear + ' ' + (p.module || '') + ' ' + (p.labels || []).join(' ')).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) !== -1; });
    });
  }

  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }

  function init() {
    initTheme();
    initDrawer();
    initSearchOverlay();
    registerSW();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return {
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    showToast: showToast,
    loadPosts: loadPosts,
    renderPostCard: renderPostCard,
    filterPosts: filterPosts
  };
})();
