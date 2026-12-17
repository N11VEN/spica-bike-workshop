// Общий модуль хранения данных в localStorage (v3.0)
// Используется на главной странице (main.js) и в админ-панели (admin.js)

(function (global) {
  const SERVICES_KEY = 'spica_services_v3';
  const BOOKINGS_KEY = 'spica_bookings_v3';

  const DEFAULT_SERVICES = [
    {
      id: 'srv-1',
      name: 'Базовое ТО',
      category: 'ТО',
      duration: '1 час',
      price: 1500,
      description: 'Протяжка резьбовых соединений, смазка цепи, настройка тормозов и переключателей.'
    },
    {
      id: 'srv-2',
      name: 'Полное ТО',
      category: 'ТО',
      duration: '3 часа',
      price: 3800,
      description: 'Полная разборка, чистка и смазка втулок, каретки, рулевой колонки и трансмиссии.'
    },
    {
      id: 'srv-3',
      name: 'Настройка переключателей',
      category: 'Трансмиссия',
      duration: '30 мин',
      price: 700,
      description: 'Точная регулировка переднего и заднего переключателей, проверка петуха.'
    },
    {
      id: 'srv-4',
      name: 'Прокачка гидравлических тормозов',
      category: 'Тормоза',
      duration: '40 мин',
      price: 900,
      description: 'Замена тормозной жидкости (DOT или минеральное масло) и удаление воздуха из 1 контура.'
    },
    {
      id: 'srv-5',
      name: 'Правка «восьмёрки» на колесе',
      category: 'Колёса',
      duration: '45 мин',
      price: 800,
      description: 'Исправление радиального и осевого биения обода на профессиональном станке.'
    },
    {
      id: 'srv-6',
      name: 'Замена цепи и кассеты',
      category: 'Апгрейд',
      duration: '50 мин',
      price: 1100,
      description: 'Демонтаж изношенных компонентов, установка новых и настройка переключения.'
    }
  ];

  const DEFAULT_BOOKINGS = [
    {
      id: 'bk-1',
      name: 'Иван Петров',
      phone: '+7 (916) 555-01-23',
      service: 'Полное ТО',
      comment: 'Merida Big.Nine, хрустит каретка после дождя.',
      status: 'Новая',
      createdAt: '2026-12-16 14:20'
    },
    {
      id: 'bk-2',
      name: 'Мария Соколова',
      phone: '+7 (903) 444-88-10',
      service: 'Правка «восьмёрки» на колесе',
      comment: 'Заднее колесо цепляет колодку.',
      status: 'В работе',
      createdAt: '2026-12-17 10:05'
    }
  ];

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw);
    } catch (error) {
      console.error('Ошибка чтения localStorage:', error);
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // --- Услуги ---
  function getServices() {
    const saved = readJson(SERVICES_KEY, null);
    if (!Array.isArray(saved)) {
      writeJson(SERVICES_KEY, DEFAULT_SERVICES);
      return DEFAULT_SERVICES.slice();
    }
    return saved;
  }

  function saveServices(services) {
    writeJson(SERVICES_KEY, services);
  }

  function addService(serviceData) {
    const services = getServices();
    const newService = {
      id: 'srv-' + Date.now(),
      name: serviceData.name,
      category: serviceData.category,
      duration: serviceData.duration,
      price: Number(serviceData.price) || 0,
      description: serviceData.description || ''
    };
    services.push(newService);
    saveServices(services);
    return newService;
  }

  function updateService(id, updatedData) {
    const services = getServices().map(function (srv) {
      if (srv.id !== id) {
        return srv;
      }
      return {
        id: srv.id,
        name: updatedData.name,
        category: updatedData.category,
        duration: updatedData.duration,
        price: Number(updatedData.price) || 0,
        description: updatedData.description || ''
      };
    });
    saveServices(services);
  }

  function deleteService(id) {
    const services = getServices().filter(function (srv) {
      return srv.id !== id;
    });
    saveServices(services);
  }

  function resetServices() {
    writeJson(SERVICES_KEY, DEFAULT_SERVICES);
    return DEFAULT_SERVICES.slice();
  }

  // --- Заявки ---
  function getBookings() {
    const saved = readJson(BOOKINGS_KEY, null);
    if (!Array.isArray(saved)) {
      writeJson(BOOKINGS_KEY, DEFAULT_BOOKINGS);
      return DEFAULT_BOOKINGS.slice();
    }
    return saved;
  }

  function saveBookings(bookings) {
    writeJson(BOOKINGS_KEY, bookings);
  }

  function addBooking(bookingData) {
    const bookings = getBookings();
    const now = new Date();
    const formattedDate =
      now.toLocaleDateString('ru-RU') +
      ' ' +
      now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    const newBooking = {
      id: 'bk-' + Date.now(),
      name: bookingData.name,
      phone: bookingData.phone,
      service: bookingData.service,
      comment: bookingData.comment || '',
      status: 'Новая',
      createdAt: formattedDate
    };
    bookings.unshift(newBooking);
    saveBookings(bookings);
    return newBooking;
  }

  function updateBookingStatus(id, status) {
    const bookings = getBookings().map(function (item) {
      if (item.id !== id) {
        return item;
      }
      return Object.assign({}, item, { status: status });
    });
    saveBookings(bookings);
  }

  function deleteBooking(id) {
    const bookings = getBookings().filter(function (item) {
      return item.id !== id;
    });
    saveBookings(bookings);
  }

  function formatPrice(price) {
    return Number(price).toLocaleString('ru-RU') + ' ₽';
  }

  global.SpicaStorage = {
    getServices: getServices,
    addService: addService,
    updateService: updateService,
    deleteService: deleteService,
    resetServices: resetServices,
    getBookings: getBookings,
    addBooking: addBooking,
    updateBookingStatus: updateBookingStatus,
    deleteBooking: deleteBooking,
    formatPrice: formatPrice
  };
})(window);
