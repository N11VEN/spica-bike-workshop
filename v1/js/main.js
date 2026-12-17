// Базовая логика v1.0: валидация формы записи и вывод сообщения

document.addEventListener('DOMContentLoaded', function () {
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
});
