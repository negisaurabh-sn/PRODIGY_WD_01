document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const navLinksContainer = document.getElementById('nav-links');
  const navIndicator = document.getElementById('nav-indicator');
  const sections = document.querySelectorAll('section');
  const statusBadge = document.getElementById('status-badge');
  const statusText = document.getElementById('status-text');
  const hamburger = document.getElementById('hamburger');
  const navWrapper = document.getElementById('nav-wrapper');
  const themeDots = document.querySelectorAll('.theme-dot');
  const themeButtons = document.querySelectorAll('.theme-card-btn');

  const SCROLL_THRESHOLD = 50;
  let activeLink = document.querySelector('.nav-link.active') || navLinks[0];

  /* ==========================================================================
     1. SCROLL DETECTION & HEADER TRANSFORMATION
     ========================================================================== */
  function handleScroll() {
    const scrollY = window.scrollY;

    if (scrollY > SCROLL_THRESHOLD) {
      if (!navbar.classList.contains('scrolled')) {
        navbar.classList.add('scrolled');
        statusBadge.classList.add('is-scrolled');
        statusText.textContent = `Navbar Mode: Scrolled (Glassmorphic, 64px)`;
      }
    } else {
      if (navbar.classList.contains('scrolled')) {
        navbar.classList.remove('scrolled');
        statusBadge.classList.remove('is-scrolled');
        statusText.textContent = `Navbar Mode: Floating Top (84px)`;
      }
    }
  }

  // Throttle/Debounce scroll event with requestAnimationFrame for 60fps smoothness
  let isTicking = false;
  window.addEventListener('scroll', () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        handleScroll();
        isTicking = false;
      });
      isTicking = true;
    }
  });
  handleScroll(); // Initial check

  /* ==========================================================================
     2. MAGNETIC ANIMATED PILL INDICATOR
     ========================================================================== */
  function updateIndicator(targetElement) {
    if (!targetElement || !navIndicator) return;

    // Mobile check: don't position absolute pill inside drawer menu on small screens
    if (window.innerWidth <= 868) {
      navIndicator.classList.remove('active');
      return;
    }

    const targetRect = targetElement.getBoundingClientRect();
    const containerRect = navLinksContainer.getBoundingClientRect();

    const left = targetRect.left - containerRect.left;
    const top = targetRect.top - containerRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    navIndicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    navIndicator.style.width = `${width}px`;
    navIndicator.style.height = `${height}px`;
    navIndicator.classList.add('active');
  }

  // Position indicator initially
  setTimeout(() => {
    updateIndicator(activeLink);
  }, 100);

  // Recalculate indicator position on window resize
  window.addEventListener('resize', () => {
    updateIndicator(activeLink);
  });

  // Link Hover & Leave Listeners for Indicator
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', (e) => {
      updateIndicator(e.currentTarget);
    });

    link.addEventListener('click', (e) => {
      navLinks.forEach(l => l.classList.remove('active'));
      e.currentTarget.classList.add('active');
      activeLink = e.currentTarget;
      updateIndicator(activeLink);

      // Close mobile drawer on selection
      if (navWrapper.classList.contains('is-open')) {
        toggleMobileMenu(false);
      }
    });
  });

  navLinksContainer.addEventListener('mouseleave', () => {
    updateIndicator(activeLink);
  });

  /* ==========================================================================
     3. SCROLLSPY (INTERSECTION OBSERVER)
     ========================================================================== */
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        const correspondingLink = document.querySelector(`.nav-link[data-section="${id}"]`);

        if (correspondingLink && correspondingLink !== activeLink) {
          navLinks.forEach(l => l.classList.remove('active'));
          correspondingLink.classList.add('active');
          activeLink = correspondingLink;
          updateIndicator(activeLink);
        }
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    observer.observe(section);
  });

  /* ==========================================================================
     4. THEME COLOR PALETTE SWITCHER
     ========================================================================== */
  function setTheme(themeId) {
    document.documentElement.setAttribute('data-theme', themeId);

    // Update dots
    themeDots.forEach(dot => {
      dot.classList.toggle('active', dot.dataset.themeId === themeId);
    });

    // Update theme cards
    themeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeSelect === themeId);
    });

    // Refresh indicator position to ensure clean bounding boxes
    updateIndicator(activeLink);
  }

  themeDots.forEach(dot => {
    dot.addEventListener('click', () => {
      setTheme(dot.dataset.themeId);
    });
  });

  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.themeSelect);
    });
  });

  /* ==========================================================================
     5. MOBILE HAMBURGER MENU DRAWER
     ========================================================================== */
  function toggleMobileMenu(isOpen) {
    const open = typeof isOpen === 'boolean' ? isOpen : !navWrapper.classList.contains('is-open');
    hamburger.classList.toggle('is-active', open);
    navWrapper.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMobileMenu());
});
