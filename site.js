(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Sticky header scroll state
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // 2. Card hover glow
  if (!prefersReducedMotion && finePointer) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--cx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--cy', `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  // 3. Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      document.documentElement.classList.add('js');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      reveals.forEach((el) => observer.observe(el));
    }
  }

  // 4. Interactive screenshot gallery + lightbox
  const gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    const thumbs = Array.from(gallery.querySelectorAll('[data-slide]'));
    const stageImg = gallery.querySelector('[data-gallery-img]');
    const titleEl = gallery.querySelector('[data-gallery-title]');
    const captionEl = gallery.querySelector('[data-gallery-caption]');
    const counterEl = gallery.querySelector('[data-gallery-counter]');
    const prevBtn = gallery.querySelector('[data-gallery-prev]');
    const nextBtn = gallery.querySelector('[data-gallery-next]');
    const openBtn = gallery.querySelector('[data-gallery-open]');

    const dialog = document.getElementById('lightbox');
    const lbImg = dialog ? dialog.querySelector('[data-lightbox-img]') : null;
    const lbTitle = dialog ? dialog.querySelector('[data-lightbox-title]') : null;
    const lbCaption = dialog ? dialog.querySelector('[data-lightbox-caption]') : null;
    const lbPrev = dialog ? dialog.querySelector('[data-lightbox-prev]') : null;
    const lbNext = dialog ? dialog.querySelector('[data-lightbox-next]') : null;
    const lbClose = dialog ? dialog.querySelector('[data-lightbox-close]') : null;

    let current = 0;

    const render = (index) => {
      current = (index + thumbs.length) % thumbs.length;
      const active = thumbs[current];
      const src = active.dataset.src;
      const alt = active.dataset.alt || '';
      const title = active.dataset.title || '';
      const caption = active.dataset.caption || '';

      if (stageImg) {
        stageImg.src = src;
        stageImg.alt = alt;
      }
      if (titleEl) titleEl.textContent = title;
      if (captionEl) captionEl.textContent = caption;
      if (counterEl) counterEl.textContent = `${current + 1} / ${thumbs.length}`;

      thumbs.forEach((btn, idx) => {
        btn.setAttribute('aria-pressed', idx === current ? 'true' : 'false');
      });

      if (dialog && dialog.open && lbImg) {
        lbImg.src = src;
        lbImg.alt = alt;
        if (lbTitle) lbTitle.textContent = `${title} (${current + 1}/${thumbs.length})`;
        if (lbCaption) lbCaption.textContent = caption;
      }
    };

    thumbs.forEach((btn, idx) => btn.addEventListener('click', () => render(idx)));
    prevBtn?.addEventListener('click', () => render(current - 1));
    nextBtn?.addEventListener('click', () => render(current + 1));

    openBtn?.addEventListener('click', () => {
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
        render(current);
      }
    });

    lbPrev?.addEventListener('click', () => render(current - 1));
    lbNext?.addEventListener('click', () => render(current + 1));
    lbClose?.addEventListener('click', () => dialog?.close());

    dialog?.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const insideGallery = gallery.contains(document.activeElement);
      if (dialog?.open || insideGallery) {
        event.preventDefault();
        render(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });

    render(0);
  }

  // 5. Accessible tabs (Games page "Under the Hood")
  document.querySelectorAll('[data-tabs]').forEach((container) => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    const activate = (tab, focusTab = false) => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((btn) => {
        const selected = btn === tab;
        btn.setAttribute('aria-selected', selected ? 'true' : 'false');
        btn.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
      if (focusTab) tab.focus();
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          activate(tabs[(idx + 1) % tabs.length], true);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        }
      });
    });
  });

  // 6. Copy email buttons (Support & Delete Account pages)
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail;
      const feedback = btn.parentElement?.querySelector('[data-copy-feedback]');
      try {
        await navigator.clipboard.writeText(email);
        if (feedback) feedback.textContent = 'Copied!';
      } catch {
        if (feedback) feedback.textContent = email;
      }
      window.setTimeout(() => {
        if (feedback) feedback.textContent = '';
      }, 2400);
    });
  });
})();
