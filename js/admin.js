// Логика админ-панели v3.0: управление заявками и прайс-листом услуг через localStorage

document.addEventListener('DOMContentLoaded', function () {
  initTabs();
  initBookingFilter();
  initServiceForm();
  initResetButton();
  renderAll();
});

let currentStatusFilter = 'all';

function renderAll() {
  renderStats();
  renderBookingsTable();
  renderServicesTable();
}

// Переключение вкладок «Заявки клиентов» / «Услуги и цены»
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = 'tab-' + btn.dataset.tab;

      tabButtons.forEach(function (b) {
        b.classList.remove('is-active');
      });
      tabPanels.forEach(function (p) {
        p.classList.remove('is-active');
      });

      btn.classList.add('is-active');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add('is-active');
      }
    });
  });
}

// Обновление счётчиков статистики вверху страницы
function renderStats() {
  const bookings = window.SpicaStorage.getBookings();
  const services = window.SpicaStorage.getServices();

  const newCount = bookings.filter(function (b) {
    return b.status === 'Новая';
  }).length;

  const progressCount = bookings.filter(function (b) {
    return b.status === 'В работе';
  }).length;

  document.getElementById('stat-total-bookings').textContent = String(bookings.length);
  document.getElementById('stat-new-bookings').textContent = String(newCount);
  document.getElementById('stat-progress-bookings').textContent = String(progressCount);
  document.getElementById('stat-total-services').textContent = String(services.length);
}

// Фильтр заявок по статусу
function initBookingFilter() {
  const filterBar = document.getElementById('booking-status-filter');
  if (!filterBar) {
    return;
  }

  filterBar.addEventListener('click', function (event) {
    const btn = event.target.closest('.filter-btn');
    if (!btn) {
      return;
    }

    currentStatusFilter = btn.dataset.status;

    filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.remove('is-active');
    });
    btn.classList.add('is-active');

    renderBookingsTable();
  });
}

// Отрисовка таблицы заявок
function renderBookingsTable() {
  const tbody = document.getElementById('bookings-table-body');
  const emptyState = document.getElementById('bookings-empty');
  const bookings = window.SpicaStorage.getBookings();

  const filtered =
    currentStatusFilter === 'all'
      ? bookings
      : bookings.filter(function (b) {
          return b.status === currentStatusFilter;
        });

  tbody.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('is-hidden');
    return;
  }

  emptyState.classList.add('is-hidden');

  filtered.forEach(function (booking) {
    const tr = document.createElement('tr');

    const tdDate = document.createElement('td');
    tdDate.className = 'muted-text';
    tdDate.textContent = booking.createdAt;

    const tdClient = document.createElement('td');
    const nameEl = document.createElement('strong');
    nameEl.textContent = booking.name;
    const phoneEl = document.createElement('div');
    phoneEl.className = 'muted-text';
    phoneEl.textContent = booking.phone;
    tdClient.appendChild(nameEl);
    tdClient.appendChild(phoneEl);

    const tdService = document.createElement('td');
    const serviceEl = document.createElement('div');
    serviceEl.textContent = booking.service;
    tdService.appendChild(serviceEl);
    if (booking.comment) {
      const commentEl = document.createElement('div');
      commentEl.className = 'muted-text';
      commentEl.textContent = booking.comment;
      tdService.appendChild(commentEl);
    }

    const tdStatus = document.createElement('td');
    const statusSelect = document.createElement('select');
    statusSelect.className = 'status-select';
    ['Новая', 'В работе', 'Готово'].forEach(function (statusOption) {
      const opt = document.createElement('option');
      opt.value = statusOption;
      opt.textContent = statusOption;
      if (booking.status === statusOption) {
        opt.selected = true;
      }
      statusSelect.appendChild(opt);
    });
    statusSelect.addEventListener('change', function () {
      window.SpicaStorage.updateBookingStatus(booking.id, statusSelect.value);
      renderAll();
    });
    tdStatus.appendChild(statusSelect);

    const tdAction = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger btn-sm';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', function () {
      window.SpicaStorage.deleteBooking(booking.id);
      renderAll();
    });
    tdAction.appendChild(deleteBtn);

    tr.appendChild(tdDate);
    tr.appendChild(tdClient);
    tr.appendChild(tdService);
    tr.appendChild(tdStatus);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });
}

