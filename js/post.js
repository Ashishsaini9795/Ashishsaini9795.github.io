/* =========================================================================
   DrPhysioIQ — Dynamic Article Loader, Auto-TOC, Exercise Motion & Reader
   ========================================================================= */

(async function () {
  'use strict';
  const DP = window.DrPhysio;
  const articleEl = document.getElementById('articleContent');
  const breadcrumbsEl = document.getElementById('articleBreadcrumbs');
  const tocDesktop = document.getElementById('tocDesktopList');
  const tocMobile = document.getElementById('tocMobileList');
  const tocMobileWrap = document.getElementById('tocMobileWrap');
  const tocDesktopWrap = document.getElementById('tocDesktopWrap');
  const postNavEl = document.getElementById('postNav');
  const relatedGrid = document.getElementById('relatedGrid');
  const progressBar = document.getElementById('readingProgress');

  if (!articleEl) return;

  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');

  let posts = [];
  try {
    posts = await DP.loadPosts();
  } catch (err) {
    articleEl.innerHTML = '<div class="loader-box"><h3>Unable to load article index</h3><p><a href="articles.html">Browse all articles</a></p></div>';
    return;
  }

  const idx = slug ? posts.findIndex(function (p) { return p.slug === slug; }) : 0;
  if (idx === -1) {
    articleEl.innerHTML = '<div class="article-body"><div class="empty-state">' +
      '<h3>Article not found</h3>' +
      '<p>This article may have moved.</p>' +
      '<a class="btn btn-primary" href="articles.html">Browse All ' + posts.length + ' Articles</a>' +
    '</div></div>';
    return;
  }

  const post = posts[idx];

  let contentData;
  try {
    const res = await fetch('data/content/' + encodeURIComponent(post.slug) + '.json?v=6');
    if (!res.ok) throw new Error('Not found');
    contentData = await res.json();
  } catch (err) {
    articleEl.innerHTML = '<div class="article-body"><div class="empty-state"><h3>Could not load article</h3><p>Please try refreshing.</p></div></div>';
    return;
  }

  // Dynamic SEO metadata (works on both github.io preview and custom domain)
  const siteOrigin = location.origin || 'https://drphysioiq.me';
  const canonicalUrl = siteOrigin + '/post.html?slug=' + encodeURIComponent(post.slug);
  document.title = post.title + ' | DrPhysioIQ';
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute('content', post.excerpt);
  const canLink = document.querySelector('link[rel="canonical"]');
  if (canLink) canLink.setAttribute('href', canonicalUrl);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', post.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', post.excerpt);
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  const ogImg = document.querySelector('meta[property="og:image"]');
  if (ogImg) ogImg.setAttribute('content', siteOrigin + '/' + post.image);

  const schemaEl = document.createElement('script');
  schemaEl.type = 'application/ld+json';
  schemaEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    headline: post.title,
    description: post.excerpt,
    image: siteOrigin + '/' + post.image,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: 'DrPhysioIQ', url: siteOrigin },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl }
  });
  document.head.appendChild(schemaEl);

  if (breadcrumbsEl) {
    breadcrumbsEl.innerHTML =
      '<a href="index.html">Home</a> <span>/</span> ' +
      '<a href="articles.html?cat=' + encodeURIComponent(post.category) + '">' + DP.escapeHtml(post.category) + '</a> <span>/</span> ' +
      '<span>' + DP.escapeHtml(post.title.length > 48 ? post.title.slice(0, 46) + '…' : post.title) + '</span>';
  }

  const labelsHtml = (post.labels && post.labels.length)
    ? '<div class="article-labels">' + post.labels.map(function (l) {
        return '<a href="articles.html?q=' + encodeURIComponent(l) + '">#' + DP.escapeHtml(l) + '</a>';
      }).join('') + '</div>'
    : '';

  const exerciseAnimHtml = window.DrExerciseAnim
    ? window.DrExerciseAnim.renderCard(window.DrExerciseAnim.matchKey(post), true)
    : '';

  articleEl.innerHTML =
    '<header class="article-header">' +
      '<div class="article-badges">' +
        '<span class="cat-badge">' + DP.escapeHtml(post.category) + '</span>' +
        '<span class="year-badge">' + DP.escapeHtml(post.module ? post.bptYear + ' · ' + post.module : post.bptYear) + '</span>' +
      '</div>' +
      '<h1>' + DP.escapeHtml(post.title) + '</h1>' +
      '<div class="article-meta-bar">' +
        '<div class="article-meta">' +
          '<span>' + DP.ICONS.clock + ' ' + post.readingTime + ' min read</span>' +
          '<span>' + DP.escapeHtml(post.dateFormatted) + '</span>' +
          '<span>' + post.wordCount.toLocaleString() + ' words</span>' +
        '</div>' +
        '<div class="reader-tools" aria-label="Reading tools">' +
          '<button type="button" class="tool-btn" id="fontDown" aria-label="Decrease font size">A-</button>' +
          '<button type="button" class="tool-btn" id="fontUp" aria-label="Increase font size">A+</button>' +
          '<button type="button" class="tool-btn" id="sharePostBtn" aria-label="Share article">' +
            '<svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4m0-11-6.8 4"/></svg>' +
          '</button>' +
          '<button type="button" class="tool-btn" id="printPostBtn" aria-label="Print article">' +
            '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<figure class="article-cover">' +
      '<img src="' + DP.escapeHtml(post.image) + '" alt="' + DP.escapeHtml(post.title) + '" width="960" height="540"/>' +
    '</figure>' +
    '<div id="tocMobileSlot"></div>' +
    '<div class="article-body" id="articleBody">' +
      '<div id="exerciseAnimSlot">' + exerciseAnimHtml + '</div>' +
      contentData.html +
    '</div>' +
    labelsHtml +
    '<div class="medical-disclaimer">' +
      '<strong>Educational Note:</strong> This guide is for physiotherapy learning and general information. It does not replace individualized clinical assessment or advice.' +
    '</div>' +
    '<div class="author-box">' +
      '<div class="author-avatar" aria-hidden="true">AS</div>' +
      '<div class="author-info">' +
        '<h3>Dr. Ashish Kumar Saini, PT</h3>' +
        '<p>Founder &amp; Lead Physiotherapist, Dr PHYSIO iQ &mdash; creating clean BPT study notes, clinical special tests, and evidence-based rehabilitation guides.</p>' +
      '</div>' +
    '</div>';

  const mobileSlot = document.getElementById('tocMobileSlot');
  if (mobileSlot && tocMobileWrap) mobileSlot.appendChild(tocMobileWrap);

  const bodyEl = document.getElementById('articleBody');
  if (bodyEl) {
    // Strip redundant leading <h1> tags inside migrated Blogger post HTML
    bodyEl.querySelectorAll('h1').forEach(function (innerH1) {
      innerH1.remove();
    });
    bodyEl.querySelectorAll('table').forEach(function (tbl) {
      if (!tbl.closest('.dp-table-scroll') && !tbl.closest('.table-wrap')) {
        const wrap = document.createElement('div');
        wrap.className = 'table-wrap';
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }
    });

    // Move exercise animation nicely right before an Exercise/Rehab/Management heading if present
    const exSlot = document.getElementById('exerciseAnimSlot');
    if (exSlot) {
      const headings = Array.from(bodyEl.querySelectorAll('h2, h3, .dp-sec-heading'));
      const rehabH = headings.find(function (h) {
        return /exercise|rehab|treatment|management|stretch|protocol|phase/i.test(h.textContent || '');
      });
      if (rehabH && rehabH.parentNode) {
        rehabH.parentNode.insertBefore(exSlot, rehabH.nextSibling);
      }
    }
  }

  // Auto-generate Table of Contents
  const headings = bodyEl ? Array.from(bodyEl.querySelectorAll('h2, h3, .dp-sec-heading')) : [];
  const tocItems = [];
  headings.forEach(function (h, i) {
    if (h.closest('.dp-note-header') || h.closest('.dp-toc-box') || h.closest('.ex-card')) return;
    const text = (h.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || text.length < 3 || text.length > 130) return;
    if (!h.id) {
      h.id = 'sec-' + i + '-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    }
    tocItems.push({ id: h.id, text: text, isSub: h.tagName === 'H3', el: h });
  });

  if (tocItems.length >= 2) {
    const tocHtml = tocItems.map(function (item) {
      return '<li><a href="#' + item.id + '" class="' + (item.isSub ? 'toc-h3' : '') + '">' + DP.escapeHtml(item.text) + '</a></li>';
    }).join('');
    if (tocDesktop) tocDesktop.innerHTML = tocHtml;
    if (tocMobile) tocMobile.innerHTML = tocHtml;
    if (tocDesktopWrap) tocDesktopWrap.hidden = false;
    if (tocMobileWrap) tocMobileWrap.hidden = false;
    if (tocMobile) {
      tocMobile.addEventListener('click', function (e) {
        if (e.target.tagName === 'A' && tocMobileWrap) tocMobileWrap.open = false;
      });
    }
    if ('IntersectionObserver' in window && tocDesktop) {
      const linkMap = {};
      tocDesktop.querySelectorAll('a').forEach(function (a) { linkMap[a.getAttribute('href').slice(1)] = a; });
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.remove('active'); });
            const active = linkMap[entry.target.id];
            if (active) active.classList.add('active');
          }
        });
      }, { rootMargin: '-76px 0px -70% 0px', threshold: 0 });
      tocItems.forEach(function (it) { observer.observe(it.el); });
    }
  } else {
    if (tocDesktopWrap) tocDesktopWrap.hidden = true;
    if (tocMobileWrap) tocMobileWrap.hidden = true;
  }

  // Reading Progress Bar
  if (progressBar) {
    window.addEventListener('scroll', function () {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  // Font size, share & print
  let fontSize = 16;
  try {
    const saved = parseFloat(localStorage.getItem('dp_font_size'));
    if (saved >= 14 && saved <= 21) fontSize = saved;
  } catch (e) {}
  document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');

  const fontUp = document.getElementById('fontUp');
  const fontDown = document.getElementById('fontDown');
  if (fontUp) fontUp.addEventListener('click', function () {
    fontSize = Math.min(21, fontSize + 1.5);
    document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');
    try { localStorage.setItem('dp_font_size', String(fontSize)); } catch (e) {}
  });
  if (fontDown) fontDown.addEventListener('click', function () {
    fontSize = Math.max(14, fontSize - 1.5);
    document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');
    try { localStorage.setItem('dp_font_size', String(fontSize)); } catch (e) {}
  });

  const shareBtn = document.getElementById('sharePostBtn');
  if (shareBtn) shareBtn.addEventListener('click', async function () {
    const url = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: post.title, text: post.excerpt, url: url }); return; } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(url); DP.showToast('Link copied'); return; } catch (e) {}
    }
    DP.showToast(url);
  });

  const printBtn = document.getElementById('printPostBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  // Prev / Next
  if (postNavEl) {
    const prevPost = idx > 0 ? posts[idx - 1] : null;
    const nextPost = idx < posts.length - 1 ? posts[idx + 1] : null;
    postNavEl.innerHTML =
      (prevPost ? '<a class="post-nav-card" href="post.html?slug=' + encodeURIComponent(prevPost.slug) + '"><small>&larr; Newer</small><strong>' + DP.escapeHtml(prevPost.title) + '</strong></a>' : '<div></div>') +
      (nextPost ? '<a class="post-nav-card next" href="post.html?slug=' + encodeURIComponent(nextPost.slug) + '"><small>Previous &rarr;</small><strong>' + DP.escapeHtml(nextPost.title) + '</strong></a>' : '<div></div>');
  }

  // Related Articles
  if (relatedGrid) {
    const sameCat = posts.filter(function (p) { return p.slug !== post.slug && p.category === post.category; });
    const others = posts.filter(function (p) { return p.slug !== post.slug && p.category !== post.category; });
    relatedGrid.innerHTML = sameCat.concat(others).slice(0, 3).map(DP.renderPostCard).join('');
  }
})();
