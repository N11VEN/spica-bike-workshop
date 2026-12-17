// Логика главной страницы v3.0: динамический рендеринг из localStorage и сохранение заявок

document.addEventListener('DOMContentLoaded', function () {
  initHeaderAndScrollTop();
  initMobileMenu();
  initScrollReveal();
  initFaqAccordion();
  renderServicesSection();
  populateServiceSelect();
  initBookingForm();
});

let currentCategory = 'all';

function initHeaderAndScrollTop() {
  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  window.addEventListener('scroll', function () {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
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

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('is-open');
      burgerBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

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
    { threshold: 0.1 }
  );

  revealElements.forEach(function (el) {
    observer.observe(el);
  });
}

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

// Рендеринг фильтров и карточек услуг из localStorage
function renderServicesSection() {
  const services = window.SpicaStorage.getServices();
  renderCategoryFilters(services);
  renderServiceCards(services);
}

function renderCategoryFilters(services) {
  const filterBar = document.getElementById('filter-bar');
  if (!filterBar) {
    return;
  }

  const categories = ['all'];
  services.forEach(function (srv) {
    if (categories.indexOf(srv.category) === -1) {
      categories.push(srv.category);
    }
  });

  filterBar.innerHTML = '';

  categories.forEach(function (cat) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-btn' + (cat === currentCategory ? ' is-active' : '');
    btn.textContent = cat === 'all' ? 'Все' : cat;
    btn.addEventListener('click', function () {
      currentCategory = cat;
      renderCategoryFilters(services);
      renderServiceCards(services);
    });
    filterBar.appendChild(btn);
  });
}

function renderServiceCards(services) {
  const grid = document.getElementById('services-grid');
  if (!grid) {
    return;
  }

  const filtered =
    currentCategory === 'all'
      ? services
      : services.filter(function (srv) {
          return srv.category === currentCategory;
        });

  grid.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted-text';
    empty.textContent = 'В этой категории пока нет услуг.';
    grid.appendChild(empty);
    return;
  }

  filtered.forEach(function (srv) {
    const card = document.createElement('article');
    card.className = 'service-card';

    const top = document.createElement('div');
    top.className = 'service-card-top';

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = srv.category;

    const duration = document.createElement('span');
    duration.className = 'service-duration';
    duration.textContent = srv.duration;

    top.appendChild(tag);
    top.appendChild(duration);

    const title = document.createElement('h3');
    title.textContent = srv.name;

    const desc = document.createElement('p');
    desc.className = 'service-desc';
    desc.textContent = srv.description || 'Профессиональное обслуживание в мастерской.';

    const bottom = document.createElement('div');
    bottom.className = 'service-card-bottom';

    const price = document.createElement('span');
    price.className = 'service-price';
    price.textContent = window.SpicaStorage.formatPrice(srv.price);

    const bookBtn = document.createElement('button');
    bookBtn.type = 'button';
    bookBtn.className = 'btn btn-outline btn-sm';
    bookBtn.textContent = 'Записаться';
    bookBtn.addEventListener('click', function () {
      selectServiceAndScroll(srv.name);
    });

    bottom.appendChild(price);
    bottom.appendChild(bookBtn);

    card.appendChild(top);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(bottom);

    grid.appendChild(card);
  });
}

// Подставляем выбранную услугу в форму и плавно прокручиваем к ней
function selectServiceAndScroll(serviceName) {
  const select = document.getElementById('client-service');
  const bookingSection = document.getElementById('booking');

  if (select) {
    select.value = serviceName;
  }
  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// Заполнение выпадающего списка услуг в форме записи
function populateServiceSelect() {
  const select = document.getElementById('client-service');
  if (!select) {
    return;
  }

  const services = window.SpicaStorage.getServices();
  select.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Выберите услугу';
  select.appendChild(placeholder);

  services.forEach(function (srv) {
    const option = document.createElement('option');
    option.value = srv.name;
    option.textContent = srv.name + ' — ' + window.SpicaStorage.formatPrice(srv.price);
    select.appendChild(option);
  });
}

// Отправка формы и сохранение заявки в localStorage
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
    const comment = document.getElementById('client-comment').value.trim();

    messageBox.className = 'form-message';

    if (!name || !phone || !service) {
      messageBox.textContent = 'Пожалуйста, заполните имя, телефон и выберите услугу.';
      messageBox.classList.add('form-message--error');
      return;
    }

    window.SpicaStorage.addBooking({
      name: name,
      phone: phone,
      service: service,
      comment: comment
    });

    messageBox.textContent =
      'Спасибо, ' + name + '! Заявка на «' + service + '» сохранена и уже видна в админ-панели.';
    messageBox.classList.add('form-message--success');
    form.reset();
  });
}
