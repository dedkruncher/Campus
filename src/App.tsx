import { useMemo, useState } from 'react';
import {
  BookOpen, CalendarDays, Check, ChevronRight, Clock3, GraduationCap,
  Home, Info, MapPin, Newspaper, RefreshCw, Settings2, Sparkles,
} from 'lucide-react';

type Lesson = {
  id: number;
  subject: string;
  teacher: string;
  room: string;
  start: string;
  end: string;
};

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const demoLessons: Lesson[] = [
  { id: 1, subject: 'Предмет появится после синхронизации', teacher: 'Демонстрационные данные отключены', room: '—', start: '09:00', end: '10:30' },
];

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'news' | 'profile'>('home');
  const [selectedDay, setSelectedDay] = useState('Чт');
  const today = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const lessons = useMemo(() => selectedDay === 'Чт' ? demoLessons : [], [selectedDay]);

  const navItems = [
    { id: 'home' as const, label: 'Главная', icon: Home },
    { id: 'schedule' as const, label: 'Расписание', icon: CalendarDays },
    { id: 'news' as const, label: 'Новости', icon: Newspaper },
    { id: 'profile' as const, label: 'Профиль', icon: GraduationCap },
  ];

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
          <div className="section-heading"><div><span className="eyebrow">ТВОЙ УЧЕБНЫЙ ДЕНЬ</span><h2>Сегодня</h2></div><span className="live-dot">Профиль настроен</span></div>
          <div className="stats-grid">
            <article className="stat-card"><span className="stat-icon violet"><BookOpen size={19} /></span><strong>—</strong><span>Пар сегодня</span></article>
            <article className="stat-card"><span className="stat-icon mint"><Check size={19} /></span><strong>—</strong><span>Осталось пар</span></article>
          </div>
          <div className="section-heading schedule-heading"><div><span className="eyebrow">НЕ ПРОПУСТИ</span><h2>Ближайшие пары</h2></div><button className="text-button" onClick={() => setActiveTab('schedule')}>Все <ChevronRight size={16} /></button></div>
          <div className="empty-card">
            <div className="empty-icon"><CalendarDays size={23} /></div>
            <h3>Подключаем расписание</h3>
            <p>Пока здесь нет подтверждённых занятий. Подключим официальный источник ЧЭМК и покажем актуальные пары твоей группы.</p>
            <span className="status-pill"><RefreshCw size={13} /> Ожидает синхронизации</span>
          </div>
          <div className="notice"><Info size={17} /><p>Мы не показываем выдуманное расписание. Данные появятся после проверки официального расписания группы Т5-26.</p></div>
        </>}

        {activeTab === 'schedule' && <>
          <div className="page-heading"><span className="eyebrow">ТВОЯ НЕДЕЛЯ</span><h1>Расписание</h1><p>Группа Т5-26 · корпус 2</p></div>
          <div className="day-picker">{weekDays.map((day) => <button key={day} className={selectedDay === day ? 'day active' : 'day'} onClick={() => setSelectedDay(day)}>{day}</button>)}</div>
          <div className="empty-card schedule-empty"><div className="empty-icon"><CalendarDays size={23} /></div><h3>Расписание пока не загружено</h3><p>После подключения данных с сайта колледжа здесь появятся предметы, преподаватели, кабинеты и время занятий.</p></div>
        </>}

        {activeTab === 'news' && <>
          <div className="page-heading"><span className="eyebrow">БУДЬ В КУРСЕ</span><h1>Новости</h1><p>Объявления и события колледжа</p></div>
          <div className="empty-card"><div className="empty-icon"><Newspaper size={23} /></div><h3>Пока нет новостей</h3><p>Позже подключим новости и объявления с официального сайта колледжа.</p></div>
        </>}

        {activeTab === 'profile' && <>
          <div className="page-heading"><span className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</span><h1>Профиль</h1><p>Настройки твоего CAMPUS</p></div>
          <div className="profile-card"><div className="avatar"><GraduationCap size={27} /></div><div><strong>Студент ЧЭМК</strong><span>Личный профиль</span></div><Sparkles className="profile-spark" size={20} /></div>
          <div className="settings-list"><div><span>Учебная группа</span><strong>Т5-26</strong></div><div><span>Корпус</span><strong>2</strong></div><div><span>Колледж</span><strong>МЦК – ЧЭМК</strong></div><div><span>Источник данных</span><strong>chemk.org</strong></div></div>
          <p className="footnote">Настройки профиля пока заданы для первой версии приложения.</p>
        </>}
      </section>

      <nav className="bottom-nav" aria-label="Основная навигация">
        {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={activeTab === id ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveTab(id)}><Icon size={20} strokeWidth={activeTab === id ? 2.4 : 1.8} /><span>{label}</span></button>)}
      </nav>
      <footer className="app-footer"><MapPin size={12} /> МЦК – ЧЭМК <span>·</span> CAMPUS 0.1</footer>
    </main>
  );
}

export default App;
