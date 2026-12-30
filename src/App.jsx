import React, { useEffect, useMemo, useState } from 'react';

const TIMES = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
const today = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const formatDate = (value) => new Date(value + 'T12:00:00').toLocaleDateString('ar-SD', { weekday: 'long', day: 'numeric', month: 'long' });
const formatTime = (value) => {
  const [hour, minute] = value.split(':').map(Number);
  return `${hour > 12 ? hour - 12 : hour === 0 ? 12 : hour}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'م' : 'ص'}`;
};

export default function App() {
  const [view, setView] = useState('home');
  const [bookings, setBookings] = useState(() => read('thaghr-bookings', []));
  const [teams, setTeams] = useState(() => read('thaghr-teams', [
    { id: 1, name: 'فريق الأصدقاء', captain: 'محمد', phone: '', players: ['محمد', 'أحمد', 'عمر', 'خالد', 'مصعب'] },
    { id: 2, name: 'فريق الحي', captain: 'عبدالله', phone: '', players: ['عبدالله', 'يوسف', 'حسن', 'علي', 'طارق'] }
  ]));
  const [notice, setNotice] = useState('');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState('');
  const [teamId, setTeamId] = useState('');
  const [newTeam, setNewTeam] = useState({ name: '', captain: '', phone: '', players: '' });
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => localStorage.setItem('thaghr-bookings', JSON.stringify(bookings)), [bookings]);
  useEffect(() => localStorage.setItem('thaghr-teams', JSON.stringify(teams)), [teams]);

  const occupied = useMemo(
    () => new Set(bookings.filter(b => b.date === date).map(b => b.time)),
    [bookings, date]
  );
  const selectedTeam = teams.find(team => String(team.id) === String(teamId));

  function openBooking(preselectedTeamId = '') {
    setTeamId(String(preselectedTeamId || ''));
    setDate(today());
    const takenToday = new Set(bookings.filter(b => b.date === today()).map(b => b.time));
    setTime(TIMES.find(slot => !takenToday.has(slot)) || '');
    setNotice('');
    setView('booking');
  }

  function changeDate(nextDate) {
    setDate(nextDate);
    const taken = new Set(bookings.filter(b => b.date === nextDate).map(b => b.time));
    setTime(current => current && !taken.has(current) ? current : (TIMES.find(slot => !taken.has(slot)) || ''));
  }

  function addTeam(e) {
    e.preventDefault();
    const players = newTeam.players.split(/[،,\n]/).map(name => name.trim()).filter(Boolean);
    if (!newTeam.name.trim() || !newTeam.captain.trim() || !newTeam.phone.trim()) {
      setNotice('أكتب اسم الفريق واسم الكابتن ورقم تلفونه.');
      return;
    }
    const phone = newTeam.phone.trim();
    if (!/^[+0-9()\s-]{9,18}$/.test(phone)) {
      setNotice('راجع رقم تلفون الكابتن وأكتبه بصورة صحيحة.');
      return;
    }
    const team = {
      id: Date.now(),
      name: newTeam.name.trim(),
      captain: newTeam.captain.trim(),
      phone,
      players
    };
    setTeams(current => [...current, team]);
    setNewTeam({ name: '', captain: '', phone: '', players: '' });
    setTeamId(String(team.id));
    openBooking(team.id);
    setNotice('تمام، الفريق اتضاف. اختار الزمن المناسب.');
  }

  function createBooking(e) {
    e.preventDefault();
    const team = teams.find(item => String(item.id) === String(teamId));
    if (!team) {
      setNotice('اختار فريقك أول.');
      return;
    }
    if (!date || date < today()) {
      setNotice('اختار اليوم أو يوم جاي.');
      return;
    }
    if (!time || !TIMES.includes(time)) {
      setNotice('اختار الزمن المناسب.');
      return;
    }
    const latestOccupied = bookings.some(item => item.date === date && item.time === time);
    if (latestOccupied) {
      setNotice('الزمن ده اتحجز، اختار زمن تاني.');
      setTime('');
      return;
    }
    const booking = {
      id: Date.now(),
      date,
      time,
      teamId: team.id,
      teamName: team.name,
      captain: team.captain,
      captainPhone: team.phone || '',
      status: 'confirmed'
    };
    setBookings(current => [...current, booking].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)));
    setConfirmation(booking);
    setNotice('');
    setView('confirmation');
  }

  function backHome() {
    setNotice('');
    setView('home');
  }

  return <div className="visitor-app" dir="rtl">
    <header className="visitor-header">
      <button className="visitor-brand" onClick={backHome} aria-label="العودة للرئيسية">
        <span className="visitor-brand-mark">ث</span>
        <span><strong>ملعب الثغر</strong><small>شندي</small></span>
      </button>
      <button className="header-link" onClick={() => setView('teams')}>الفرق المسجلة</button>
    </header>

    <main className="visitor-main">
      {notice && <div className="visitor-notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="إغلاق">×</button></div>}

      {view === 'home' && <div className="visitor-home">
        <section className="visitor-hero">
          <div className="visitor-hero-copy">
            <span className="visitor-eyebrow">يا مرحب بيك في ملعب الثغر</span>
            <h1>جاهز للكورة؟</h1>
            <p>احجز زمنك وتعال ألعب.</p>
          </div>
          <div className="visitor-hero-image" role="img" aria-label="ملعب كرة قدم خماسي" />
        </section>

        <section className="journey-choices" aria-label="اختار طريقة الحجز">
          <article className="journey-card journey-returning">
            <span className="journey-icon">⚽</span>
            <div><span className="visitor-eyebrow">فريقك مسجّل</span><h2>عندك فريق ومسجّل معانا؟</h2><p>أختار فريقك واحجز الزمن المناسب.</p></div>
            <button className="visitor-button primary" onClick={() => openBooking()}>احجز لفريقك <span>←</span></button>
          </article>
          <article className="journey-card">
            <span className="journey-icon">👋</span>
            <div><span className="visitor-eyebrow">أول مرة تزورنا؟</span><h2>استكشف الفرق</h2><p>شوف الفرق الموجودة أو سجّل فريقك الجديد.</p></div>
            <button className="visitor-button secondary" onClick={() => setView('teams')}>استكشف الفرق <span>←</span></button>
          </article>
        </section>

        <div className="visitor-hours"><span>◷</span> مواعيد اللعب <strong>٥ مساءً – ١١ مساءً</strong></div>
      </div>}

      {view === 'teams' && <section className="visitor-section">
        <div className="visitor-page-heading"><div><span className="visitor-eyebrow">مجتمع الملعب</span><h1>الفرق المسجلة</h1><p>شوف الفرق الموجودة، ولو داير تسجّل فريقك الباب مفتوح.</p></div><button className="visitor-button primary" onClick={() => { setNotice(''); setView('register'); }}>سجّل فريقك <span>←</span></button></div>
        {teams.length ? <div className="visitor-team-grid">{teams.map(team => <article className="visitor-team-card" key={team.id}>
          <div className="visitor-team-avatar">{team.name.slice(0, 1)}</div>
          <div className="visitor-team-details"><h2>{team.name}</h2><p>الكابتن: {team.captain}</p>{team.phone ? <a href={`tel:${team.phone.replace(/[^+0-9]/g, '')}`} dir="ltr" className="captain-phone">☎ {team.phone}</a> : <small className="team-no-phone">رقم التواصل غير متوفر</small>}
          {team.players?.length > 0 && <div className="visitor-player-count">{team.players.length} لاعب</div>}</div>
        </article>)}</div> : <div className="visitor-empty"><span>⚽</span><h2>لسه ما في فرق مسجلة</h2><p>سجّل فريقك وابدأ أول خطوة.</p><button className="visitor-button primary" onClick={() => setView('register')}>سجّل فريقك</button></div>}
        <button className="back-link" onClick={backHome}>→ الرجوع للرئيسية</button>
      </section>}

      {view === 'register' && <section className="visitor-form-wrap">
        <button className="back-link" onClick={() => setView('teams')}>→ الرجوع للفرق</button>
        <div className="visitor-form-heading"><span className="visitor-eyebrow">فريق جديد</span><h1>سجّل فريقك</h1><p>أدخل بيانات الكابتن والفريق، وبعدها بتحجز زمنك مباشرة.</p></div>
        <form className="visitor-form" onSubmit={addTeam}>
          <label>اسم الفريق<input value={newTeam.name} onChange={e => setNewTeam({ ...newTeam, name: e.target.value })} placeholder="مثال: فريق الأصدقاء" required /></label>
          <label>اسم الكابتن<input value={newTeam.captain} onChange={e => setNewTeam({ ...newTeam, captain: e.target.value })} placeholder="اسم المسؤول / الكابتن" required /></label>
          <label>رقم تلفون الكابتن<input type="tel" inputMode="tel" autoComplete="tel" value={newTeam.phone} onChange={e => setNewTeam({ ...newTeam, phone: e.target.value })} placeholder="مثال: 09XXXXXXXX أو +249..." minLength={9} maxLength={18} required /><small>رقم شغال عشان نتواصل معاك بخصوص الحجز.</small></label>
          <label>أسماء اللاعبين <span className="optional-label">اختياري</span><textarea rows="4" value={newTeam.players} onChange={e => setNewTeam({ ...newTeam, players: e.target.value })} placeholder="أكتب الأسماء، كل اسم في سطر أو افصل بينهم بفاصلة." /></label>
          <button className="visitor-button primary full" type="submit">احفظ الفريق واحجز زمن <span>←</span></button>
        </form>
      </section>}

      {view === 'booking' && <section className="visitor-form-wrap booking-flow">
        <button className="back-link" onClick={backHome}>→ الرجوع للرئيسية</button>
        <div className="visitor-form-heading"><span className="visitor-eyebrow">حجز جديد</span><h1>احجز زمن لفريقك</h1><p>اختار فريقك واليوم والزمن المناسب.</p></div>
        {!teams.length ? <div className="visitor-empty"><h2>ما عندك فريق مسجّل لسه</h2><p>سجّل فريقك أول وبعدها كمل الحجز.</p><button className="visitor-button primary" onClick={() => setView('register')}>سجّل فريقك</button></div> : <form className="visitor-form" onSubmit={createBooking}>
          <label>الفريق<select value={teamId} onChange={e => setTeamId(e.target.value)} required><option value="">اختار فريقك</option>{teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}</select></label>
          <label>اليوم<input type="date" min={today()} value={date} onChange={e => changeDate(e.target.value)} required /></label>
          <fieldset className="slot-fieldset"><legend>اختار الزمن</legend><div className="visitor-time-grid">{TIMES.map(slot => <button type="button" key={slot} disabled={occupied.has(slot)} className={time === slot ? 'visitor-time selected' : 'visitor-time'} onClick={() => setTime(slot)}><strong>{formatTime(slot)}</strong><small>{occupied.has(slot) ? 'محجوز' : 'متاح'}</small></button>)}</div></fieldset>
          {selectedTeam && <div className="visitor-booking-summary"><span>ملخص الحجز</span><strong>{selectedTeam.name}</strong><p>{formatDate(date)} · {time ? formatTime(time) : 'ما اخترت زمن'}</p><small>الكابتن: {selectedTeam.captain}{selectedTeam.phone ? ` · ${selectedTeam.phone}` : ''}</small></div>}
          <button className="visitor-button primary full" type="submit" disabled={!selectedTeam || !time}>راجع وأكد الحجز <span>←</span></button>
        </form>}
      </section>}

      {view === 'confirmation' && confirmation && <section className="visitor-confirmation">
        <div className="confirmation-mark">✓</div><span className="visitor-eyebrow">تم تسجيل الحجز</span><h1>تمام، حجز فريقك اتسجّل.</h1><p>مستنينكم في ملعب الثغر!</p>
        <div className="confirmation-details"><div><small>الفريق</small><strong>{confirmation.teamName}</strong></div><div><small>اليوم</small><strong>{formatDate(confirmation.date)}</strong></div><div><small>الزمن</small><strong>{formatTime(confirmation.time)}</strong></div></div>
        <button className="visitor-button primary full" onClick={backHome}>الرجوع للرئيسية</button>
      </section>}
    </main>
    <footer className="visitor-footer"><span>ملعب الثغر · شندي</span><span>نسخة أولية — البيانات محفوظة في الجهاز ده بس</span></footer>
  </div>;
}
