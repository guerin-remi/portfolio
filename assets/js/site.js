(() => {
  // 1. Copy email button with dedicated screen-reader live status
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach((btn) => {
    const email = btn.getAttribute('data-copy-email') || 'pro.rguerin@gmail.com';
    const label = btn.querySelector('.copy-label');
    const icon = btn.querySelector('i');
    const status = btn.closest('.footer-direct-email')?.querySelector('[data-copy-status]');
    const defaultLabel = label ? label.textContent : 'Copier l’adresse';
    let timer;

    btn.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        input.remove();
      }

      if (label) {
        label.textContent = copied ? 'Adresse copiée' : email;
      }
      if (icon && copied) {
        icon.className = 'bi bi-check2';
      }
      if (status) {
        status.textContent = copied
          ? `Adresse ${email} copiée dans le presse-papiers.`
          : `Copie automatique indisponible : ${email}`;
      }
      btn.setAttribute('data-copied', copied ? 'true' : 'false');
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (label) label.textContent = defaultLabel;
        if (icon) icon.className = 'bi bi-copy';
        if (status) status.textContent = '';
        btn.removeAttribute('data-copied');
      }, 2600);
    });
  });

  // 2. Active section indicator on homepage navigation (including bottom #contact)
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]')).filter(
    (link) => link.getAttribute('href') !== '#accueil' && link.getAttribute('href') !== '#contenu'
  );
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      return section ? { id, link, section } : null;
    })
    .filter(Boolean);

  if (!sections.length) return;

  const setActive = (activeId) => {
    sections.forEach(({ id, link }) => {
      if (id === activeId) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const visible = new Map();
  const hasContact = sections.some(({ id }) => id === 'contact');

  const syncActive = () => {
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
    if (atBottom && hasContact) {
      setActive('contact');
      return;
    }
    if (visible.size > 0) {
      const best = sections.find(({ id }) => visible.has(id));
      if (best) setActive(best.id);
    } else if (window.scrollY < 240) {
      setActive(null);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visible.set(entry.target.id, entry.intersectionRatio);
        } else {
          visible.delete(entry.target.id);
        }
      });
      syncActive();
    },
    { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.25, 0.5] }
  );

  sections.forEach(({ section }) => observer.observe(section));
  window.addEventListener('scroll', syncActive, { passive: true });
})();
