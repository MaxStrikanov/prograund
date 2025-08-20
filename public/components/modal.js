/* ===== UTM ===== */
function getUTMParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  const utmParams = {};
  urlParams.forEach((value, key) => {
    if (key.startsWith("utm_")) {
      utmParams[key.toUpperCase()] = value;
    }
  });
  return utmParams;
}

/* ===== Bitrix24 lead ===== */
const sendLeadToBitrix = (formData) => {
  const url = 'https://scenapro.bitrix24.ru/rest/9578/9sge3ln4bmhj2ewn/crm.lead.add.json';

  const utmParams = getUTMParameters();

  const leadData = {
    fields: {
      TITLE: 'Заявка с сайта prograund.ru',
      NAME: formData.name || '',
      PHONE: [{ VALUE: formData.phone || '', VALUE_TYPE: 'WORK' }],
      EMAIL: [{ VALUE: formData.email || '', VALUE_TYPE: 'WORK' }],
      COMMENTS: formData.message || '',

      // UTM-метки
      UTM_SOURCE: utmParams.UTM_SOURCE || '',
      UTM_MEDIUM: utmParams.UTM_MEDIUM || '',
      UTM_CAMPAIGN: utmParams.UTM_CAMPAIGN || '',
      UTM_TERM: utmParams.UTM_TERM || '',
      UTM_CONTENT: utmParams.UTM_CONTENT || '',
      ASSIGNED_BY_ID: 327,
      SOURCE_ID: 'WEB',
    },
    params: { REGISTER_SONET_EVENT: 'Y' },
  };

  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(leadData),
  })
    .then(response => response.json())
    .then(data => {
      if (data.result) {
        console.log('Лид успешно создан в Bitrix24, ID:', data.result);
        window.location.href = '/thanks.html'; // редирект после успеха
      } else {
        console.error('Ошибка создания лида:', data);
        throw new Error('Bitrix: ошибка создания лида');
      }
    })
    .catch(error => {
      console.error('Ошибка соединения с Bitrix24:', error);
      throw error;
    });
};

/* ===== Общая инициализация форм ===== */
document.addEventListener('DOMContentLoaded', () => {
  /**
   * Универсальный подключатель формы
   * @param {HTMLFormElement} form
   * @param {() => {name:string, phone:string, email?:string, message?:string}} getValues
   */
  const wireForm = (form, getValues) => {
    if (!form) return;

    // Гарантируем тип submit у основной кнопки
    const btn = form.querySelector('button.primary__btn');
    if (btn && !btn.getAttribute('type')) btn.setAttribute('type', 'submit');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const values = getValues();
      const formData = {
        name: values.name?.trim() || '',
        phone: values.phone?.trim() || '',
        email: values.email?.trim?.() || '',
        message: values.message?.trim?.() || ''
      };

      // Блокируем кнопку на время запроса
      btn?.setAttribute('disabled', 'disabled');

      try {
        await sendLeadToBitrix(formData); // внутри уже есть redirect
      } catch (err) {
        // Если что-то пошло не так — разблокируем кнопку
        btn?.removeAttribute('disabled');
        // Здесь можно показать пользователю сообщение об ошибке
      }
    });
  };

  /* 1) Модальная форма (как и было) */
  const modalForm = document.querySelector('#registration .modal-form__form');
  wireForm(modalForm, () => ({
    name: modalForm?.elements?.name?.value || modalForm?.querySelector('input[name="name"]')?.value || '',
    phone: modalForm?.elements?.phone?.value || modalForm?.querySelector('input[name="phone"]')?.value || '',
    email: '',   // добавь, если появится поле email
    message: ''  // добавь, если появится поле message
  }));

  /* 2) Форма callback */
  const callbackForm = document.querySelector('#callback-form_');
  wireForm(callbackForm, () => ({
    name: callbackForm?.querySelector('input[name="callback__name"]')?.value || '',
    phone: callbackForm?.querySelector('input[name="callback__phone"]')?.value || '',
    email: '',
    message: ''
  }));

  /* 3) Форма visual */
  const visualForm = document.querySelector('.visual__form');
  wireForm(visualForm, () => {
    // Вёрстка даёт два поля с одинаковым name="visual_name".
    // Берём по порядку: [0] — имя, [1] — телефон.
    const inputs = visualForm ? Array.from(visualForm.querySelectorAll('.visual__input')) : [];
    const nameInput = inputs[0];
    const phoneInput = inputs[1];
    return {
      name: nameInput?.value || '',
      phone: phoneInput?.value || '',
      email: '',
      message: ''
    };
  });

  // Дополнительно: гарантируем, что кнопка в модалке — submit (если вдруг нет)
  const modalBtn = modalForm?.querySelector('button.primary__btn');
  if (modalBtn && !modalBtn.getAttribute('type')) modalBtn.setAttribute('type', 'submit');
});

