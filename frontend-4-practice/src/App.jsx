import { useState, useEffect } from 'react';
import Header from './components/Header';
import Stepper from './components/Stepper';
import Calendar from './components/Calendar';
import TimeSlots from './components/TimeSlots';
import BottomBar from './components/BottomBar';
import Footer from './components/Footer';
import { MONTHS_GENITIVE } from './data/date';
import { fetchToday, fetchSlots } from './api';

const MASTER_NAME = 'Анна Соколова';

export default function App() {
  // Состояние загрузки "сегодня"
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);

  // Состояние календаря и выбранной даты
  const [currentYear, setCurrentYear] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // Состояние слотов и выбранного времени
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // 1. Загружаем "сегодня" с сервера при открытии страницы
  useEffect(() => {
    let isCancelled = false;

    async function loadToday() {
      try {
        setTodayLoading(true);
        setTodayError(null);

        const data = await fetchToday();
        if (isCancelled) return;

        setToday(data);
        setCurrentYear(data.year);
        setCurrentMonth(data.month);
        setSelectedDate({ day: data.day, month: data.month, year: data.year });
      } catch (err) {
        if (!isCancelled) {
          setTodayError(err.message || 'Не удалось загрузить текущую дату');
        }
      } finally {
        if (!isCancelled) {
          setTodayLoading(false);
        }
      }
    }

    loadToday();

    return () => {
      isCancelled = true;
    };
  }, []);

  // 2. Загружаем слоты при первом получении даты и при каждом клике на новый день
  useEffect(() => {
    if (!selectedDate) return;

    let isCancelled = false;
    const requestedDate = { ...selectedDate };

    async function loadSlots() {
      try {
        setSlotsLoading(true);
        setSlotsError(null);

        const data = await fetchSlots(requestedDate);
        if (isCancelled) return;

        const loadedSlots = data.slots || [];
        setSlots(loadedSlots);

        // При первом рендере выбираем первый свободный слот, при клике на день — сбрасываем
        setSelectedTime((prevTime) => {
          if (prevTime === null) return null;
          const firstAvailable = loadedSlots.find((s) => s.available);
          return firstAvailable ? firstAvailable.time : null;
        });
      } catch (err) {
        if (!isCancelled) {
          setSlotsError(err.message || 'Не удалось загрузить слоты времени');
          setSlots([]);
        }
      } finally {
        if (!isCancelled) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    return () => {
      isCancelled = true;
    };
  }, [selectedDate]);

  const handleDayClick = (day) => {
    setSelectedTime(null); // Сбрасываем выбранное время при смене дня
    setSelectedDate({
      day,
      month: currentMonth,
      year: currentYear
    });
  };

  const handleTimeSlotClick = (time) => {
    setSelectedTime(time);
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;
    const month = MONTHS_GENITIVE[selectedDate.month];
    alert(
      `Запись к мастеру (${MASTER_NAME}) на ${selectedDate.day} ${month} ${selectedDate.year} в ${selectedTime} подтверждена!`
    );
  };

  // Преобразуем объекты { day, month, year } в Date для компонента Calendar
  const todayDateObj = today ? new Date(today.year, today.month, today.day) : null;
  const selectedDateObj = selectedDate
    ? new Date(selectedDate.year, selectedDate.month, selectedDate.day)
    : null;

  return (
    <div className="page">
      <Header />
      <Stepper />

      <main className="main">
        <div className="page-heading">
          <span className="step-tag">Шаг 3 из 5</span>
          <h1 className="page-title">Выберите дату и время:</h1>
        </div>

        {todayLoading && <div className="status-box">Загрузка…</div>}

        {!todayLoading && todayError && (
          <div className="status-box status-error">Ошибка: {todayError}</div>
        )}

        {!todayLoading && !todayError && today && (
          <>
            <div className="booking-grid">
              <Calendar
                currentYear={currentYear}
                currentMonth={currentMonth}
                selectedDate={selectedDateObj}
                today={todayDateObj}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectDay={handleDayClick}
              />

              <TimeSlots
                selectedDate={selectedDate}
                slots={slots}
                selectedTime={selectedTime}
                loading={slotsLoading}
                error={slotsError}
                onSelectTime={handleTimeSlotClick}
              />
            </div>

            <BottomBar
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              masterName={MASTER_NAME}
              onConfirm={handleConfirm}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
