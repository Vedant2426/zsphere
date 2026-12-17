/**
 * ZSPHERE - Main JS
 * Handles navigation, header scroll, notify form, and contact form.
 * EmailJS integration: set the values in EMAILJS_CONFIG to enable sending.
 */

(function () {
  'use strict';

  // --------------------------------------------------
  // EmailJS configuration (fill these in to enable)
  // --------------------------------------------------
  const EMAILJS_CONFIG = {
    publicKey: 'YOUR_PUBLIC_KEY',      // e.g. 'AbCdEfGhIjKlMnOp'
    serviceId: 'YOUR_SERVICE_ID',      // e.g. 'service_xxxxxxx'
    templateId: 'YOUR_TEMPLATE_ID'     // e.g. 'template_xxxxxxx'
  };

  function isEmailJsConfigured() {
    return (
      typeof emailjs !== 'undefined' &&
      EMAILJS_CONFIG.publicKey &&
      !EMAILJS_CONFIG.publicKey.startsWith('YOUR_') &&
      EMAILJS_CONFIG.serviceId &&
      !EMAILJS_CONFIG.serviceId.startsWith('YOUR_') &&
      EMAILJS_CONFIG.templateId &&
      !EMAILJS_CONFIG.templateId.startsWith('YOUR_')
    );
  }


  // --------------------------------------------------
  // Page transition between pages
  // --------------------------------------------------
  const pageTransition = document.getElementById('page-transition');
  if (pageTransition) {
    const finishTransition = function () {
      pageTransition.classList.remove('is-active');
      pageTransition.classList.add('is-done');
      window.setTimeout(function () {
        pageTransition.classList.remove('is-done');
      }, 400);
    };

    document.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href') || '';
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http') || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (href.endsWith('.html') && !reduceMotion) {
          e.preventDefault();
          pageTransition.classList.add('is-active');
          window.setTimeout(function () {
            window.location.href = href;
          }, 320);
        }
      });
    });

    window.addEventListener('load', finishTransition);
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) finishTransition();
    });
  }

  // --------------------------------------------------
  // Header scroll state
  // --------------------------------------------------
  const header = document.querySelector('.site-header');
  function handleScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // --------------------------------------------------
  // Mobile navigation
  // --------------------------------------------------
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  function closeMenu() {
    if (!toggle || !navLinks) return;
    toggle.classList.remove('open');
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  function openMenu() {
    if (!toggle || !navLinks) return;
    toggle.classList.add('open');
    navLinks.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    // Close menu when a nav link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });
  }

  // --------------------------------------------------
  // Notify (coming soon) form - local placeholder
  // --------------------------------------------------
  const notifyForm = document.getElementById('notify-form');
  if (notifyForm) {
    notifyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = notifyForm.querySelector('input[type="email"]');
      const feedback = notifyForm.parentElement.querySelector('.form-feedback');
      const email = input ? input.value.trim() : '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (feedback) {
          feedback.textContent = 'Please enter a valid email address.';
          feedback.className = 'form-feedback error';
        }
        return;
      }

      // Store locally as a simple placeholder (no backend)
      try {
        const key = 'zsphere_notify';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        if (!existing.includes(email.toLowerCase())) {
          existing.push(email.toLowerCase());
          localStorage.setItem(key, JSON.stringify(existing));
        }
      } catch (err) {
        // localStorage may be unavailable; ignore
      }

      if (feedback) {
        feedback.textContent = 'Thank you. We will notify you when this vertical launches.';
        feedback.className = 'form-feedback';
      }
      notifyForm.reset();
    });
  }

  // --------------------------------------------------
  // Contact form (EmailJS-ready)
  // --------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  function showStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = 'form-status show ' + (type || '');
  }

  function clearStatus() {
    if (!formStatus) return;
    formStatus.textContent = '';
    formStatus.className = 'form-status';
  }

  function setSubmitting(isSubmitting) {
    if (!contactForm) return;
    const btn = contactForm.querySelector('button[type="submit"]');
    if (!btn) return;
    btn.disabled = isSubmitting;
    btn.dataset.originalText = btn.dataset.originalText || btn.textContent.trim();
    btn.textContent = isSubmitting ? 'Sending...' : btn.dataset.originalText;
  }

  if (contactForm) {
    // Initialize EmailJS if configured
    if (isEmailJsConfigured()) {
      try {
        emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
      } catch (err) {
        // will fall back to mailto
        console.warn('EmailJS init failed:', err);
      }
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus();

      const name = (contactForm.querySelector('#name') || {}).value || '';
      const email = (contactForm.querySelector('#email') || {}).value || '';
      const phone = (contactForm.querySelector('#phone') || {}).value || '';
      const subject = (contactForm.querySelector('#subject') || {}).value || '';
      const message = (contactForm.querySelector('#message') || {}).value || '';

      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const trimmedMessage = message.trim();
      const trimmedSubject = subject.trim();

      if (!trimmedName || !trimmedEmail || !trimmedMessage) {
        showStatus('Please fill in your name, email, and message.', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        showStatus('Please enter a valid email address.', 'error');
        return;
      }

      const templateParams = {
        from_name: trimmedName,
        reply_to: trimmedEmail,
        phone: phone.trim(),
        subject: trimmedSubject || 'Website enquiry',
        message: trimmedMessage,
        to_email: 'sagarwaghmare@zsphere.in'
      };

      // If EmailJS is configured, use it
      if (isEmailJsConfigured()) {
        setSubmitting(true);
        emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, templateParams)
          .then(function () {
            showStatus('Thank you. Your message has been sent successfully. We will get back to you soon.', 'success');
            contactForm.reset();
          })
          .catch(function (err) {
            console.error('EmailJS error:', err);
            showStatus('Something went wrong while sending your message. Please email us directly at sagarwaghmare@zsphere.in.', 'error');
          })
          .finally(function () {
            setSubmitting(false);
          });
        return;
      }

      // Fallback: open mail client with prefilled message
      const mailSubject = encodeURIComponent('[ZSphere Website] ' + (trimmedSubject || 'General enquiry'));
      const bodyLines = [
        'Name: ' + trimmedName,
        'Email: ' + trimmedEmail,
        'Phone: ' + (phone.trim() || 'Not provided'),
        '',
        'Message:',
        trimmedMessage
      ];
      const mailBody = encodeURIComponent(bodyLines.join('\n'));
      const mailto = 'mailto:sagarwaghmare@zsphere.in?subject=' + mailSubject + '&body=' + mailBody;

      showStatus('EmailJS is not configured yet. Opening your email app so you can send the message directly.', 'success');
      window.location.href = mailto;
    });
  }


  // --------------------------------------------------
  // FAQ accordion
  // --------------------------------------------------
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const item = trigger.closest('.accordion-item');
      if (!item) return;
      const content = item.querySelector('.accordion-content');
      const isActive = item.classList.contains('active');

      // Close all open items
      document.querySelectorAll('.accordion-item.active').forEach(function (openItem) {
        openItem.classList.remove('active');
        const openTrigger = openItem.querySelector('.accordion-trigger');
        if (openTrigger) openTrigger.setAttribute('aria-expanded', 'false');
        const openContent = openItem.querySelector('.accordion-content');
        if (openContent) openContent.style.maxHeight = '0px';
      });

      // Open clicked item if it was closed
      if (!isActive) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        if (content) content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });

  // Initialize first active accordion item
  const activeAccordion = document.querySelector('.accordion-item.active .accordion-content');
  if (activeAccordion) {
    activeAccordion.style.maxHeight = activeAccordion.scrollHeight + 'px';
  }

  // --------------------------------------------------
  // Footer year
  // --------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
