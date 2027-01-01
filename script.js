(() => {
    'use strict';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    /** Runs `callback(element, indexInBatch)` once, when each element scrolls into view. */
    const onFirstView = (elements, options, callback) => {
        const observer = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
                observer.unobserve(entry.target);
                callback(entry.target, index);
            });
        }, options);
        elements.forEach((el) => observer.observe(el));
    };

    const initNavigation = () => {
        const header = document.getElementById('header');
        const toggle = document.getElementById('menuToggle');
        const menu = document.getElementById('navMenu');

        const setMenuOpen = (open) => {
            toggle.classList.toggle('active', open);
            menu.classList.toggle('active', open);
            toggle.setAttribute('aria-expanded', String(open));
            document.body.style.overflow = open ? 'hidden' : '';
        };

        toggle.addEventListener('click', () => setMenuOpen(!menu.classList.contains('active')));
        menu.addEventListener('click', (e) => {
            if (e.target.closest('a')) setMenuOpen(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('active')) {
                setMenuOpen(false);
                toggle.focus();
            }
        });

        const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 100);
        window.addEventListener('scroll', updateHeader, { passive: true });
        updateHeader();
    };

    const initActiveNav = () => {
        const links = document.querySelectorAll('.nav-menu a');
        const observer = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
                links.forEach((link) => link.classList.toggle('active', link.hash === `#${target.id}`));
            });
        }, { rootMargin: '-50% 0px -50% 0px' });
        document.querySelectorAll('section[id]').forEach((section) => observer.observe(section));
    };

    const initReveal = () => {
        const elements = document.querySelectorAll(
            '.section-header, .competency, .exp-card, .project-card, .skill-group, .edu-card, .contact-card'
        );
        elements.forEach((el) => el.classList.add('reveal'));
        onFirstView(elements, { threshold: 0.1, rootMargin: '-50px' }, (el, index) => {
            el.style.animationDelay = `${index * 50}ms`;
            el.classList.add('is-visible');
        });
    };

    const initStatCounters = () => {
        const duration = 2000;
        onFirstView(document.querySelectorAll('[data-count]'), { threshold: 0.5 }, (el) => {
            const target = Number(el.dataset.count);
            const start = performance.now();
            const update = (now) => {
                const progress = Math.min(Math.max(now - start, 0) / duration, 1);
                const eased = 1 - (1 - progress) ** 4;
                el.textContent = Math.round(target * eased) + el.dataset.suffix;
                if (progress < 1) requestAnimationFrame(update);
            };
            requestAnimationFrame(update);
        });
    };

    const initParallax = () => {
        const grid = document.querySelector('.hero-grid');
        window.addEventListener('scroll', () => {
            grid.style.transform = `translateY(${window.scrollY * 0.3}px)`;
        }, { passive: true });
    };

    const initCursor = () => {
        const ring = document.getElementById('cursor');
        const dot = document.getElementById('cursorDot');
        const pos = { x: -100, y: -100 }; // off-screen until the mouse moves
        const target = { x: -100, y: -100 };

        document.addEventListener('mousemove', (e) => {
            target.x = e.clientX;
            target.y = e.clientY;
            const interactive = e.target.closest('a, button, .exp-card, .project-card, .skill-group');
            ring.style.transform = `translate(-50%, -50%) scale(${interactive ? 1.5 : 1})`;
        });

        const animate = () => {
            pos.x += (target.x - pos.x) * 0.15;
            pos.y += (target.y - pos.y) * 0.15;
            ring.style.left = `${pos.x}px`;
            ring.style.top = `${pos.y}px`;
            dot.style.left = `${target.x}px`;
            dot.style.top = `${target.y}px`;
            requestAnimationFrame(animate);
        };
        animate();
    };

    const initMagneticCta = () => {
        const cta = document.querySelector('.nav-cta');
        cta.addEventListener('mousemove', (e) => {
            const rect = cta.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            cta.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });
        cta.addEventListener('mouseleave', () => { cta.style.transform = ''; });
    };

    initNavigation();
    initActiveNav();
    if (!reducedMotion) {
        initReveal();
        initStatCounters();
        initParallax();
        if (canHover) {
            initCursor();
            initMagneticCta();
        }
    }

    // The PDF uses its own font: load it now, because printing does not wait for fonts
    [500, 600, 700, 800].forEach((weight) => document.fonts.load(`${weight} 1em Urbanist`));

    document.getElementById('footerYear').textContent = new Date().getFullYear();
})();
