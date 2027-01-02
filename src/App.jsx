import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import { getBrowserFingerprint } from './lib/browserFingerprint';

const PROFILE_KEY = 'khomasiat-player-profile';
const readProfile = () => { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; } };
const TIMES = Array.from({ length: 19 }, (_, index) => `${String(index + 5).padStart(2, '0')}:00`);
const today = () => { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
const formatDate = value => new Date(value + 'T12:00:00').toLocaleDateString('ar-SD',{weekday:'long',day:'numeric',month:'long'});

function GoalLoader({label='جاري التحميل...'}) {
 return <div className="goal-loader" role="status" aria-label={label}><svg viewBox="0 0 220 132" aria-hidden="true"><path className="goal-net" d="M153 24h48v88h-48z M153 42h48 M153 60h48 M153 78h48 M169 24v88 M185 24v88"/><path className="goal-line" d="M10 112H210"/><circle className="goal-ball" cx="25" cy="101" r="7"/><g className="goalkeeper"><circle cx="172" cy="61" r="7"/><path d="M169 69l-10 18 17 7 9-17 M163 78l-15-9 M178 78l14-10 M166 92l-12 15 M177 94l12 11"/></g><path className="ball-trail" d="M27 98Q95 2 176 36"/></svg><span>{label}</span></div>;
}

export default function App() {
 const [page,setPage]=useState('home');
 const [profile,setProfile]=useState(readProfile);
 const [loginOpen,setLoginOpen]=useState(!readProfile());
 const [loginForm,setLoginForm]=useState(()=>readProfile()||{name:'',phone:''});
 const [loginError,setLoginError]=useState('');
 const [teams,setTeams]=useState([]);
 const [bookings,setBookings]=useState([]);
 const [notice,setNotice]=useState('');
 const [date,setDate]=useState(today());
 const [time,setTime]=useState('');
 const [teamId,setTeamId]=useState('');
 const [contact,setContact]=useState('');
 const [newTeam,setNewTeam]=useState({name:'',captain:'',phone:'',players:''});
 const [confirmed,setConfirmed]=useState(null);
 const [loadingTeams,setLoadingTeams]=useState(true);
 const [loadingSlots,setLoadingSlots]=useState(true);
 const [dataError,setDataError]=useState('');
 const [profile,setProfile]=useState(null);
 const [welcomeName,setWelcomeName]=useState('');
 const [welcomePhone,setWelcomePhone]=useState('');
 const [welcomeError,setWelcomeError]=useState('');
 const [savingProfile,setSavingProfile]=useState(false);

 useEffect(()=>{
  try {
   const saved=localStorage.getItem('khomasiat.profile');
   if(saved){
    const parsed=JSON.parse(saved);
    if(parsed?.name && parsed?.phone) setProfile(parsed);
   }
  } catch(error) {
   console.warn('Could not restore the local player profile.',error);
  }
 },[]);

 useEffect(()=>{
  if(!supabase){setLoadingTeams(false);setDataError('الخدمة غير متاحة حالياً. حاول تحدّث الصفحة بعد شوية.');return;}
  let active=true;
  supabase.from('teams').select('id,name,captain,phone,players').order('created_at',{ascending:true})
   .then(({data,error})=>{
    if(!active)return;
    if(error){setDataError('ما قدرنا نحمّل الفرق. حاول تحدّث الصفحة.');console.error(error);}
    else setTeams(data||[]);
    setLoadingTeams(false);
   });
  return ()=>{active=false;};
 },[]);

 useEffect(()=>{
  if(!supabase)return;
  let active=true;
  setLoadingSlots(true);
  setBookings([]);
  supabase.from('bookings').select('booking_date,time_slot').eq('booking_date',date)
   .then(({data,error})=>{
    if(!active)return;
    if(error){console.error(error);setNotice('ما قدرنا نتحقق من الأزمنة المتاحة. حاول مرة تانية.');}
    else setBookings(data||[]);
    setLoadingSlots(false);
   });
  return ()=>{active=false;};
 },[date]);

 useEffect(()=>{
  if(!supabase)return;
  const channel=supabase.channel('public-booking-availability')
   .on('postgres_changes',{event:'*',schema:'public',table:'bookings'},payload=>{
    const changedDate=payload.new?.booking_date||payload.old?.booking_date;
    if(changedDate!==date)return;
    supabase.from('bookings').select('booking_date,time_slot').eq('booking_date',date)
     .then(({data,error})=>{if(!error)setBookings(data||[]);});
   }).subscribe();
  return ()=>{supabase.removeChannel(channel);};
 },[date]);

 const occupied=useMemo(()=>new Set(bookings.map(b=>b.time_slot)),[bookings]);
 const available=useMemo(()=>TIMES.filter(t=>!occupied.has(t)),[occupied]);
 const selectedTeam=teams.find(t=>String(t.id)===String(teamId));

 useEffect(()=>{if(!available.includes(time))setTime(available[0]||'');},[available,time]);

 function openBooking(id=''){
  setTeamId(id?String(id):(teams[0]?String(teams[0].id):''));
  setDate(today());setTime('');setNotice('');setPage('booking');
 }
 async function saveTeam(e){
  e.preventDefault();
  const name=newTeam.name.trim(),captain=newTeam.captain.trim(),phone=newTeam.phone.trim();
  if(!name||!captain||!phone)return setNotice('أكتب اسم الفريق واسم الكابتن ورقم تلفونه.');
  if(!/^[+0-9()\s-]{9,18}$/.test(phone))return setNotice('راجع رقم تلفون الكابتن وأكتبه بصورة صحيحة.');
  const players=newTeam.players.split(/[،,\n]/).map(x=>x.trim()).filter(Boolean);
  setNotice('');
  const {data,error}=await supabase.from('teams').insert({name,captain,phone,players}).select('id,name,captain,phone,players').single();
  if(error){console.error(error);setNotice('ما قدرنا نسجّل الفريق. راجع البيانات وحاول تاني.');return;}
  setTeams(v=>[...v,data]);
  setTeamId(String(data.id));
  setNewTeam({name:'',captain:'',phone:'',players:''});
  setDate(today());setTime('');setNotice('تمام، الفريق اتضاف. اختار الزمن المناسب.');setPage('booking');
 }
 async function submitBooking(e){
  e.preventDefault();
  if(!selectedTeam)return setNotice('اختار فريقك أول.');
  if(!time)return setNotice('مافي أزمنة متاحة في اليوم ده. جرّب يوم تاني.');
  if(occupied.has(time))return setNotice('الزمن ده اتحجز قبل شوية، اختار زمن تاني.');
  setNotice('');
  const {error}=await supabase.from('bookings').insert({
   team_id:selectedTeam.id,booking_date:date,time_slot:time,contact_phone:contact.trim()||null
  });
  if(error){
   console.error(error);
   if(error.code==='23505'){
    setNotice('الزمن ده اتحجز قبل شوية، اختار زمن تاني.');
    const {data}=await supabase.from('bookings').select('booking_date,time_slot').eq('booking_date',date);
    if(data)setBookings(data);
   }else setNotice('ما قدرنا نأكد الحجز. حاول تاني بعد شوية.');
   return;
  }
  const booking={id:Date.now(),date,time,teamId:selectedTeam.id,teamName:selectedTeam.name,captain:selectedTeam.captain,captainPhone:selectedTeam.phone||'',contact:contact.trim(),status:'confirmed'};
  setBookings(v=>[...v,{booking_date:date,time_slot:time}]);
  setConfirmed(booking);setContact('');setNotice('');setPage('confirmation');
 }
 async function saveWelcomeProfile(e){
  e.preventDefault();
  const name=welcomeName.trim(),phone=welcomePhone.trim();
  if(!name)return setWelcomeError('أكتب اسمك عشان نرحّب بيك.');
  if(!/^[+0-9()\\s-]{9,18}$/.test(phone))return setWelcomeError('راجع رقم تلفونك وأكتبه بصورة صحيحة.');
  setSavingProfile(true);setWelcomeError('');
  let fingerprint='';
  try { fingerprint=await getBrowserFingerprint(); } catch(error) { console.warn('Fingerprint unavailable.',error); }
  const nextProfile={name,phone,avatarId:'black-bald',fingerprint};
  try {
   localStorage.setItem('khomasiat.profile',JSON.stringify(nextProfile));
   setProfile(nextProfile);
  } catch(error) {
   setWelcomeError('ما قدرنا نحفظ بياناتك في الجهاز. جرّب تاني.');
  } finally { setSavingProfile(false); }
 }
 function home(){setNotice('');setPage('home');}
 function saveProfile(e){e.preventDefault();const name=loginForm.name.trim(),phone=loginForm.phone.trim();if(name.length<2){setLoginError('أكتب اسمك عشان نرحّب بيك.');return;}if(!/^[+0-9()\\s-]{9,18}$/.test(phone)){setLoginError('أكتب رقم تلفون صحيح.');return;}const next={name,phone};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next));}catch(error){console.error(error);}setProfile(next);setLoginError('');setLoginOpen(false);}
 function editProfile(){setLoginForm(profile||{name:'',phone:''});setLoginError('');setLoginOpen(true);}

 return <div className="public-app" dir="rtl">
  <header className="public-header"><button className="public-brand" onClick={home} aria-label="الرئيسية"><span className="brand-mark" aria-hidden="true">⚽</span><span><strong>حجز خماسيات</strong></span></button><div className="header-actions"><button className="header-link" onClick={()=>setPage('teams')}>الفرق الموجودة</button><button className="profile-chip" onClick={editProfile}>{profile?.name ? 'أهلاً، '+profile.name : 'دخول / تسجيل'}</button></div></header>
  <main className="public-main">
   {!profile&&<div className="welcome-modal-backdrop">
    <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
     <div className="welcome-modal-art"><GoalLoader label="الكورة بتناديك..."/></div>
     <span className="welcome-modal-kicker">حجز خماسيات · أهلاً وسهلاً</span>
     <h1 id="welcome-title">يا مرحب بيك في الملعب! 👋</h1>
     <p className="welcome-modal-copy">خلينا نتعرّف عليك. أدخل اسمك ورقم تلفونك ونجهّزك للكورة.</p>
     <form className="welcome-login-form" onSubmit={saveWelcomeProfile}>
      <label>اسمك<input value={welcomeName} onChange={e=>setWelcomeName(e.target.value)} placeholder="أكتب اسمك" autoComplete="name" autoFocus required maxLength={60}/></label>
      <label>رقم تلفونك<input type="tel" inputMode="tel" value={welcomePhone} onChange={e=>setWelcomePhone(e.target.value)} placeholder="09XXXXXXXX أو +249..." autoComplete="tel" minLength={9} maxLength={18} required/></label>
      {welcomeError&&<p className="welcome-login-error" role="alert">{welcomeError}</p>}
      <button className="button button-primary full-width" type="submit" disabled={savingProfile}>{savingProfile?'لحظة واحدة...':'يلا نبدأ الكورة'} <span>←</span></button>
     </form>
     <small className="welcome-modal-note">خطوة بسيطة، ومافي كلمة مرور.</small>
    </section>
   </div>}
   {(notice||dataError)&&<div className="notice" role="status"><span>{notice||dataError}</span><button onClick={()=>{setNotice('');setDataError('');}} aria-label="إغلاق">×</button></div>}
   {page==='home'&&<div className="public-page">
    <section className="public-hero"><div className="public-hero-copy"><span className="welcome-kicker">يا مرحب بيك {profile?.name ? profile.name+' 👋' : '👋'}</span><h1>جاهز للكورة؟</h1><p>احجز زمنك وتعال ألعب.</p></div></section>
    <section className="journey-options"><article className="journey-card"><span className="journey-icon">⚽</span><div><h2>عندك فريق ومسجّل معانا؟</h2><p>أختار فريقك واحجز الزمن المناسب.</p></div><button className="button button-primary" onClick={()=>openBooking()}>احجز لفريقك <span>←</span></button></article>
    <article className="journey-card"><span className="journey-icon">＋</span><div><h2>أول مرة تزورنا؟</h2><p>شوف الفرق الموجودة أو سجّل فريقك الجديد.</p></div><button className="button button-outline" onClick={()=>setPage('teams')}>استكشف الفرق <span>←</span></button></article></section>
    <p className="hours-note">مواعيد اللعب: من ٥ صباحاً إلى ١١ مساءً</p></div>}
   {page==='teams'&&<div className="public-page narrow-page"><button className="back-link" onClick={home}>→ الرئيسية</button><div className="page-intro"><span className="eyebrow">أهلاً بيك في خماسيات</span><h1>الفرق الموجودة</h1><p>شوف الفرق المسجّلة، ولو داير تكوّن فريقك سجّله هنا.</p></div>
    {loadingTeams?<GoalLoader label="جاري تحميل الفرق..." />:teams.length?<div className="public-team-list">{teams.map(t=><article className="public-team-card" key={t.id}><div className="team-avatar">{t.name.slice(0,1)}</div><div className="team-info"><strong>{t.name}</strong><small>الكابتن: {t.captain}</small>{t.phone&&<a className="captain-phone" href={'tel:'+t.phone} dir="ltr">{t.phone}</a>}<div className="player-chips">{t.players?.length?t.players.map((p,i)=><span key={i}>{p}</span>):<span>لم تتم إضافة اللاعبين بعد</span>}</div></div></article>)}</div>:<div className="empty-state"><strong>لسه ما في فرق مسجّلة</strong><p>كون فريقك وسجّله عشان تبدأ.</p></div>}
    <div className="page-action"><button className="button button-primary full-width" onClick={()=>{setNotice('');setPage('register');}}>سجّل فريقك</button><button className="text-button" onClick={()=>openBooking()}>عندك فريق مسجّل؟ احجز مباشرة</button></div></div>}
   {page==='register'&&<div className="public-page narrow-page"><button className="back-link" onClick={()=>setPage('teams')}>→ الفرق الموجودة</button><div className="page-intro"><span className="eyebrow">فريق جديد</span><h1>سجّل فريقك</h1><p>أدخل بيانات الفريق والكابتن، وبعدها تقدر تحجز الزمن المناسب مباشرة.</p></div>
    <form className="panel public-form" onSubmit={saveTeam}><label>اسم الفريق<input value={newTeam.name} onChange={e=>setNewTeam({...newTeam,name:e.target.value})} placeholder="مثال: فريق الأصدقاء" required/></label><label>اسم الكابتن<input value={newTeam.captain} onChange={e=>setNewTeam({...newTeam,captain:e.target.value})} placeholder="اسم الكابتن" required/></label><label>رقم تلفون الكابتن<input type="tel" inputMode="tel" autoComplete="tel" value={newTeam.phone} onChange={e=>setNewTeam({...newTeam,phone:e.target.value})} placeholder="مثال: 09XXXXXXXX أو +249..." minLength={9} maxLength={18} required/></label><small className="field-hint">رقم شغال عشان نتواصل مع الكابتن بخصوص الحجز.</small><label>أسماء اللاعبين <span className="optional-label">اختياري</span><textarea rows="4" value={newTeam.players} onChange={e=>setNewTeam({...newTeam,players:e.target.value})} placeholder="أكتب كل اسم في سطر أو افصل بينهم بفاصلة."/></label><small className="field-hint">أضف أسماء اللاعبين، بدون حد لعددهم.</small><button className="button button-primary full-width" type="submit">احفظ الفريق وواصل للحجز <span>←</span></button></form></div>}
   {page==='booking'&&<div className="public-page narrow-page"><button className="back-link" onClick={home}>→ الرئيسية</button><div className="page-intro"><span className="eyebrow">حجز زمن الملعب</span><h1>احجز لفريقك</h1><p>اختار فريقك واليوم والزمن المتاح.</p></div>
    {!loadingTeams&&!teams.length?<div className="empty-state"><strong>مافي فرق مسجّلة لسه</strong><p>سجّل فريقك أول عشان تقدر تحجز.</p><button className="button button-primary" onClick={()=>setPage('register')}>سجّل فريقك</button></div>:<form className="panel public-form" onSubmit={submitBooking}><label>الفريق<select value={teamId} onChange={e=>setTeamId(e.target.value)} required><option value="" disabled>اختار فريقك</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>اليوم<input type="date" min={today()} value={date} onChange={e=>setDate(e.target.value)} required/></label><div className="field-label">اختار الزمن</div><div className="time-grid">{TIMES.map(t=><button type="button" key={t} disabled={loadingSlots||occupied.has(t)} className={time===t?'time-option selected':'time-option'} onClick={()=>setTime(t)}>{t}{occupied.has(t)&&<small>محجوز</small>}</button>)}</div>{!loadingSlots&&!available.length&&<p className="inline-help">كل الأزمنة محجوزة في اليوم ده. اختار يوم تاني.</p>}{loadingSlots&&<GoalLoader label="جاري التحقق من الأزمنة..." />}<label>رقم تلفون للتواصل <span className="optional-label">اختياري</span><input type="tel" inputMode="tel" value={contact} onChange={e=>setContact(e.target.value)} placeholder="رقم نتواصل معاك عليه"/></label>
    {selectedTeam&&<div className="booking-summary"><span>ملخص الحجز</span><strong>{selectedTeam.name}</strong><small>{formatDate(date)} · {time||'اختار الزمن'}</small><small>الكابتن: {selectedTeam.captain}{selectedTeam.phone?' · '+selectedTeam.phone:''}</small></div>}
    <button className="button button-primary full-width" type="submit" disabled={!selectedTeam||!time||!available.length||loadingSlots}>أكد الحجز <span>←</span></button></form>}</div>}
   {page==='confirmation'&&confirmed&&<div className="public-page narrow-page confirmation-page"><div className="confirmation-mark">✓</div><span className="eyebrow">تم تسجيل الحجز</span><h1>تمام، حجز فريقك اتسجّل.</h1><p>مستنينكم. دي تفاصيل حجزكم:</p><div className="panel confirmation-details"><div><small>الفريق</small><strong>{confirmed.teamName}</strong></div><div><small>اليوم</small><strong>{formatDate(confirmed.date)}</strong></div><div><small>الزمن</small><strong dir="ltr">{confirmed.time}</strong></div></div><button className="button button-primary full-width" onClick={home}>العودة للرئيسية</button><button className="text-button" onClick={()=>openBooking(confirmed.teamId)}>احجز زمن تاني لنفس الفريق</button></div>}
  </main>
  {loginOpen&&<div className="welcome-overlay" role="presentation"><section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title" dir="rtl"><button className="welcome-close" type="button" onClick={()=>{if(profile)setLoginOpen(false);}} aria-label="إغلاق" disabled={!profile}>×</button><div className="welcome-animation"><GoalLoader label=""/><span className="football-spark spark-one">✦</span><span className="football-spark spark-two">✦</span></div><div className="welcome-modal-copy"><span className="eyebrow">حجز خماسيات</span><h2 id="welcome-title">{profile?'تعديل بياناتك':'يا مرحب بيك في خماسيات! 👋'}</h2><p>{profile?'حدّث اسمك ورقم تلفونك.':'قبل ما نبدأ، خلّينا نتعرّف عليك. أدخل اسمك ورقم تلفونك.'}</p></div><form className="welcome-login-form" onSubmit={saveProfile}><label>اسمك<input autoFocus value={loginForm.name} onChange={e=>setLoginForm({...loginForm,name:e.target.value})} placeholder="أكتب اسمك" autoComplete="name" maxLength={60} required/></label><label>رقم تلفونك<input type="tel" inputMode="tel" value={loginForm.phone} onChange={e=>setLoginForm({...loginForm,phone:e.target.value})} placeholder="09XXXXXXXX أو +249..." autoComplete="tel" minLength={9} maxLength={18} required/></label>{loginError&&<p className="login-error" role="alert">{loginError}</p>}<button className="button button-primary full-width" type="submit">{profile?'حفظ التعديلات':'يلا نبدأ'} <span>←</span></button></form><small className="welcome-modal-footnote">خطوة بسيطة ونكون جاهزين للكورة ⚽</small></section></div>}
  <footer className="public-footer"><span>حجز خماسيات</span></footer>
 </div>;
}
