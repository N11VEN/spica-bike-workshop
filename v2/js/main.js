// Логика v2.0: анимации появления, фильтрация услуг, FAQ, мобильное меню и кнопка «Наверх»

document.addEventListener('DOMContentLoaded', function () {
  initHeaderAndScrollTop();
  initMobileMenu();
  initScrollReveal();
  initServiceFilter();
  initFaqAccordion();
  initBookingForm();
});

// Подсветка шапки и отображение кнопки «Наверх» при прокрутке
function initHeaderAndScrollTop() {
  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  window.addEventListener('scroll', function () {
    const isScrolled = window.scrollY > 40;
    if (header) {
      header.classList.toggle('is-scrolled', isScrolled);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', window.scrollY > 300);
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// Мобильное бургер-меню
function initMobileMenu() {
  const burgerBtn = document.getElementById('burger-btn');
  const nav = document.getElementById('main-nav');

  if (!burgerBtn || !nav) {
    return;
  }

  burgerBtn.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('is-open');
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Закрываем меню при переходе по пункту навигации
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('is-open');
      burgerBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Плавное появление блоков при попадании в область видимости
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('reveal--visible');
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach(function (el) {
    observer.observe(el);
  });
}

// Фильтрация таблицы услуг по категориям
function initServiceFilter() {
  const filterBar = document.getElementById('filter-bar');
  const rows = document.querySelectorAll('#services-table tbody tr');

  if (!filterBar || rows.length === 0) {
    return;
  }

  filterBar.addEventListener('click', function (event) {
    const btn = event.target.closest('.filter-btn');
    if (!btn) {
      return;
    }

    const selectedCategory = btn.dataset.category;

    filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.remove('is-active');
    });
    btn.classList.add('is-active');

    rows.forEach(function (row) {
      const matches = selectedCategory === 'all' || row.dataset.category === selectedCategory;
      row.classList.toggle('is-hidden', !matches);
    });
  });
}

// Аккордеон для блока частых вопросов
function initFaqAccordion() {
  const faqList = document.getElementById('faq-list');
  if (!faqList) {
    return;
  }

  faqList.addEventListener('click', function (event) {
    const questionBtn = event.target.closest('.faq-question');
    if (!questionBtn) {
      return;
    }

    const item = questionBtn.closest('.faq-item');
    const isOpen = item.classList.toggle('is-open');
    questionBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

// Валидация и отправка формы записи
function initBookingForm() {
  const form = document.getElementById('booking-form');
  const messageBox = document.getElementById('form-message');

  if (!form || !messageBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const name = document.getElementById('client-name').value.trim();
    const phone = document.getElementById('client-phone').value.trim();
    const service = document.getElementById('client-service').value;

    messageBox.className = 'form-message';

    if (!name || !phone || !service) {
      messageBox.textContent = 'Пожалуйста, заполните имя, телефон и выберите услугу.';
      messageBox.classList.add('form-message--error');
      return;
    }

    messageBox.textContent =
      'Спасибо, ' + name + '! Ваша заявка на услугу «' + service + '» принята.';
    messageBox.classList.add('form-message--success');
    form.reset();
  });
}
