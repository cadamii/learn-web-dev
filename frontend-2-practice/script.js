// ==========================================
// 1. ДАННЫЕ И КОНСТАНТЫ
// ==========================================

const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

const DAYS_OF_WEEK = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота'
];

const MASTER_NAME = 'Анна Соколова';

// Базовый список слотов времени
const BASE_TIME_SLOTS = [
  '10:00', '16:30',
  '11:30', '18:00',
  '13:00', '19:30',
  '15:00', '20:30'
];

// ==========================================
// 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ==========================================

const todayDate = new Date();
todayDate.setHours(0, 0, 0, 0);

const state = {
  today: todayDate,
  currentYear: todayDate.getFullYear(),
  currentMonth: todayDate.getMonth(), // 0-11
  selectedDate: new Date(todayDate),  // По умолчанию выбран сегодняшний день
  selectedTime: '13:00',              // Время по умолчанию
  slots: []
};

// ==========================================
// 3. ЧИСТЫЕ ФУНКЦИИ
// ==========================================

// Сравнение двух дат без учета времени (-1: date1 < date2, 0: равны, 1: date1 > date2)
function compareDates(date1, date2) {
  const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  if (d1 < d2) return -1;
  if (d1 > d2) return 1;
  return 0;
}

// Проверка, можно ли выбрать день (не раньше «сегодня»)
function isDateSelectable(day, month, year, today) {
  const candidate = new Date(year, month, day);
  return compareDates(candidate, today) >= 0;
}

// Построение сетки календаря (массив недель, Пн = 0 ... Вс = 6)
function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  // getDay() возвращает 0 для Вс, переводим в формат Пн = 0 ... Вс = 6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks = [];
  let currentWeek = new Array(startOffset).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

// Генерация слотов на выбранную дату (для наглядности разные дни имеют разные занятые слоты)
function getSlotsForDate(dateObj) {
  const dayNumber = dateObj.getDate();
  return BASE_TIME_SLOTS.map((time, index) => {
    const isBusy = (dayNumber + index) % 4 === 1;
    return {
      time,
      available: !isBusy
    };
  });
}

// ==========================================
// 4. ФУНКЦИИ РЕНДЕРА
// ==========================================

function renderCalendar() {
  const monthTitleEl = document.getElementById('calendar-month-title');
  const daysContainerEl = document.getElementById('calendar-days');

  monthTitleEl.textContent = `${MONTHS_NOMINATIVE[state.currentMonth]} ${state.currentYear}`;

  const weeks = buildCalendarGrid(state.currentYear, state.currentMonth);
  let html = '';

  weeks.forEach((week) => {
    week.forEach((day) => {
      if (day === null) {
        html += '<div class="day-empty"></div>';
        return;
      }

      const selectable = isDateSelectable(day, state.currentMonth, state.currentYear, state.today);
      const cellDate = new Date(state.currentYear, state.currentMonth, day);
      const isSelected = state.selectedDate && compareDates(cellDate, state.selectedDate) === 0;

      const classes = ['day'];
      if (!selectable) classes.push('disabled');
      if (isSelected) classes.push('selected');

      html += `
        <button
          class="${classes.join(' ')}"
          type="button"
          data-day="${day}"
          ${!selectable ? 'disabled' : ''}
        >
          ${day}
        </button>
      `;
    });
  });

  daysContainerEl.innerHTML = html;

  // Навешиваем обработчики на кликабельные дни заново после перерисовки
  const dayButtons = daysContainerEl.querySelectorAll('.day:not(.disabled)');
  dayButtons.forEach((btn) => {
    btn.addEventListener('click', onDayClick);
  });
}