/* ===== Открытие/настройка модалки ===== */
const openModal = () => {
  document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('registration');
    if (!modal) return;

    const modalText = modal.querySelector('.modal-form__text');
    const modalButton = modal.querySelector('.modal-form__form .primary__btn');
    const closeModalButton = modal.querySelector('.close');

    // Конфигурации по ID
    const modalConfigs = [
      {
        id: 'getpk',
        text: 'Чтобы уточнить пожелания и подготовить коммерческое предложение',
        button: 'Получить КП'
      },
      {
        id: 'headerBtn',
        text: 'И ответим на все вопросы',
        button: 'Заказать звонок проект-менеджера'
      },
      {
        id: 'price',
        text: 'Чтобы уточнить пожелания для расчета стоимости подиума',
        button: 'Узнать стоимость сцены'
      },
      {
        id: 'client',
        text: 'И ответим на все вопросы',
        button: 'Заказать звонок проект-менеджера'
      }
    ];

    const applyConfigAndOpen = (config) => {
      if (config) {
        if (modalText) modalText.textContent = config.text;
        if (modalButton) modalButton.textContent = config.button;
      }
      document.body.style.overflow = 'hidden'; // Запрет скролла
      modal.classList.add('active');
    };

    // Закрытие
    closeModalButton?.addEventListener('click', () => {
      modal.classList.remove('active');
      document.body.style.overflow = ''; // Возврат скролла
    });
    window.addEventListener('click', function (e) {
      if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    // Кнопки с конкретными id
    const idButtons = ['getpk', 'client', 'headerBtn', 'price'];
    idButtons.forEach(id => {
      const button = document.getElementById(id);
      if (button) {
        button.addEventListener('click', function (e) {
          e.preventDefault();
          const config = modalConfigs.find(item => item.id === id);
          applyConfigAndOpen(config);
        });
      }
    });

    // .price__btn — «Получить расчет»
    const priceButtons = document.querySelectorAll('.price__btn');
    priceButtons.forEach(button => {
      button.addEventListener('click', function (e) {
        e.preventDefault();
        applyConfigAndOpen({
          text: 'Чтобы уточнить пожелания для расчета стоимости павильона',
          button: 'Получить расчет'
        });
      });
    });

    // .visual__btn — «Получить визуализацию»
    const visualButtons = document.querySelectorAll('.visual__btn');
    visualButtons.forEach(button => {
      button.addEventListener('click', function (e) {
        e.preventDefault();
        applyConfigAndOpen({
          text: 'Чтобы уточнить пожелания и подготовить дизайн-проект',
          button: 'Получить визуализацию'
        });
      });
    });

    // .project-slide__button — «Получить расчет»
    const projectButtons = document.querySelectorAll('.project-slide__button');
    projectButtons.forEach(button => {
      button.addEventListener('click', function (e) {
        e.preventDefault();
        applyConfigAndOpen({
          text: 'Чтобы уточнить пожелания и подготовить коммерческое предложение',
          button: 'Получить расчет'
        });
      });
    });

    // Закрытие
    closeModalButton?.addEventListener('click', () => {
      modal.classList.remove('active');
    });
    window.addEventListener('click', function (e) {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });
};

const modalVideo = () => {
  document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('openModalVideo')
    const playBtn = document.querySelector('.savings__play-button')
    const closeBtn = document.querySelector('.modal__video_close')
    const video = document.getElementById('videoElement')

    // Открыть + автоплей
    playBtn.addEventListener('click', () => {
      modal.classList.add('open')
      video.currentTime = 0
      video.play()
    })

    // Закрыть по клику на крестик
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open')
      video.pause()
      video.currentTime = 0
    })

    // Закрыть по клику мимо контента
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('open')
        video.pause()
        video.currentTime = 0
      }
    })
  })

}

export { openModal, modalVideo };
