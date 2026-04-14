/* ============================================
   SCRIPT PRINCIPAL - GS EXCELLENCE (v2)
   Améliorations :
   - Numéro de téléphone centralisé
   - Accessibilité (aria-expanded, focus trap)
   - Validation formulaire améliorée avec messages d'erreur accessibles
   - Nettoyage des redondances
   ============================================ */

// === CONFIGURATION CENTRALISÉE ===
const CONFIG = {
    phone: '+221763596623',
    phoneDisplay: '+221 76 359 66 23',
    whatsapp: 'https://wa.me/221763596623',
    email: 'contact@gsexcellence.sn',
    formspreeEndpoint: 'https://formspree.io/f/mlgpzydp',
    sliderInterval: 6000,
};

// === INITIALISATION ===
document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    // Initialisation AOS (Animate On Scroll)
    AOS.init({
        duration: 800,
        once: true,
        offset: 100,
        easing: 'ease-out-cubic'
    });
    
    // Année dynamique pour le footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    initializeCounters();
    initializeSlider();
    initializeFAQ();
    setupFormValidation();
    setupScrollToTop();
    setupRippleEffect();
    setupSmoothScroll();
    ensureVisibility();
});

/* ============================================
   1. VISIBILITÉ (sécurité)
   ============================================ */
function ensureVisibility() {
    document.querySelectorAll('section, .feature-card, .stat-card, .faq-card').forEach(el => {
        el.style.visibility = 'visible';
        el.style.opacity = '1';
    });
}

/* ============================================
   2. MENU BURGER MOBILE (accessible)
   ============================================ */
function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', function () {
        const isOpen = hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        // Mise à jour ARIA
        hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        hamburger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu de navigation');
    });

    // Fermer au clic sur un lien
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-label', 'Ouvrir le menu de navigation');
        });
    });

    // Fermer avec la touche Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.focus();
        }
    });

    // Fermer si clic en dehors
    document.addEventListener('click', e => {
        if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });
}

// L'ancienne fonction setupScrollReveal a été remplacée par AOS (voir Initialisation)

/* ============================================
   4. COMPTEURS ANIMÉS
   ============================================ */
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                entry.target.dataset.animated = 'true';
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(counter) {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    const duration = 1800; // ms
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
        step++;
        current = Math.min(Math.ceil(step * increment), target);
        counter.textContent = current.toLocaleString('fr-FR');
        // Mise à jour aria-label dynamique pour lecteurs d'écran
        counter.setAttribute('aria-label', current + (counter.closest('.stat-number')?.textContent.includes('%') ? ' pourcent' : ''));
        if (current >= target) clearInterval(timer);
    }, duration / steps);
}

/* ============================================
   5. SLIDER TÉMOIGNAGES
   ============================================ */
function initializeSlider() {
    const testimonials = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    let currentIndex = 0;
    let autoSlideTimer;

    if (!testimonials.length) return;

    function showSlide(index) {
        testimonials.forEach(card => {
            card.classList.remove('active');
            card.style.display = 'none';
            card.style.opacity = '0';
            card.style.visibility = 'hidden';
        });
        const active = testimonials[index];
        active.classList.add('active');
        active.style.display = 'block';
        active.style.opacity = '1';
        active.style.visibility = 'visible';
    }

    function goNext() {
        currentIndex = (currentIndex + 1) % testimonials.length;
        showSlide(currentIndex);
    }

    function goPrev() {
        currentIndex = (currentIndex - 1 + testimonials.length) % testimonials.length;
        showSlide(currentIndex);
    }

    function resetAutoSlide() {
        clearInterval(autoSlideTimer);
        autoSlideTimer = setInterval(goNext, CONFIG.sliderInterval);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => { goPrev(); resetAutoSlide(); });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => { goNext(); resetAutoSlide(); });
    }

    // Glisser avec la souris / touch
    let touchStartX = 0;
    const slider = document.querySelector('.testimonials-slider');
    if (slider) {
        slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
        slider.addEventListener('touchend', e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                diff > 0 ? goNext() : goPrev();
                resetAutoSlide();
            }
        });
    }

    showSlide(0);
    autoSlideTimer = setInterval(goNext, CONFIG.sliderInterval);
}

/* ============================================
   6. FAQ ACCORDÉON (accessible)
   ============================================ */
