/* =========================================================================
   DrPhysioIQ — Shared App Utilities, Theme, Lucide Icons, Data Loader & PWA
   ========================================================================= */

window.DrPhysio = (function () {
  'use strict';

  let cachedPosts = null;

  const ICONS = {
    sun: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    menu: '<svg class="ico" viewBox="0 0 24 24"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    close: '<svg class="ico" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    clock: '<svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrowRight: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    chevronDown: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    chevronUp: '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1318' : '#ffffff');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
    });
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('dp_theme'); } catch (e) {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('dp_theme', next); } catch (e) {}
      });
    });
  }

  function initNavigation() {
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('mobileMenu');

    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        const open = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.innerHTML = open ? ICONS.close : ICONS.menu;
      });
      menu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          menu.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.innerHTML = ICONS.menu;
        });
      });
    }

    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    let activeKey = 'home';
    if (page === 'articles.html' || page === 'post.html') activeKey = 'articles';
    else if (page === 'study-notes.html') activeKey = 'study-notes';
    else if (page === 'about.html') activeKey = 'about';
    else if (page === 'contact.html') activeKey = 'contact';

    document.querySelectorAll('[data-nav]').forEach(function (el) {
      if (el.getAttribute('data-nav') === activeKey) {
        el.classList.add('active');
        el.setAttribute('aria-current', 'page');
      }
    });
  }

  function initBackToTop() {
    const btn = document.getElementById('backTop');
    const footerBtn = document.getElementById('footerBackTop');

    function scrollTop(e) {
      if (e) e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (btn) {
      window.addEventListener('scroll', function () {
        btn.classList.toggle('visible', window.scrollY > 360);
      }, { passive: true });
      btn.addEventListener('click', scrollTop);
    }
    if (footerBtn) footerBtn.addEventListener('click', scrollTop);
  }

  function initYear() {
    document.querySelectorAll('[data-year-now]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function showToast(msg) {
    let el = document.getElementById('dpToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dpToast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  async function loadPosts() {
    if (cachedPosts) return cachedPosts;
    const res = await fetch('data/posts.json?v=6');
    if (!res.ok) throw new Error('Failed to load articles index');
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
          '<div class="post-card-tags">' +
            '<span class="cat-badge">' + escapeHtml(post.category) + '</span>' +
            yearTag +
          '</div>' +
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
      const haystack = (
        p.title + ' ' + p.excerpt + ' ' + p.category + ' ' + p.bptYear + ' ' +
        (p.module || '') + ' ' + (p.labels || []).join(' ')
      ).toLowerCase();
      return terms.every(function (t) { return haystack.indexOf(t) !== -1; });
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
    initNavigation();
    initBackToTop();
    initYear();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    showToast: showToast,
    loadPosts: loadPosts,
    renderPostCard: renderPostCard,
    filterPosts: filterPosts
  };
})();
