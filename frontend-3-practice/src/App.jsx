import { useState } from 'react';
import Header from '../../frontend-4-practice/src/components/Header';
import Stepper from '../../frontend-4-practice/src/components/Stepper';
import Calendar from '../../frontend-4-practice/src/components/Calendar';
import TimeSlots from './components/TimeSlots';
import BottomBar from './components/BottomBar';
import Footer from '../../frontend-4-practice/src/components/Footer';
import { MONTHS_GENITIVE, getSlotsForDate } from './data/date';

const MASTER_NAME = 'Анна Соколова';

export default function App() {
  const [today] = useState(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  });

  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedDate, setSelectedDate] = useState(() => new Date(today));

  const initialSlots = getSlotsForDate(today);
  const firstAvailable = initialSlots.find((s) => s.available);

  const [slots, setSlots] = useState(initialSlots);
  const [selectedTime, setSelectedTime] = useState(
    firstAvailable ? firstAvailable.time : null
  );

  const handleDayClick = (day) => {
    const newDate = new Date(currentYear, currentMonth, day);
    setSelectedDay(day);
    setSelectedDate(newDate);
    setSelectedTime(null);
    setSlots(getSlotsForDate(newDate));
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
    const day = selectedDate.getDate();
    const month = MONTHS_GENITIVE[selectedDate.getMonth()];
    const year = selectedDate.getFullYear();
    alert(
      `Запись к мастеру (${MASTER_NAME}) на ${day} ${month} ${year} в ${selectedTime} подтверждена!`
    );
  };

  return (
    <div className="page">
      <Header />
      <Stepper />

      <main className="main">
        <div className="page-heading">
          <span className="step-tag">Шаг 3 из 5</span>
          <h1 className="page-title">Выберите дату и время:</h1>
        </div>

        <div className="booking-grid">
          <Calendar
            currentYear={currentYear}
            currentMonth={currentMonth}
            selectedDay={selectedDay}
            selectedDate={selectedDate}
            today={today}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectDay={handleDayClick}
          />

          <TimeSlots
            selectedDate={selectedDate}
            slots={slots}
            selectedTime={selectedTime}
            onSelectTime={handleTimeSlotClick}
          />
        </div>

        <BottomBar
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          masterName={MASTER_NAME}
          onConfirm={handleConfirm}
        />
      </main>

      <Footer />
    </div>
  );
}