// Форма добавления и редактирования услуг
function initServiceForm() {
  const form = document.getElementById('service-form');
  const cancelBtn = document.getElementById('service-cancel-btn');

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const id = document.getElementById('service-id').value;
    const payload = {
      name: document.getElementById('service-name').value.trim(),
      category: document.getElementById('service-category').value,
      duration: document.getElementById('service-duration').value.trim(),
      price: document.getElementById('service-price').value,
      description: document.getElementById('service-description').value.trim()
    };

    if (!payload.name || !payload.duration || payload.price === '') {
      return;
    }

    if (id) {
      window.SpicaStorage.updateService(id, payload);
    } else {
      window.SpicaStorage.addService(payload);
    }

    resetServiceForm();
    renderAll();
  });

  cancelBtn.addEventListener('click', function () {
    resetServiceForm();
  });
}

function startEditService(service) {
  document.getElementById('service-form-title').textContent = 'Редактировать услугу';
  document.getElementById('service-id').value = service.id;
  document.getElementById('service-name').value = service.name;
  document.getElementById('service-category').value = service.category;
  document.getElementById('service-duration').value = service.duration;
  document.getElementById('service-price').value = service.price;
  document.getElementById('service-description').value = service.description || '';
  document.getElementById('service-submit-btn').textContent = 'Обновить услугу';
  document.getElementById('service-cancel-btn').classList.remove('is-hidden');
}

function resetServiceForm() {
  const form = document.getElementById('service-form');
  form.reset();
  document.getElementById('service-id').value = '';
  document.getElementById('service-form-title').textContent = 'Добавить услугу';
  document.getElementById('service-submit-btn').textContent = 'Сохранить услугу';
  document.getElementById('service-cancel-btn').classList.add('is-hidden');
}

// Отрисовка таблицы услуг
function renderServicesTable() {
  const tbody = document.getElementById('admin-services-body');
  const services = window.SpicaStorage.getServices();

  tbody.innerHTML = '';

  services.forEach(function (srv) {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    const title = document.createElement('strong');
    title.textContent = srv.name;
    tdName.appendChild(title);
    if (srv.description) {
      const desc = document.createElement('div');
      desc.className = 'muted-text';
      desc.textContent = srv.description;
      tdName.appendChild(desc);
    }

    const tdCategory = document.createElement('td');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = srv.category;
    tdCategory.appendChild(tag);

    const tdDuration = document.createElement('td');
    tdDuration.textContent = srv.duration;

    const tdPrice = document.createElement('td');
    tdPrice.innerHTML = '';
    const priceStrong = document.createElement('strong');
    priceStrong.textContent = window.SpicaStorage.formatPrice(srv.price);
    tdPrice.appendChild(priceStrong);

    const tdActions = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'table-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-outline btn-sm';
    editBtn.textContent = 'Изменить';
    editBtn.addEventListener('click', function () {
      startEditService(srv);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger btn-sm';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', function () {
      window.SpicaStorage.deleteService(srv.id);
      renderAll();
    });

    actionsWrap.appendChild(editBtn);
    actionsWrap.appendChild(deleteBtn);
    tdActions.appendChild(actionsWrap);

    tr.appendChild(tdName);
    tr.appendChild(tdCategory);
    tr.appendChild(tdDuration);
    tr.appendChild(tdPrice);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  });
}

// Сброс прайс-листа к исходному набору
function initResetButton() {
  const resetBtn = document.getElementById('reset-services-btn');
  if (!resetBtn) {
    return;
  }

  resetBtn.addEventListener('click', function () {
    window.SpicaStorage.resetServices();
    resetServiceForm();
    renderAll();
  });
}
