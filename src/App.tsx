import { useEffect, useState } from 'react';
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

type ReplacementDay = {
  date: string;
  status: 'published';
  lessons: Lesson[];
  note?: string;
  source: string;
};

type ReplacementFeed = {
  group: string;
  corpus: number;
  updatedAt: string;
  days: Record<string, ReplacementDay>;
  errors?: string[];
};

const todayKey = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const dateKey = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const formatDate = (key: string) => new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long', day: 'numeric', month: 'long',
}).format(new Date(key + 'T12:00:00'));

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'news' | 'profile'>('home');
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [feed, setFeed] = useState<ReplacementFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastError, setLastError] = useState(false);

  const refreshSchedule = async () => {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}replacements.json?ts=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Не удалось получить расписание');
      const data = await response.json() as ReplacementFeed;
      setFeed(data);
      setLastError(false);
    } catch {
      setLastError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSchedule();
    const timer = window.setInterval(refreshSchedule, 30 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshSchedule();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const today = todayKey();
  const tomorrow = dateKey(1);
  const todaySchedule = feed?.days[today];
  const schedule = feed?.days[selectedDate];
  const sourceToday = 'https://rsp.chemk.org/2korp/today.htm';
  const sourceTomorrow = 'https://rsp.chemk.org/2korp/tomorrow.htm';
  const updatedLabel = feed?.updatedAt
    ? new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }).format(new Date(feed.updatedAt))
    : '';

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
            {lesson.teacher && <span>{lesson.teacher}</span>}
            {lesson.room && <span>Кабинет {lesson.room}</span>}
          </div>
          <BookOpen size={18} className="lesson-icon" />
        </article>
      ))}
    </div>
  );

  const dayContent = (day: ReplacementDay | undefined) => {
    if (!day) {
      return <div className="empty-card schedule-empty"><div className="empty-icon"><CalendarDays size={23} /></div><h3>Замены ещё не опубликованы</h3><p>Учебная часть пока не выложила распоряжение на эту дату. CAMPUS проверит страницу автоматически.</p></div>;
    }
    if (day.lessons.length) return lessonList(day.lessons);
    return <div className="empty-card"><div className="empty-icon"><CalendarDays size={23} /></div><h3>{day.note || 'Для Т5-26 замен не указано'}</h3><p>Это означает, что в опубликованном распоряжении нет отдельных замен для твоей группы.</p></div>;
  };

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
            <div className="eyebrow">{formatDate(today)}</div>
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
          </> : dayContent(todaySchedule)}
          <div className="notice"><Info size={17} /><p>Данные автоматически обновляются с официальных ежедневных замен. Последняя проверка: {updatedLabel || 'ожидается'}.</p></div>
          <div className="section-heading schedule-heading"><div><span className="eyebrow">ОФИЦИАЛЬНЫЙ ИСТОЧНИК</span><h2>Распоряжение</h2></div><a className="text-button" href={sourceToday} target="_blank" rel="noreferrer">Открыть <ChevronRight size={16} /></a></div>
        </>}

        {activeTab === 'schedule' && <>
          <div className="page-heading"><span className="eyebrow">ЕЖЕДНЕВНЫЕ ЗАМЕНЫ</span><h1>Расписание</h1><p>Группа Т5-26 · корпус 2</p></div>
          <div className="day-picker">
            <button className={selectedDate === today ? 'day active' : 'day'} onClick={() => setSelectedDate(today)}>Сегодня</button>
            <button className={selectedDate === tomorrow ? 'day active' : 'day'} onClick={() => setSelectedDate(tomorrow)}>Завтра</button>
          </div>
          <p className="schedule-date">{formatDate(selectedDate)} · замены</p>
          {dayContent(schedule)}
          <div className="notice"><Info size={17} /><p>{loading ? 'Загружаем данные…' : lastError ? 'Не удалось обновить данные. Попробуй ещё раз или открой официальный источник.' : `Последнее обновление: ${updatedLabel || 'неизвестно'}.`} Если учебная часть изменит распоряжение, CAMPUS получит обновление автоматически.</p></div>
          <button className="source-link refresh-link" onClick={refreshSchedule}><RefreshCw size={15} /> Обновить сейчас</button>
          <a className="source-link" href={sourceToday} target="_blank" rel="noreferrer">Официальные замены на сегодня</a>
          <a className="source-link" href={sourceTomorrow} target="_blank" rel="noreferrer">Официальные замены на завтра</a>
        </>}

        {activeTab === 'news' && <>
          <div className="page-heading"><span className="eyebrow">БУДЬ В КУРСЕ</span><h1>Новости</h1><p>Объявления и события колледжа</p></div>
          <div className="empty-card"><div className="empty-icon"><Newspaper size={23} /></div><h3>Пока нет новостей</h3><p>Позже подключим новости и объявления с официального сайта колледжа.</p></div>
        </>}

        {activeTab === 'profile' && <>
          <div className="page-heading"><span className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</span><h1>Профиль</h1><p>Настройки твоего CAMPUS</p></div>
          <div className="profile-card"><div className="avatar"><GraduationCap size={27} /></div><div><strong>Студент ЧЭМК</strong><span>Личный профиль</span></div><Sparkles className="profile-spark" size={20} /></div>
          <div className="settings-list"><div><span>Учебная группа</span><strong>Т5-26</strong></div><div><span>Корпус</span><strong>2</strong></div><div><span>Колледж</span><strong>МЦК – ЧЭМК</strong></div><div><span>Источник данных</span><strong>Ежедневные замены · автообновление</strong></div></div>
          <p className="footnote">Расписание берётся из ежедневных распоряжений учебной части. Проверка источника выполняется каждые 30 минут.</p>
        </>}
      </section>

      <nav className="bottom-nav" aria-label="Основная навигация">
        {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={activeTab === id ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveTab(id)}><Icon size={20} strokeWidth={activeTab === id ? 2.4 : 1.8} /><span>{label}</span></button>)}
      </nav>
      <footer className="app-footer"><MapPin size={12} /> МЦК – ЧЭМК <span>·</span> CAMPUS 0.3</footer>
    </main>
  );
}

export default App;
