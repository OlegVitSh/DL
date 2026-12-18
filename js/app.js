(function () {
  'use strict';

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var navToggle = qs('[data-nav-toggle]');
  var navPanel = qs('[data-nav-panel]');
  var navOpen = false;
  var activeModal = null;
  var lastTrigger = null;

  function setScrollLock(locked) {
    document.body.classList.toggle('modal-open', locked);
  }

  function closeNav() {
    if (!navToggle || !navPanel || !navOpen) return;
    navOpen = false;
    navPanel.hidden = true;
    navToggle.setAttribute('aria-expanded', 'false');
    if (!activeModal) setScrollLock(false);
  }

  function openNav() {
    if (!navToggle || !navPanel) return;
    navOpen = true;
    navPanel.hidden = false;
    navToggle.setAttribute('aria-expanded', 'true');
    setScrollLock(true);
  }

  if (navToggle && navPanel) {
    navPanel.hidden = true;
    navToggle.addEventListener('click', function () {
      if (navOpen) closeNav(); else openNav();
    });
    navPanel.addEventListener('click', function (e) {
      if (e.target.closest('a[href]')) closeNav();
    });
  }

  var currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  qsa('.nav-link[href]').forEach(function (link) {
    var target = (link.getAttribute('href') || '').split('/').pop().toLowerCase();
    if (target && target === currentFile) link.setAttribute('aria-current', 'page');
  });

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    activeModal.setAttribute('aria-hidden', 'true');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    activeModal = null;
    lastTrigger = null;
    if (!navOpen) setScrollLock(false);
  }

  function openModal(id, trigger) {
    var modal = document.getElementById(id);
    if (!modal) return;
    closeNav();
    activeModal = modal;
    lastTrigger = trigger || null;

    var form = qs('[data-lead-form]', modal);
    if (form) {
      var prevSuccess = qs('[data-form-success]', form.parentNode);
      if (prevSuccess) prevSuccess.remove();
      form.hidden = false;
      form.reset();
      if (trigger && trigger.getAttribute('data-intent') && form.elements.intent) {
        form.elements.intent.value = trigger.getAttribute('data-intent');
      }
    }

    var titleEl = qs('.modal__title', modal);
    if (titleEl && trigger && trigger.getAttribute('data-title')) {
      titleEl.textContent = trigger.getAttribute('data-title');
    }

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    setScrollLock(true);
    var firstInput = qs('input:not([type="hidden"]), select', modal);
    if (firstInput) firstInput.focus();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-modal-open]');
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute('data-modal-open'), opener);
      return;
    }
    if (activeModal && e.target.closest('[data-modal-close]')) {
      e.preventDefault();
      closeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (activeModal) closeModal();
    else if (navOpen) closeNav();
  });

  qsa('[data-lead-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name && form.elements.name.value || '').trim();
      var phone = (form.elements.phone && form.elements.phone.value || '').trim();
      var model = (form.elements.model && form.elements.model.value || '').trim();
      var digits = phone.replace(/\D/g, '');

      qsa('.field__error', form).forEach(function (el) { el.remove(); });
      qsa('.is-invalid', form).forEach(function (el) { el.classList.remove('is-invalid'); });

      var hasError = false;
      function markError(field, msg) {
        if (!field) return;
        hasError = true;
        field.classList.add('is-invalid');
        var p = document.createElement('p');
        p.className = 'field__error';
        p.textContent = msg;
        field.parentNode.appendChild(p);
      }

      if (name.length < 2) markError(form.elements.name, 'Укажите имя');
      if (digits.length < 10) markError(form.elements.phone, 'Введите корректный телефон');
      if (!model) markError(form.elements.model, 'Выберите модель или отрасль');
      if (hasError) return;

      var box = document.createElement('div');
      box.className = 'form-success';
      box.setAttribute('data-form-success', '');
      box.innerHTML = '<h3 class="h3">Заявка принята</h3><p class="text-secondary" style="margin-top:8px;">Свяжемся с вами по номеру ' + phone + ' и подготовим КП.</p>';
      form.hidden = true;
      form.parentNode.appendChild(box);
    });
  });
})();
