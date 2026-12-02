(() => {
  const root = document.documentElement;
  const header = document.querySelector('header.top');
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menu');
  const themeBtn = document.getElementById('theme');
  const desktop = window.matchMedia('(min-width: 52rem)');
  const darkPref = window.matchMedia('(prefers-color-scheme: dark)');

  /* Color theme: follows the system until the visitor picks one */
  const currentTheme = () => root.dataset.theme || (darkPref.matches ? 'dark' : 'light');
  const syncThemeBtn = () => themeBtn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
  syncThemeBtn();
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeBtn();
  });

  /* Mobile menu */
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* Header shadow once the page scrolls */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', window.scrollY > 8);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Highlight the nav link for the section in view */
  if ('IntersectionObserver' in window) {
    const links = new Map([...nav.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        const link = links.get(en.target.id);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => { if (links.has(s.id)) io.observe(s); });
  }
})();

/* Tabs, copy email, back to top */
(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      let next = null;
      if (step) next = tabs[(i + step + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });

  const copyBtn = document.getElementById('copy');
  if (copyBtn) {
    const label = copyBtn.textContent;
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; }
      catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (_) {}
        ta.remove();
      }
      copyBtn.textContent = ok ? 'Email copied' : 'Copy failed. Select the email below.';
      setTimeout(() => { copyBtn.textContent = label; }, 2400);
    });
  }

  const up = document.getElementById('to-top');
  if (up) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toggle = () => { up.hidden = window.scrollY < 700; };
    window.addEventListener('scroll', () => requestAnimationFrame(toggle), { passive: true });
    toggle();
    up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }));
  }
})();

/* Dynamic content, multi-page navigation */
(() => {
  const el = (tag, props = {}, kids = []) => {
    const n = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v);
    });
    [].concat(kids).forEach((k) => { if (k) n.append(k); });
    return n;
  };
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const reviews = (Array.isArray(window.REVIEWS) ? window.REVIEWS : []).filter((r) => r && r.text);
  const link = (p) => 'project.html?p=' + encodeURIComponent(p.slug);
  const tagList = (p, cls) => el('div', { class: cls }, (p.tags || []).map((t) => el('span', { class: 'tag', text: t })));
  const card = (p) => el('article', { class: 'card' }, [
    el('div', { class: 'cat', text: p.category }),
    el('h3', {}, el('a', { href: link(p), text: p.title })),
    el('p', { class: 'meta', text: [p.audience, p.format].filter(Boolean).join(' · ') }),
    el('p', { text: p.summary }),
    tagList(p, 'tags'),
    el('a', { class: 'card-link', href: link(p), text: 'View details' })
  ]);

  /* Home: featured work */
  const feat = document.querySelector('[data-featured]');
  if (feat) {
    const flagged = projects.filter((p) => p.featured);
    feat.replaceChildren(...(flagged.length ? flagged : projects).slice(0, 3).map(card));
  }

  /* Work page: filters */
  const list = document.querySelector('[data-projects]');
  if (list) {
    const bar = document.querySelector('[data-filters]');
    const count = document.querySelector('[data-count]');
    const cats = ['All', ...new Set(projects.map((p) => p.category))];
    let active = new URLSearchParams(location.search).get('topic');
    if (!cats.includes(active)) active = 'All';
    cats.forEach((c) => bar.append(el('button', { type: 'button', 'data-cat': c, text: c })));
    const draw = () => {
      const shown = projects.filter((p) => active === 'All' || p.category === active);
      list.replaceChildren(...shown.map(card));
      count.textContent = 'Showing ' + shown.length + ' of ' + projects.length + ' dossiers';
      bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === active)));
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) { active = b.dataset.cat; draw(); }
    });
    draw();
  }

  /* Project page */
  const box = document.querySelector('[data-project-detail]');
  if (box) {
    const slug = new URLSearchParams(location.search).get('p');
    const i = projects.findIndex((p) => p.slug === slug);
    if (i < 0) {
      box.replaceChildren(
        el('h1', { text: 'Project not found' }),
        el('p', { text: 'That dossier doesn’t exist, or the link is out of date.' }),
        el('a', { class: 'btn', href: 'work.html', text: 'See all work' })
      );
    } else {
      const p = projects[i];
      const prev = projects[(i - 1 + projects.length) % projects.length];
      const next = projects[(i + 1) % projects.length];
      const nav = projects.length > 1 ? el('div', { class: 'pager' }, [
        el('a', { href: link(prev), class: 'prev' }, [el('small', { text: 'Previous' }), prev.title]),
        el('a', { href: link(next), class: 'next' }, [el('small', { text: 'Next' }), next.title])
      ]) : null;
      document.title = p.title + ' | Prateek';
      box.replaceChildren(
        el('p', { class: 'crumbs' }, [el('a', { href: 'work.html', text: 'Work' }), ' / ' + p.category]),
        el('h1', { text: p.title }),
        el('ul', { class: 'facts' }, [p.audience, p.format].filter(Boolean).map((t) => el('li', { text: t }))),
        el('p', { class: 'lede', text: p.summary }),
        el('h2', { text: 'What’s inside' }),
        el('ul', { class: 'inside' }, (p.inside || []).map((t) => el('li', { text: t }))),
        tagList(p, 'tags'),
        nav
      );
    }
  }

  /* Reviews */
  const rv = document.querySelector('[data-reviews]');
  if (rv) {
    const more = document.querySelector('[data-reviews-more]');
    const empty = document.querySelector('[data-reviews-empty]');
    const STEP = 6;
    let shown = 0;
    const stars = (n) => { n = Math.max(1, Math.min(5, Math.round(n))); return '★'.repeat(n) + '☆'.repeat(5 - n); };
    const rcard = (r) => el('figure', { class: 'review' }, [
      r.rating ? el('div', { class: 'stars', 'aria-label': r.rating + ' out of 5 stars', text: stars(r.rating) }) : null,
      el('blockquote', {}, el('p', { text: r.text })),
      el('figcaption', {}, [
        el('strong', { text: r.name || 'Anonymous creator' }),
        r.role ? el('span', { text: r.role }) : null,
        r.date ? el('span', { text: r.date }) : null
      ])
    ]);
    const showNext = () => {
      reviews.slice(shown, shown + STEP).forEach((r) => rv.append(rcard(r)));
      shown = Math.min(reviews.length, shown + STEP);
      more.hidden = shown >= reviews.length;
    };
    empty.hidden = reviews.length > 0;
    more.addEventListener('click', showNext);
    showNext();
  }

  /* Nav state across pages */
  const file = (u) => (new URL(u, location.href).pathname.split('/').pop() || 'index.html').toLowerCase();
  const here = ({ 'project.html': 'work.html' })[file(location.href)] || file(location.href);
  const byId = new Map();
  document.querySelectorAll('header.top nav a:not(.btn)').forEach((a) => {
    const u = new URL(a.href, location.href);
    if (file(a.href) !== here) return;
    if (u.hash) byId.set(u.hash.slice(1), a);
    else a.setAttribute('aria-current', 'page');
  });
  if (byId.size && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        byId.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(en.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
