import React, { useEffect, useMemo, useState } from 'react';

const TIMES = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
const today = () => new Date().toISOString().slice(0, 10);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const formatDate = (value) => new Date(value + 'T12:00:00').toLocaleDateString('ar-SD', { weekday: 'long', day: 'numeric', month: 'long' });

export default function App() {
  const [tab, setTab] = useState('home');
  const [bookings, setBookings] = useState(() => read('thaghr-bookings', []));
  const [teams, setTeams] = useState(() => read('thaghr-teams', [
    { id: 1, name: 'فريق الأصدقاء', captain: 'محمد', players: ['محمد', 'أحمد', 'عمر', 'خالد', 'مصعب'] },
    { id: 2, name: 'فريق الحي', captain: 'عبدالله', players: ['عبدالله', 'يوسف', 'حسن', 'علي', 'طارق'] }
  ]));
  const [notice, setNotice] = useState('');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState('19:00');
  const [teamId, setTeamId] = useState('1');
  const [contact, setContact] = useState('');
  const [newTeam, setNewTeam] = useState({ name: '', captain: '', phone: '', players: '' });

  useEffect(() => localStorage.setItem('thaghr-bookings', JSON.stringify(bookings)), [bookings]);
  useEffect(() => localStorage.setItem('thaghr-teams', JSON.stringify(teams)), [teams]);

  const todaysBookings = bookings.filter(b => b.date === today()).sort((a, b) => a.time.localeCompare(b.time));
  const occupied = useMemo(() => new Set(bookings.filter(b => b.date === date).map(b => b.time)), [bookings, date]);

  function createBooking(e) {
    e.preventDefault();
    if (occupied.has(time)) return setNotice('الزمن ده محجوز، اختار زمن تاني.');
    const team = teams.find(t => String(t.id) === teamId);
    if (!team) return setNotice('سجّل فريق أول، وبعد داك كمل الحجز.');
    setBookings(current => [...current, { id: Date.now(), date, time, teamId: team.id, teamName: team.name, contact, status: 'confirmed' }].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)));
    setNotice('تمام، حجزك اتسجّل.');
    setContact('');
  }

  function addTeam(e) {
    e.preventDefault();
    const players = newTeam.players.split(/[،,\n]/).map(x => x.trim()).filter(Boolean);
    if (!newTeam.name.trim() || !newTeam.captain.trim() || !newTeam.phone.trim()) return setNotice('أكتب اسم الفريق واسم الكابتن ورقم تلفونه.');
    const phone = newTeam.phone.trim();
    if (!/^[+0-9()\\s-]{9,18}$/.test(phone)) return setNotice('راجع رقم تلفون الكابتن وأكتبه بصورة صحيحة.');
    setTeams(current => [...current, { id: Date.now(), name: newTeam.name.trim(), captain: newTeam.captain.trim(), phone, players }]);
    setNewTeam({ name: '', captain: '', phone: '', players: '' });
    setNotice('تمام، الفريق اتضاف.');
  }

  function cancelBooking(id) {
    if (!window.confirm('متأكد داير تلغي الحجز؟')) return;
    setBookings(current => current.filter(b => b.id !== id));
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); setTab('home'); }}>
        <span className="brand-mark">ث</span><span><strong>الثغر</strong><small>إدارة الخماسيات</small></span>
      </a>
      <div className="venue-chip"><span className="live-dot" /> ملعب الثغر <span className="venue-sub">• شندي</span></div>
      <nav>
        <button className={tab === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => setTab('home')}><span>▦</span> الرئيسية</button>
        <button className={tab === 'bookings' ? 'nav-link active' : 'nav-link'} onClick={() => setTab('bookings')}><span>▣</span> الحجوزات</button>
        <button className={tab === 'teams' ? 'nav-link active' : 'nav-link'} onClick={() => setTab('teams')}><span>♙</span> الفرق واللاعبون</button>
      </nav>
      <div className="sidebar-bottom"><div className="pitch-mini">⚽</div><p>كورتك تبدأ<br/>بحجز مرتب.</p><small>الإصدار الأول · 2026</small></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div><span className="eyebrow">ملعب الثغر</span><h1>{tab === 'home' ? 'يا مرحب بيك 👋' : tab === 'bookings' ? 'إدارة الحجوزات' : 'الفرق واللاعبون'}</h1></div><div className="top-date">{new Date().toLocaleDateString('ar-SD', { weekday: 'long', day: 'numeric', month: 'long' })}</div></header>
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="إغلاق">×</button></div>}

      {tab === 'home' && <div className="page-content">
        <section className="welcome-panel"><div><span className="welcome-kicker">جاهز للكورة؟</span><h2>احجز زمنك وتعال ألعب.</h2><p>حجوزات الملعب والفرق كلها في مكان واحد.</p><button className="button button-light" onClick={() => setTab('bookings')}>احجز زمنك <span>←</span></button></div><div className="hero-ball">⚽</div><div className="hero-lines" /></section>
        <section className="stats-grid">
          <article className="stat-card"><span className="stat-icon green">▣</span><span className="stat-label">حجوزات اليوم</span><strong>{todaysBookings.length.toLocaleString('ar')}</strong><small>حجز مسجل اليوم</small></article>
          <article className="stat-card"><span className="stat-icon orange">◷</span><span className="stat-label">الأزمنة الفاضية اليوم</span><strong>{(TIMES.length - todaysBookings.length).toLocaleString('ar')}</strong><small>من إجمالي {TIMES.length} مواعيد</small></article>
          <article className="stat-card"><span className="stat-icon blue">♙</span><span className="stat-label">الفرق الموجودة</span><strong>{teams.length.toLocaleString('ar')}</strong><small>فريق في النظام</small></article>
        </section>
        <section className="section-block"><div className="section-heading"><div><span className="eyebrow">نظرة سريعة</span><h3>حجوزات اليوم</h3></div><button className="text-button" onClick={() => setTab('bookings')}>عرض الكل ←</button></div>
          {todaysBookings.length ? <BookingList bookings={todaysBookings} onCancel={cancelBooking} /> : <div className="empty-state"><span>◷</span><strong>مافي حجوزات اليوم</strong><p>الملعب فاضي. سجّل أول حجز.</p><button className="button button-primary" onClick={() => setTab('bookings')}>حجز جديد</button></div>}
        </section>
      </div>}

      {tab === 'bookings' && <div className="page-content two-column">
        <section className="panel booking-panel"><div className="section-heading"><div><span className="eyebrow">موعد جديد</span><h3>احجز زمن للملعب</h3></div><span className="panel-symbol">▣</span></div>
          <form onSubmit={createBooking} className="form-stack">
            <label>اليوم<input type="date" min={today()} value={date} onChange={e => setDate(e.target.value)} required /></label>
            <label>الزمن</label><div className="time-grid">{TIMES.map(t => <button type="button" key={t} disabled={occupied.has(t)} className={time === t ? 'time-option selected' : 'time-option'} onClick={() => setTime(t)}>{t}{occupied.has(t) && <small>محجوز</small>}</button>)}</div>
            <label>الفريق<select value={teamId} onChange={e => setTeamId(e.target.value)}>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label>رقم تلفونك (اختياري)<input type="tel" placeholder="مثال: 09XXXXXXXX" value={contact} onChange={e => setContact(e.target.value)} /></label>
            <div className="booking-summary"><span>ملخص الحجز</span><strong>{formatDate(date)} · {time}</strong><small>{teams.find(t => String(t.id) === teamId)?.name || 'لم يتم اختيار فريق'}</small></div>
            <button className="button button-primary full-width" disabled={!teams.length || occupied.has(time)}>أكد الحجز <span>←</span></button>
          </form>
        </section>
        <section className="panel"><div className="section-heading"><div><span className="eyebrow">جدول الملعب</span><h3>الأزمنة المتاحة</h3></div></div><label className="date-inline">اختار اليوم<input type="date" min={today()} value={date} onChange={e => setDate(e.target.value)} /></label><div className="availability-list">{TIMES.map(t => <div className="availability-row" key={t}><span className="clock-icon">◷</span><strong>{t}</strong><span className={occupied.has(t) ? 'status-busy' : 'status-free'}>{occupied.has(t) ? 'محجوز' : 'متاح'}</span></div>)}</div><div className="availability-legend"><span className="legend-free" /> متاح <span className="legend-busy" /> محجوز</div></section>
        <section className="panel full-span"><div className="section-heading"><div><span className="eyebrow">كل المواعيد</span><h3>الحجوزات المسجلة</h3></div><span className="count-pill">{bookings.length} حجز</span></div>{bookings.length ? <BookingList bookings={bookings} onCancel={cancelBooking} /> : <p className="muted">لسه ما في حجوزات مسجلة.</p>}</section>
      </div>}

      {tab === 'teams' && <div className="page-content two-column teams-layout">
        <section className="panel"><div className="section-heading"><div><span className="eyebrow">فريق جديد</span><h3>أضف فريقك</h3></div><span className="panel-symbol">♙</span></div><form className="form-stack" onSubmit={addTeam}><label>اسم الفريق<input value={newTeam.name} onChange={e => setNewTeam({...newTeam, name:e.target.value})} placeholder="مثال: فريق الأصدقاء" required /></label><label>اسم الكابتن<input value={newTeam.captain} onChange={e => setNewTeam({...newTeam, captain:e.target.value})} placeholder="اسم الكابتن" required /></label><label>رقم تلفون الكابتن<input type="tel" inputMode="tel" autoComplete="tel" value={newTeam.phone} onChange={e => setNewTeam({...newTeam, phone:e.target.value})} placeholder="مثال: 09XXXXXXXX أو +249..." minLength={9} maxLength={18} required /></label><small className="field-hint">رقم شغال ونتواصل معاك عليه لتأكيد الحجز.</small><label>أسماء اللاعبين<textarea rows="5" value={newTeam.players} onChange={e => setNewTeam({...newTeam, players:e.target.value})} placeholder="أكتب أسماء اللاعبين، كل اسم في سطر أو افصل بينهم بفاصلة." /></label><small className="field-hint">أضف كل لاعبي الفريق بدون حد لعدد الأسماء.</small><button className="button button-primary full-width">احفظ الفريق</button></form></section>
        <section className="panel"><div className="section-heading"><div><span className="eyebrow">قائمة الفرق</span><h3>الفرق الموجودة</h3></div><span className="count-pill">{teams.length} فريق</span></div><div className="team-list">{teams.map(team => <article className="team-card" key={team.id}><div className="team-avatar">{team.name.slice(0,1)}</div><div className="team-info"><strong>{team.name}</strong><small>الكابتن: {team.captain}</small>{team.phone && <small dir="ltr" style={{textAlign:'right'}}>تلفون الكابتن: {team.phone}</small>}<div className="player-chips">{team.players.length ? team.players.map((p,i) => <span key={i}>{p}</span>) : <span>لم تتم إضافة اللاعبين بعد</span>}</div></div><button className="delete-button" title="حذف الفريق" onClick={() => { if (window.confirm('متأكد داير تحذف الفريق؟')) setTeams(current => current.filter(t => t.id !== team.id)); }}>×</button></article>)}</div></section>
      </div>}
      <footer className="footer"><span>الثغر · إدارة حجوزات الخماسيات</span><span>نسخة أولية — البيانات محفوظة في الجهاز ده بس</span></footer>
    </main>
  </div>;
}

function BookingList({ bookings, onCancel }) {
  return <div className="booking-list">{bookings.map(b => <article className="booking-row" key={b.id}><div className="booking-datebox"><strong>{b.time}</strong><small>{formatDate(b.date)}</small></div><div className="booking-detail"><strong>{b.teamName}</strong><small>{b.contact ? 'للتواصل: ' + b.contact : 'حجز ملعب الخماسيات'}</small></div><span className="booking-status">مؤكد</span><button className="delete-button" title="إلغاء الحجز" onClick={() => onCancel(b.id)}>×</button></article>)}</div>;
}
