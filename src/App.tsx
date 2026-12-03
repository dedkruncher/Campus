import { useMemo, useState } from 'react';
import {
  BookOpen, CalendarDays, Check, ChevronRight, GraduationCap,
  Home, Info, MapPin, Newspaper, RefreshCw, Settings2, Sparkles,
} from 'lucide-react';

type Lesson = {
  id: number;
  subject: string;
  teacher: string;
  room: string;
  pair: string;
};

const replacementDays: Record<string, { label: string; lessons: Lesson[] }> = {
  '2026-12-03': {
    label: '3 декабря 2026 · четверг',
    lessons: [
      { id: 1, pair: '1', subject: 'Биология', teacher: 'Густарева Н.И.', room: '419' },
      { id: 2, pair: '2', subject: 'Физика', teacher: 'Коренкова Т.С.', room: '405' },
      { id: 3, pair: '3', subject: 'Математика', teacher: 'Кориненко И.В.', room: '310' },
    ],
  },
  '2026-12-04': {
    label: '4 декабря 2026 · пятница',
    lessons: [
      { id: 1, pair: '3', subject: 'Биология', teacher: 'Густарева Н.И.', room: '419' },
      { id: 2, pair: '4', subject: 'Химия', teacher: 'Густарева Н.И.', room: '419' },
    ],
  },
};

