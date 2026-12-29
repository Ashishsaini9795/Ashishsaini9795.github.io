/* =========================================================================
   DrPhysioIQ — Dynamic Article Loader, Auto-TOC, Scroll-Spy & Reader Tools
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
  let slug = params.get('slug');

  let posts = [];
  try {
    posts = await DP.loadPosts();
  } catch (err) {
    articleEl.innerHTML = '<div class="loader-box"><h3>Unable to load article index</h3><p><a href="articles.html">Browse all articles</a></p></div>';
    return;
  }

  // Fallback to first featured article if no slug provided
  let idx = slug ? posts.findIndex(function (p) { return p.slug === slug; }) : 0;
  if (idx === -1) {
    articleEl.innerHTML = '<div class="article-body"><div class="empty-state">' +
      '<i class="fa-solid fa-file-circle-question"></i>' +
      '<h3>Article not found</h3>' +
      '<p>This article may have moved or the URL may be incomplete.</p>' +
      '<a class="btn btn-primary" href="articles.html">Browse All ' + posts.length + ' Articles</a>' +
    '</div></div>';
    return;
  }

  const post = posts[idx];

  // Fetch full lazy-loaded article HTML
  let contentData;
  try {
    const res = await fetch('data/content/' + encodeURIComponent(post.slug) + '.json');
    if (!res.ok) throw new Error('Not found');
    contentData = await res.json();
  } catch (err) {
    articleEl.innerHTML = '<div class="article-body"><div class="empty-state"><h3>Could not load article content</h3><p>Please try refreshing the page.</p></div></div>';
    return;
  }

  // Update SEO metadata & JSON-LD schema dynamically (works on both github.io preview and custom domain)
  const siteOrigin = location.origin || 'https://ashishsaini9795.github.io';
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

  // Breadcrumbs
  if (breadcrumbsEl) {
    breadcrumbsEl.innerHTML =
      '<a href="index.html">Home</a> <span class="sep">/</span> ' +
      '<a href="articles.html?cat=' + encodeURIComponent(post.category) + '">' + DP.escapeHtml(post.category) + '</a> <span class="sep">/</span> ' +
      '<span>' + DP.escapeHtml(post.title.length > 52 ? post.title.slice(0, 50) + '…' : post.title) + '</span>';
  }

  // Labels markup
  const labelsHtml = (post.labels && post.labels.length)
    ? '<div class="article-labels">' + post.labels.map(function (l) {
        return '<a href="articles.html?q=' + encodeURIComponent(l) + '">#' + DP.escapeHtml(l) + '</a>';
      }).join('') + '</div>'
    : '';

  // Render Article Header, Cover, Mobile TOC placeholder, Body, Labels, Disclaimer, Author
  articleEl.innerHTML =
    '<header class="article-header">' +
      '<div class="article-badges">' +
        '<span class="cat-badge">' + DP.escapeHtml(post.category) + '</span>' +
        '<span class="year-badge">' + DP.escapeHtml(post.module ? post.bptYear + ' · ' + post.module : post.bptYear) + '</span>' +
      '</div>' +
      '<h1>' + DP.escapeHtml(post.title) + '</h1>' +
      '<div class="article-meta-bar">' +
        '<div class="article-meta">' +
          '<span><i class="fa-regular fa-user"></i> ' + DP.escapeHtml(post.author) + '</span>' +
          '<span><i class="fa-regular fa-calendar"></i> ' + DP.escapeHtml(post.dateFormatted) + '</span>' +
          '<span><i class="fa-regular fa-clock"></i> ' + post.readingTime + ' min read</span>' +
          '<span><i class="fa-regular fa-file-lines"></i> ' + post.wordCount.toLocaleString() + ' words</span>' +
        '</div>' +
        '<div class="reader-tools" aria-label="Reading tools">' +
          '<button type="button" class="tool-btn" id="fontDown" title="Decrease text size" aria-label="Decrease text size">A-</button>' +
          '<button type="button" class="tool-btn" id="fontUp" title="Increase text size" aria-label="Increase text size">A+</button>' +
          '<button type="button" class="tool-btn" id="sharePostBtn" title="Share article"><i class="fa-solid fa-share-nodes"></i></button>' +
          '<button type="button" class="tool-btn" id="printPostBtn" title="Print article"><i class="fa-solid fa-print"></i></button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<figure class="article-cover">' +
      '<img src="' + DP.escapeHtml(post.image) + '" alt="' + DP.escapeHtml(post.title) + '" width="960" height="540"/>' +
    '</figure>' +
    '<div id="tocMobileSlot"></div>' +
    '<div class="article-body" id="articleBody">' + contentData.html + '</div>' +
    labelsHtml +
    '<div class="medical-disclaimer">' +
      '<strong><i class="fa-solid fa-circle-info"></i> Educational &amp; Medical Note:</strong> ' +
      'This material is prepared for physiotherapy learning and general educational purposes. It does not replace an individualized assessment, diagnosis, or treatment plan from a qualified healthcare professional.' +
    '</div>' +
    '<div class="author-box">' +
      '<div class="author-avatar" aria-hidden="true">AS</div>' +
      '<div class="author-info">' +
        '<h3>Ashish Kumar Saini</h3>' +
        '<p>Founder &amp; Author of DrPhysioIQ. Creating structured BPT study notes, clinical special test guides, and evidence-based rehabilitation resources for students and health learners.</p>' +
      '</div>' +
    '</div>';

  // Move mobile TOC container right under cover
  const mobileSlot = document.getElementById('tocMobileSlot');
  if (mobileSlot && tocMobileWrap) {
    mobileSlot.appendChild(tocMobileWrap);
  }

  // Wrap any bare tables in .table-wrap for clean mobile scrolling
  const bodyEl = document.getElementById('articleBody');
  if (bodyEl) {
    bodyEl.querySelectorAll('table').forEach(function (tbl) {
      if (!tbl.closest('.dp-table-scroll') && !tbl.closest('.table-wrap')) {
        const wrap = document.createElement('div');
        wrap.className = 'table-wrap';
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }
    });
  }

  // Auto-generate Table of Contents from headings (h2, h3, .dp-sec-heading)
  const headings = bodyEl ? Array.from(bodyEl.querySelectorAll('h2, h3, .dp-sec-heading')) : [];
  const tocItems = [];
  headings.forEach(function (h, i) {
    // Skip empty headings or ones hidden inside .dp-note-header / .dp-toc-box
    if (h.closest('.dp-note-header') || h.closest('.dp-toc-box')) return;
    const text = (h.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || text.length < 3 || text.length > 130) return;
    if (!h.id) {
      h.id = 'sec-' + i + '-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    }
    const isSub = h.tagName === 'H3';
    tocItems.push({ id: h.id, text: text, isSub: isSub, el: h });
  });

  if (tocItems.length >= 2) {
    const tocHtml = tocItems.map(function (item) {
      return '<li><a href="#' + item.id + '" class="' + (item.isSub ? 'toc-h3' : '') + '">' + DP.escapeHtml(item.text) + '</a></li>';
    }).join('');
    if (tocDesktop) tocDesktop.innerHTML = tocHtml;
    if (tocMobile) tocMobile.innerHTML = tocHtml;
    if (tocDesktopWrap) tocDesktopWrap.hidden = false;
    if (tocMobileWrap) tocMobileWrap.hidden = false;

    // Close mobile TOC on link click
    if (tocMobile) {
      tocMobile.addEventListener('click', function (e) {
        if (e.target.tagName === 'A' && tocMobileWrap) tocMobileWrap.open = false;
      });
    }

    // Scroll-spy active highlight
    if ('IntersectionObserver' in window && tocDesktop) {
      const linkMap = {};
      tocDesktop.querySelectorAll('a').forEach(function (a) {
        linkMap[a.getAttribute('href').slice(1)] = a;
      });
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.remove('active'); });
            const active = linkMap[entry.target.id];
            if (active) active.classList.add('active');
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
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

  // Reader Tools: Font Size, Share, Print
  let fontSize = 16.5;
  try {
    const saved = parseFloat(localStorage.getItem('dp_font_size'));
    if (saved >= 14 && saved <= 22) fontSize = saved;
  } catch (e) {}
  document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');

  const fontUp = document.getElementById('fontUp');
  const fontDown = document.getElementById('fontDown');
  if (fontUp) {
    fontUp.addEventListener('click', function () {
      fontSize = Math.min(22, fontSize + 1.5);
      document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');
      try { localStorage.setItem('dp_font_size', String(fontSize)); } catch (e) {}
    });
  }
  if (fontDown) {
    fontDown.addEventListener('click', function () {
      fontSize = Math.max(14, fontSize - 1.5);
      document.documentElement.style.setProperty('--article-font-size', fontSize + 'px');
      try { localStorage.setItem('dp_font_size', String(fontSize)); } catch (e) {}
    });
  }

  const shareBtn = document.getElementById('sharePostBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async function () {
      const url = location.href;
      if (navigator.share) {
        try { await navigator.share({ title: post.title, text: post.excerpt, url: url }); return; } catch (e) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(url);
          DP.showToast('Article link copied to clipboard!');
          return;
        } catch (e) {}
      }
      DP.showToast('Share URL: ' + url);
    });
  }

  const printBtn = document.getElementById('printPostBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  // Previous / Next Article Navigation
  if (postNavEl) {
    const prevPost = idx > 0 ? posts[idx - 1] : null;
    const nextPost = idx < posts.length - 1 ? posts[idx + 1] : null;
    postNavEl.innerHTML =
      (prevPost
        ? '<a class="post-nav-card" href="post.html?slug=' + encodeURIComponent(prevPost.slug) + '"><small>&larr; Newer Article</small><strong>' + DP.escapeHtml(prevPost.title) + '</strong></a>'
        : '<div></div>') +
      (nextPost
        ? '<a class="post-nav-card next" href="post.html?slug=' + encodeURIComponent(nextPost.slug) + '"><small>Previous Article &rarr;</small><strong>' + DP.escapeHtml(nextPost.title) + '</strong></a>'
        : '<div></div>');
  }

  // Related Articles (same category first, excluding current)
  if (relatedGrid) {
    const sameCat = posts.filter(function (p) { return p.slug !== post.slug && p.category === post.category; });
    const others = posts.filter(function (p) { return p.slug !== post.slug && p.category !== post.category; });
    const related = sameCat.concat(others).slice(0, 3);
    relatedGrid.innerHTML = related.map(DP.renderPostCard).join('');
  }
})();
