/* ============================================================
   拾光 · SHIGUANG — 共享交互脚本
   ============================================================ */
(function () {
  'use strict';

  /* —— 导航滚动效果 —— */
  var nav = document.getElementById('siteNav');
  if (nav) {
    var onScroll = function () {
      if (window.scrollY > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* —— 移动端菜单 —— */
  var toggle = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('open');
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.classList.remove('open');
        links.classList.remove('open');
      });
    });
  }

  /* —— 页脚年份 —— */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* —— 滚动显现 —— */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ============================================================
     摄影作品集 — 分类筛选 + 灯箱
     ============================================================ */
  var filterBar = document.getElementById('filterBar');
  var gallery = document.getElementById('gallery');
  var items = gallery ? Array.prototype.slice.call(gallery.querySelectorAll('.photo-item')) : [];

  /* —— 分类筛选 —— */
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.dataset.filter;
      items.forEach(function (it) {
        if (f === 'all' || it.dataset.cat === f) it.classList.remove('hidden');
        else it.classList.add('hidden');
      });
    });
  }

  /* —— 灯箱 —— */
  var lightbox = document.getElementById('lightbox');
  if (lightbox && items.length) {
    var lbArt = document.getElementById('lbArt');
    var lbTitle = document.getElementById('lbTitle');
    var lbDesc = document.getElementById('lbDesc');
    var lbCounter = document.getElementById('lbCounter');
    var current = 0;

    function visibleItems() {
      return items.filter(function (it) { return !it.classList.contains('hidden'); });
    }

    function artClassOf(item) {
      var art = item.querySelector('.photo-art');
      var cls = art.className.split(' ').filter(function (c) { return c.indexOf('art-') === 0; });
      return cls[0] || '';
    }
    function artRatioOf(item) {
      var art = item.querySelector('.photo-art');
      return art.style.aspectRatio || '4/5';
    }

    function render(i) {
      var list = visibleItems();
      if (!list.length) return;
      current = ((i % list.length) + list.length) % list.length;
      var it = list[current];
      lbArt.className = 'photo-art ' + artClassOf(it);
      lbArt.style.aspectRatio = artRatioOf(it);
      lbTitle.textContent = it.dataset.title || '';
      lbDesc.textContent = it.dataset.desc || '';
      lbCounter.textContent = pad(current + 1) + ' / ' + pad(list.length);
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function open(i) { render(i); lightbox.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function close() { lightbox.classList.remove('open'); document.body.style.overflow = ''; }
    function next() { render(current + 1); }
    function prev() { render(current - 1); }

    gallery.addEventListener('click', function (e) {
      var item = e.target.closest('.photo-item');
      if (!item) return;
      var list = visibleItems();
      open(list.indexOf(item));
    });

    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbNext').addEventListener('click', next);
    document.getElementById('lbPrev').addEventListener('click', prev);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    });
  }
})();