const todayKey = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'news' | 'profile'>('home');
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const today = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const schedule = replacementDays[selectedDate];
  const todaySchedule = replacementDays[todayKey()];
  const sourceToday = 'https://rsp.chemk.org/2korp/today.htm';
  const sourceTomorrow = 'https://rsp.chemk.org/2korp/tomorrow.htm';

  const navItems = [
    { id: 'home' as const, label: 'Главная', icon: Home },
    { id: 'schedule' as const, label: 'Расписание', icon: CalendarDays },
    { id: 'news' as const, label: 'Новости', icon: Newspaper },
    { id: 'profile' as const, label: 'Профиль', icon: GraduationCap },
  ];

  const lessonList = (lessons: Lesson[]) => (
    <div className="lesson-list">
      {lessons.map((lesson) => (
        <article className="lesson-card" key={lesson.id}>
          <div className="lesson-number">{lesson.pair}<small>пара</small></div>
          <div className="lesson-details">
            <strong>{lesson.subject}</strong>
            <span>{lesson.teacher}</span>
            <span>Кабинет {lesson.room}</span>
          </div>
          <BookOpen size={18} className="lesson-icon" />
        </article>
      ))}
    </div>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setActiveTab('home')} aria-label="CAMPUS — главная">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span><strong>CAMPUS</strong><small>ТВОЙ КОЛЛЕДЖ В ТЕЛЕФОНЕ</small></span>
        </a>
        <button className="icon-button" aria-label="Настройки" onClick={() => setActiveTab('profile')}><Settings2 size={20} /></button>
      </header>

      <section className="content">
        {activeTab === 'home' && <>
          <div className="greeting">
            <div className="eyebrow">{today}</div>
            <h1>Привет, студент! <span>✦</span></h1>
            <p>Всё важное о твоей учёбе — здесь.</p>
          </div>
          <div className="profile-strip">
            <div><span className="strip-label">ТВОЯ ГРУППА</span><strong>Т5-26</strong></div>
            <div className="strip-divider" />
            <div><span className="strip-label">КОРПУС</span><strong>№ 2</strong></div>
            <div className="strip-icon"><GraduationCap size={25} /></div>
          </div>
          <div className="section-heading"><div><span className="eyebrow">ТВОЙ УЧЕБНЫЙ ДЕНЬ</span><h2>Сегодня</h2></div><span className="live-dot">Замены</span></div>
          {todaySchedule?.lessons.length ? <>
            <div className="stats-grid">
              <article className="stat-card"><span className="stat-icon violet"><BookOpen size={19} /></span><strong>{todaySchedule.lessons.length}</strong><span>Пар по заменам</span></article>
              <article className="stat-card"><span className="stat-icon mint"><Check size={19} /></span><strong>Т5-26</strong><span>Твоя группа</span></article>
            </div>
            {lessonList(todaySchedule.lessons)}
          </> : <div className="empty-card"><div className="empty-icon"><CalendarDays size={23} /></div><h3>На сегодня нет загруженных замен</h3><p>Проверь актуальное распоряжение учебной части по ссылке ниже.</p></div>}
          <div className="notice"><Info size={17} /><p>Показываем именно ежедневные замены, а не основное расписание. Дата данных указана в разделе «Расписание».</p></div>
          <div className="section-heading schedule-heading"><div><span className="eyebrow">ОФИЦИАЛЬНЫЙ ИСТОЧНИК</span><h2>Распоряжение</h2></div><a className="text-button" href={sourceToday} target="_blank" rel="noreferrer">Открыть <ChevronRight size={16} /></a></div>
        </>}

        {activeTab === 'schedule' && <>
          <div className="page-heading"><span className="eyebrow">ЕЖЕДНЕВНЫЕ ЗАМЕНЫ</span><h1>Расписание</h1><p>Группа Т5-26 · корпус 2</p></div>
          <div className="day-picker">
            <button className={selectedDate === '2026-12-03' ? 'day active' : 'day'} onClick={() => setSelectedDate('2026-12-03')}>3 дек</button>
            <button className={selectedDate === '2026-12-04' ? 'day active' : 'day'} onClick={() => setSelectedDate('2026-12-04')}>4 дек</button>
          </div>
          {schedule ? <>
            <p className="schedule-date">{schedule.label} · замены</p>
            {schedule.lessons.length ? lessonList(schedule.lessons) : <div className="empty-card"><h3>Занятий по заменам нет</h3></div>}
          </> : <div className="empty-card schedule-empty"><div className="empty-icon"><CalendarDays size={23} /></div><h3>Для этой даты данных пока нет</h3><p>Здесь отображаются только проверенные ежедневные замены. Открой официальный источник, чтобы посмотреть обновления.</p></div>}
          <div className="notice"><Info size={17} /><p>Данные перенесены из ежедневного распоряжения учебной части. Перед выходом на занятия сверяйся с официальной страницей: изменения могут появляться в течение дня.</p></div>
          <a className="source-link" href={sourceToday} target="_blank" rel="noreferrer">Замены на сегодня</a>
          <a className="source-link" href={sourceTomorrow} target="_blank" rel="noreferrer">Замены на завтра</a>
        </>}

        {activeTab === 'news' && <>
          <div className="page-heading"><span className="eyebrow">БУДЬ В КУРСЕ</span><h1>Новости</h1><p>Объявления и события колледжа</p></div>
          <div className="empty-card"><div className="empty-icon"><Newspaper size={23} /></div><h3>Пока нет новостей</h3><p>Позже подключим новости и объявления с официального сайта колледжа.</p></div>
        </>}

        {activeTab === 'profile' && <>
          <div className="page-heading"><span className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</span><h1>Профиль</h1><p>Настройки твоего CAMPUS</p></div>
          <div className="profile-card"><div className="avatar"><GraduationCap size={27} /></div><div><strong>Студент ЧЭМК</strong><span>Личный профиль</span></div><Sparkles className="profile-spark" size={20} /></div>
          <div className="settings-list"><div><span>Учебная группа</span><strong>Т5-26</strong></div><div><span>Корпус</span><strong>2</strong></div><div><span>Колледж</span><strong>МЦК – ЧЭМК</strong></div><div><span>Источник данных</span><strong>Ежедневные замены</strong></div></div>
          <p className="footnote">Расписание берётся из ежедневных распоряжений, а не из основного плана занятий.</p>
        </>}
      </section>

      <nav className="bottom-nav" aria-label="Основная навигация">
        {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={activeTab === id ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveTab(id)}><Icon size={20} strokeWidth={activeTab === id ? 2.4 : 1.8} /><span>{label}</span></button>)}
      </nav>
      <footer className="app-footer"><MapPin size={12} /> МЦК – ЧЭМК <span>·</span> CAMPUS 0.2</footer>
    </main>
  );
}

export default App;