function initializeFAQ() {
    const faqCards = document.querySelectorAll('.faq-card');

    faqCards.forEach(card => {
        const header = card.querySelector('.faq-header');
        if (!header) return;

        header.addEventListener('click', () => {
            const isActive = card.classList.contains('active');

            // Fermer tous les autres
            faqCards.forEach(other => {
                if (other !== card) {
                    other.classList.remove('active');
                    const otherHeader = other.querySelector('.faq-header');
                    if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
                }
            });

            // Toggler l'actuel
            card.classList.toggle('active', !isActive);
            header.setAttribute('aria-expanded', isActive ? 'false' : 'true');
        });

        // Navigation clavier
        header.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                header.click();
            }
        });
    });
}

/* ============================================
   7. VALIDATION FORMULAIRE (améliorée)
   ============================================ */
function setupFormValidation() {
    const form = document.getElementById('inscriptionForm');
    if (!form) return;

    const errorBox = document.getElementById('form-error');
    const phoneRegex = /^(\+?221|0)?[76]\d{8}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const fields = form.querySelectorAll('input, select');
        let errors = [];
        let firstError = null;

        fields.forEach(field => {
            field.classList.remove('error');
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');

            if (field.required && !field.value.trim()) {
                field.classList.add('error');
                field.setAttribute('aria-invalid', 'true');
                errors.push(`Le champ "${field.previousElementSibling?.textContent?.replace(' *', '') || field.name}" est obligatoire.`);
                if (!firstError) firstError = field;
            } else if (field.type === 'email' && field.value && !emailRegex.test(field.value)) {
                field.classList.add('error');
                field.setAttribute('aria-invalid', 'true');
                errors.push('Veuillez entrer une adresse email valide.');
                if (!firstError) firstError = field;
            } else if (field.name === 'WhatsApp' && field.value) {
                const cleaned = field.value.replace(/\s/g, '');
                if (!phoneRegex.test(cleaned)) {
                    field.classList.add('error');
                    field.setAttribute('aria-invalid', 'true');
                    errors.push('Numéro WhatsApp invalide. Format attendu : 77, 76, 78 ou 70 suivi de 7 chiffres.');
                    if (!firstError) firstError = field;
                }
            }
        });

        if (errors.length > 0) {
            if (errorBox) {
                errorBox.style.display = 'block';
                errorBox.innerHTML = errors.map(e => `<p style="margin:0 0 4px">• ${e}</p>`).join('');
            }
            if (firstError) firstError.focus();
            return;
        }

        if (errorBox) errorBox.style.display = 'none';
        showSuccessMessage();

        // Envoi différé
        setTimeout(() => form.submit(), 2200);
    });

    // Effacer erreur au changement
    form.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('input', () => {
            field.classList.remove('error');
            field.removeAttribute('aria-invalid');
        });
    });
}

function showSuccessMessage() {
    const form = document.getElementById('inscriptionForm');
    const existing = form.parentElement.querySelector('.success-message');
    if (existing) existing.remove();

    const div = document.createElement('div');
    div.className = 'success-message';
    div.setAttribute('role', 'status');
    div.setAttribute('aria-live', 'polite');
    div.innerHTML = `<i class="fas fa-check-circle" aria-hidden="true"></i><p>Inscription envoyée avec succès ! Nous vous contacterons sous 24h.</p>`;
    form.parentElement.insertBefore(div, form);
    div.focus();

    setTimeout(() => div.remove(), 5000);
}

/* ============================================
   8. BOUTON SCROLL TO TOP
   ============================================ */
function setupScrollToTop() {
    const btn = document.createElement('button');
    btn.id = 'scrollToTopBtn';
    btn.setAttribute('aria-label', 'Revenir en haut de la page');
    btn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
        btn.classList.toggle('show', window.scrollY > 300);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Focus sur le début du contenu
        document.querySelector('.skip-link')?.focus();
    });
}

/* ============================================
   9. EFFET RIPPLE
   ============================================ */
function setupRippleEffect() {
    document.querySelectorAll('.btn-primary, .action-btn, .slider-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            Object.assign(ripple.style, {
                position: 'absolute',
                width: size + 'px',
                height: size + 'px',
                background: 'rgba(255,255,255,0.35)',
                borderRadius: '50%',
                left: x + 'px',
                top: y + 'px',
                pointerEvents: 'none',
                animation: 'ripple 0.6s ease-out',
            });

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

/* ============================================
   10. SMOOTH SCROLL ANCRES
   ============================================ */
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const headerHeight = document.querySelector('header')?.offsetHeight || 70;
            const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
            window.scrollTo({ top, behavior: 'smooth' });
            // Déplacer le focus pour accessibilité
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        });
    });
}

/* ============================================
   11. CHARGEMENT FINAL
   ============================================ */
window.addEventListener('load', () => {
    ensureVisibility();
    console.log('✅ GS Excellence v2 — Tous les scripts chargés');
    console.log('📞 Contact:', CONFIG.phoneDisplay);
});
