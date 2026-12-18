/* ==========================================================================
   Dynalasers.ru — js/app.js
   Vanilla JS, без зависимостей. Работает рядом с Alpine.js (атрибуты data-*).
   Разметка:
     Бургер:     <button data-nav-toggle aria-controls="nav-panel" aria-expanded="false">
                 <nav id="nav-panel" class="nav-panel" data-nav-panel hidden>
     Модалка:    <button data-modal-open="lead-modal" data-intent="kp|demo" data-model="М70">
                 <div id="lead-modal" class="modal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
                   <div class="modal__overlay" data-modal-close></div>
                   <div class="modal__dialog" tabindex="-1"> ... <button data-modal-close> ... <form data-lead-form> ...
     Форма:      поля name, phone, model (+ необязательное скрытое intent); novalidate ставится скриптом.
                 Адрес отправки: атрибут action или data-endpoint у формы.
   ========================================================================== */
(function () {
  'use strict';

  var FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  var desktopMq = window.matchMedia('(min-width: 1024px)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Утилиты
     ------------------------------------------------------------------------ */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function getFocusable(container) {
    return qsa(FOCUSABLE, container).filter(function (el) {
      return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
  }

  function trapTab(e, container) {
    if (e.key !== 'Tab') return;
    var items = getFocusable(container);
    if (!items.length) {
      e.preventDefault();
      container.focus();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === container)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  var scrollLocks = 0;
  function lockScroll() {
    scrollLocks += 1;
    document.body.classList.add('modal-open');
  }
  function unlockScroll() {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.classList.remove('modal-open');
  }

  /* ------------------------------------------------------------------------
     1. Бургер-меню (полноэкранная панель)
     ------------------------------------------------------------------------ */
  var nav = {
    toggle: qs('[data-nav-toggle]'),
    panel: qs('[data-nav-panel]'),
    isOpen: false
  };

  function openNav() {
    if (!nav.toggle || !nav.panel || nav.isOpen) return;
    nav.isOpen = true;
    nav.panel.hidden = false;
    nav.toggle.setAttribute('aria-expanded', 'true');
    lockScroll();
    var items = getFocusable(nav.panel);
    if (items.length) items[0].focus();
  }

  function closeNav(returnFocus) {
    if (!nav.toggle || !nav.panel || !nav.isOpen) return;
    nav.isOpen = false;
    nav.panel.hidden = true;
    nav.toggle.setAttribute('aria-expanded', 'false');
    unlockScroll();
    if (returnFocus !== false) nav.toggle.focus();
  }

  if (nav.toggle && nav.panel) {
    nav.panel.hidden = true;
    nav.toggle.setAttribute('aria-expanded', 'false');

    nav.toggle.addEventListener('click', function () {
      if (nav.isOpen) closeNav(); else openNav();
    });

    nav.panel.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (link) closeNav(false);
    });

    nav.panel.addEventListener('keydown', function (e) {
      trapTab(e, nav.panel);
    });

    var onDesktopChange = function (e) {
      if (e.matches) closeNav(false);
    };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktopChange);
    else if (desktopMq.addListener) desktopMq.addListener(onDesktopChange);
  }

  /* ------------------------------------------------------------------------
     2. Подсветка активного пункта навигации по текущему URL
     ------------------------------------------------------------------------ */
  function normalizePath(path) {
    return path
      .replace(/\/index\.html?$/i, '/')
      .replace(/\.html?$/i, '')
      .replace(/\/+$/, '') || '/';
  }

  function highlightActiveNav() {
    var current = normalizePath(location.pathname);
    var links = qsa('.nav-link[href]');
    var best = null;
    var bestLen = -1;

    links.forEach(function (link) {
      link.removeAttribute('aria-current');
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;

      var url;
      try { url = new URL(link.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin) return;

      var target = normalizePath(url.pathname);
      var isExact = target === current;
      var isSection = target !== '/' && current.indexOf(target + '/') === 0;

      if (isExact) {
        best = { exact: true, len: Infinity };
        link.__match = 'exact';
      } else if (isSection) {
        link.__match = 'section';
      } else {
        link.__match = null;
      }
    });

    var hasExact = links.some(function (l) { return l.__match === 'exact'; });

    links.forEach(function (link) {
      if (hasExact) {
        if (link.__match === 'exact') link.setAttribute('aria-current', 'page');
      } else if (link.__match === 'section') {
        var len = normalizePath(new URL(link.href, location.href).pathname).length;
        if (len > bestLen) { bestLen = len; best = link; }
      }
    });

    if (!hasExact && best && best.setAttribute) best.setAttribute('aria-current', 'page');
  }

  highlightActiveNav();

  /* ------------------------------------------------------------------------
     3. Модальное окно «Запросить КП / Тест-драйв»
     ------------------------------------------------------------------------ */
  var modalState = { el: null, trigger: null };

  function openModal(id, trigger) {
    var modal = document.getElementById(id);
    if (!modal || modalState.el === modal) return;
    if (modalState.el) closeModal(false);
    if (nav.isOpen) closeNav(false);

    modalState.el = modal;
    modalState.trigger = trigger || document.activeElement;

    resetLeadForm(modal);
    applyTriggerContext(modal, trigger);

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    lockScroll();

    if (trigger) trigger.setAttribute('aria-expanded', 'true');

    var dialog = qs('.modal__dialog', modal) || modal;
    if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');

    var firstField = qs('input:not([type="hidden"]), select, textarea', dialog);
    (firstField || dialog).focus();
  }

  function closeModal(returnFocus) {
    var modal = modalState.el;
    if (!modal) return;

    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    unlockScroll();

    var trigger = modalState.trigger;
    if (trigger && trigger.setAttribute) trigger.setAttribute('aria-expanded', 'false');

    modalState.el = null;
    modalState.trigger = null;

    if (returnFocus !== false && trigger && typeof trigger.focus === 'function') trigger.focus();
  }

  function applyTriggerContext(modal, trigger) {
    if (!trigger) return;
    var form = qs('[data-lead-form]', modal);
    if (!form) return;

    var intent = trigger.getAttribute('data-intent');
    var model = trigger.getAttribute('data-model');
    var title = trigger.getAttribute('data-title');

    if (intent) {
      form.setAttribute('data-intent', intent);
      var intentField = form.elements['intent'];
      if (intentField) intentField.value = intent;
    }

    if (model && form.elements['model']) {
      var field = form.elements['model'];
      if (field.tagName === 'SELECT') {
        var hasOption = Array.prototype.some.call(field.options, function (o) { return o.value === model; });
        if (hasOption) field.value = model;
      } else {
        field.value = model;
      }
    }

    var titleEl = qs('.modal__title', modal);
    if (titleEl && title) titleEl.textContent = title;
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-modal-open]');
    if (opener) {
      e.preventDefault();
      opener.setAttribute('aria-haspopup', 'dialog');
      openModal(opener.getAttribute('data-modal-open'), opener);
      return;
    }
    var closer = e.target.closest('[data-modal-close]');
    if (closer && modalState.el && modalState.el.contains(closer)) {
      e.preventDefault();
      closeModal();
    }
  });

  qsa('[data-modal]').forEach(function (modal) {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    modal.addEventListener('keydown', function (e) {
      trapTab(e, qs('.modal__dialog', modal) || modal);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (modalState.el) {
      e.preventDefault();
      closeModal();
    } else if (nav.isOpen) {
      e.preventDefault();
      closeNav();
    }
  });

  /* ------------------------------------------------------------------------
     4. Валидация формы лида (не более 3 полей: имя, телефон, модель/отрасль)
     ------------------------------------------------------------------------ */
  var validators = {
    name: function (v) {
      v = v.trim();
      if (!v) return 'Укажите имя';
      if (v.length < 2) return 'Имя слишком короткое';
      return '';
    },
    phone: function (v) {
      v = v.trim();
      if (!v) return 'Укажите телефон';
      if (/[^\d\s+\-()]/.test(v)) return 'Телефон может содержать только цифры, пробелы, + - ( )';
      var digits = v.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) return 'Введите номер полностью, например +7 900 123-45-67';
      return '';
    },
    model: function (v) {
      if (!v.trim()) return 'Выберите модель или отрасль';
      return '';
    }
  };

  function validateField(field) {
    var name = field.name;
    var value = field.value || '';
    var message = '';

    if (validators[name]) {
      message = validators[name](value);
    } else if (field.required && !value.trim()) {
      message = 'Заполните поле';
    }
    setFieldError(field, message);
    return message === '';
  }

  function errorContainer(field) {
    return field.closest('.field') || field.parentNode;
  }

  function setFieldError(field, message) {
    var wrap = errorContainer(field);
    var errId = (field.id || field.name || 'field') + '-error';
    var errEl = wrap.querySelector('.field__error[data-error-for="' + field.name + '"]');

    if (!message) {
      if (errEl) errEl.remove();
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      var describedBy = (field.getAttribute('aria-describedby') || '')
        .split(/\s+/).filter(function (id) { return id && id !== errId; }).join(' ');
      if (describedBy) field.setAttribute('aria-describedby', describedBy);
      else field.removeAttribute('aria-describedby');
      return;
    }

    if (!errEl) {
      errEl = document.createElement('p');
      errEl.className = 'field__error';
      errEl.id = errId;
      errEl.setAttribute('data-error-for', field.name);
      errEl.setAttribute('role', 'alert');

      var icon = document.createElement('i');
      icon.className = 'fa-solid fa-circle-exclamation';
      icon.setAttribute('aria-hidden', 'true');
      var text = document.createElement('span');
      errEl.appendChild(icon);
      errEl.appendChild(text);
      wrap.appendChild(errEl);
    }
    errEl.lastChild.textContent = message;

    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    var ids = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (ids.indexOf(errId) === -1) ids.push(errId);
    field.setAttribute('aria-describedby', ids.join(' '));
  }

  function formFields(form) {
    return Array.prototype.slice.call(form.elements).filter(function (el) {
      return el.name && el.type !== 'hidden' && el.type !== 'submit' && el.type !== 'button' && !el.disabled;
    });
  }

  function setFormError(form, message) {
    var box = qs('[data-form-error]', form);
    if (!message) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('p');
      box.className = 'field__error';
      box.setAttribute('data-form-error', '');
      box.setAttribute('role', 'alert');
      var icon = document.createElement('i');
      icon.className = 'fa-solid fa-circle-exclamation';
      icon.setAttribute('aria-hidden', 'true');
      box.appendChild(icon);
      box.appendChild(document.createElement('span'));
      var submit = qs('[type="submit"]', form);
      if (submit && submit.parentNode) submit.parentNode.insertBefore(box, submit);
      else form.appendChild(box);
    }
    box.lastChild.textContent = message;
  }

  function send(form) {
    var endpoint = form.getAttribute('action') || form.getAttribute('data-endpoint');
    if (!endpoint) {
      // Адрес отправки не задан (макет/демо): считаем отправку успешной.
      return new Promise(function (resolve) { setTimeout(resolve, reducedMotion ? 0 : 400); });
    }
    return fetch(endpoint, {
      method: (form.getAttribute('method') || 'POST').toUpperCase(),
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
    });
  }

  function successText(form, data) {
    var intent = form.getAttribute('data-intent') || (form.elements['intent'] && form.elements['intent'].value) || 'kp';
    var name = (data.name || '').trim();
    var phone = (data.phone || '').trim();
    var greet = name ? 'Спасибо, ' + name + '! ' : 'Спасибо! ';

    if (intent === 'demo') {
      return {
        title: 'Заявка на тест-драйв принята',
        text: greet + 'Менеджер позвонит по номеру ' + phone + ' в течение рабочего дня и согласует время демо-показа.'
      };
    }
    return {
      title: 'Заявка на КП принята',
      text: greet + 'Подготовим коммерческое предложение за 1 рабочий день и свяжемся по номеру ' + phone + '.'
    };
  }

  function showSuccess(form, data) {
    var msg = successText(form, data);

    var box = document.createElement('div');
    box.className = 'form-success';
    box.setAttribute('data-form-success', '');
    box.setAttribute('role', 'status');
    box.setAttribute('tabindex', '-1');

    var icon = document.createElement('i');
    icon.className = 'fa-solid fa-circle-check';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.color = 'var(--accent-glow)';
    icon.style.fontSize = '24px';

    var title = document.createElement('h3');
    title.className = 'h3';
    title.textContent = msg.title;
    title.style.marginTop = 'var(--space-3)';

    var text = document.createElement('p');
    text.className = 'text-secondary';
    text.textContent = msg.text;
    text.style.marginTop = 'var(--space-2)';

    box.appendChild(icon);
    box.appendChild(title);
    box.appendChild(text);

    var modal = form.closest('[data-modal]');
    if (modal) {
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-secondary';
      closeBtn.setAttribute('data-modal-close', '');
      closeBtn.textContent = 'Закрыть окно';
      closeBtn.style.marginTop = 'var(--space-5)';
      box.appendChild(closeBtn);
    }

    form.hidden = true;
    form.parentNode.insertBefore(box, form.nextSibling);
    box.focus();
  }

  function resetLeadForm(container) {
    qsa('[data-lead-form]', container).forEach(function (form) {
      var success = qs('[data-form-success]', form.parentNode);
      if (success) success.remove();
      form.hidden = false;
      form.reset();
      setFormError(form, '');
      formFields(form).forEach(function (f) { setFieldError(f, ''); });
      var submit = qs('[type="submit"]', form);
      if (submit) {
        submit.disabled = false;
        if (submit.getAttribute('data-label')) submit.textContent = submit.getAttribute('data-label');
      }
    });
  }

  function initLeadForm(form) {
    form.setAttribute('novalidate', '');

    form.addEventListener('blur', function (e) {
      var t = e.target;
      if (t && t.name && formFields(form).indexOf(t) !== -1) validateField(t);
    }, true);

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('is-invalid')) validateField(t);
      setFormError(form, '');
    });

    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.tagName === 'SELECT') validateField(t);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setFormError(form, '');

      var fields = formFields(form);
      var firstInvalid = null;
      fields.forEach(function (f) {
        if (!validateField(f) && !firstInvalid) firstInvalid = f;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var submit = qs('[type="submit"]', form);
      if (submit) {
        if (!submit.getAttribute('data-label')) submit.setAttribute('data-label', submit.textContent);
        submit.disabled = true;
        submit.textContent = 'Отправляем…';
      }

      var data = {};
      fields.forEach(function (f) { data[f.name] = f.value; });

      send(form).then(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = submit.getAttribute('data-label') || submit.textContent;
        }
        showSuccess(form, data);
      }).catch(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = submit.getAttribute('data-label') || submit.textContent;
        }
        setFormError(form, 'Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.');
      });
    });
  }

  qsa('[data-lead-form]').forEach(initLeadForm);

  /* ------------------------------------------------------------------------
     5. Появление блоков при входе во viewport (один раз)
     ------------------------------------------------------------------------ */
  var revealEls = qsa('.reveal');
  if (revealEls.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }
})();