function renderTimeSlots() {
  const slotsHeadingEl = document.getElementById('slots-heading');
  const slotsGridEl = document.getElementById('slots-grid');

  if (!state.selectedDate) {
    slotsHeadingEl.textContent = 'Выберите дату в календаре';
    slotsGridEl.innerHTML = '';
    return;
  }

  const day = state.selectedDate.getDate();
  const monthGenitive = MONTHS_GENITIVE[state.selectedDate.getMonth()];
  slotsHeadingEl.textContent = `Свободное время на ${day} ${monthGenitive}`;

  let html = '';
  state.slots.forEach((slot) => {
    const isSelected = slot.available && state.selectedTime === slot.time;
    const classes = ['slot'];
    if (!slot.available) classes.push('busy');
    if (isSelected) classes.push('selected');

    html += `
      <button
        class="${classes.join(' ')}"
        type="button"
        data-time="${slot.time}"
        ${!slot.available ? 'disabled' : ''}
      >
        <span class="slot-time">${slot.time}</span>
        ${!slot.available ? '<span class="slot-status">Занято</span>' : ''}
      </button>
    `;
  });

  slotsGridEl.innerHTML = html;

  // Навешиваем обработчики на свободные слоты заново
  const availableSlots = slotsGridEl.querySelectorAll('.slot:not(.busy)');
  availableSlots.forEach((btn) => {
    btn.addEventListener('click', onTimeSlotClick);
  });
}

function updateBottomBar() {
  const summaryEl = document.getElementById('selected-summary');
  const nextBtn = document.getElementById('next-btn');

  if (!state.selectedDate) {
    summaryEl.innerHTML = `
      <p>Дата и время не выбраны</p>
      <p>Мастер: ${MASTER_NAME}</p>
    `;
    nextBtn.disabled = true;
    return;
  }

  const dayOfWeek = DAYS_OF_WEEK[state.selectedDate.getDay()];
  const day = state.selectedDate.getDate();
  const monthGenitive = MONTHS_GENITIVE[state.selectedDate.getMonth()];
  const year = state.selectedDate.getFullYear();

  const dateText = `${dayOfWeek}, ${day} ${monthGenitive} ${year}`;
  const timeText = state.selectedTime ? ` • ${state.selectedTime}` : ' • выберите время';

  summaryEl.innerHTML = `
    <p>Выбрано: <strong>${dateText}${timeText}</strong></p>
    <p>Мастер: ${MASTER_NAME}</p>
  `;

  nextBtn.disabled = !state.selectedTime;
}

// ==========================================
// 5. ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================

function onDayClick(event) {
  const day = Number(event.currentTarget.dataset.day);
  state.selectedDate = new Date(state.currentYear, state.currentMonth, day);

  // Обязательно сбрасываем ранее выбранное время при смене дня
  state.selectedTime = null;
  state.slots = getSlotsForDate(state.selectedDate);

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

function onTimeSlotClick(event) {
  state.selectedTime = event.currentTarget.dataset.time;

  renderTimeSlots();
  updateBottomBar();
}

function setupMonthNavigation() {
  const prevBtn = document.getElementById('prev-month-btn');
  const nextBtn = document.getElementById('next-month-btn');

  prevBtn.addEventListener('click', () => {
    if (state.currentMonth === 0) {
      state.currentMonth = 11;
      state.currentYear -= 1;
    } else {
      state.currentMonth -= 1;
    }
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    if (state.currentMonth === 11) {
      state.currentMonth = 0;
      state.currentYear += 1;
    } else {
      state.currentMonth += 1;
    }
    renderCalendar();
  });
}

function setupNextButton() {
  const nextBtn = document.getElementById('next-btn');
  nextBtn.addEventListener('click', () => {
    if (!state.selectedDate || !state.selectedTime) return;

    const day = state.selectedDate.getDate();
    const month = MONTHS_GENITIVE[state.selectedDate.getMonth()];
    const year = state.selectedDate.getFullYear();
    alert(`Запись к мастеру (${MASTER_NAME}) на ${day} ${month} ${year} в ${state.selectedTime} подтверждена!`);
  });
}

// ==========================================
// 6. ИНИЦИАЛИЗАЦИЯ
// ==========================================

function init() {
  state.slots = getSlotsForDate(state.selectedDate);

  // Выбираем первый доступный слот по умолчанию при открытии страницы
  const firstAvailableSlot = state.slots.find((slot) => slot.available);
  state.selectedTime = firstAvailableSlot ? firstAvailableSlot.time : null;

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  setupMonthNavigation();
  setupNextButton();
}

document.addEventListener('DOMContentLoaded', init);
