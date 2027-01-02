import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import { getBrowserFingerprint } from './lib/browserFingerprint';
import AvatarPicker, { PlayerAvatar } from './components/AvatarPicker';

const PROFILE_KEY = 'khomasiat-player-profile';
const readProfile = () => { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; } };
const TIMES = Array.from({ length: 19 }, (_, index) => `${String(index + 5).padStart(2, '0')}:00`);
const today = () => { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
const formatDate = value => new Date(value + 'T12:00:00').toLocaleDateString('ar-SD',{weekday:'long',day:'numeric',month:'long'});

function GoalLoader({label='جاري التحميل...'}) {
 return <div className="goal-loader" role="status" aria-label={label}>
  <div className="pitch-scene" aria-hidden="true"><div className="pitch-glow"/><div className="pitch"><i className="pitch-half"/><i className="pitch-circle"/><i className="pitch-box pitch-box-left"/><i className="pitch-box pitch-box-right"/><i className="pitch-goal pitch-goal-left"/><i className="pitch-goal pitch-goal-right"/></div><div className="stadium-ball"><span/></div><div className="ball-shadow"/></div>
  {label&&<span className="goal-loader-label">{label}</span>}
 </div>;
}

export default function App() {
 const [page,setPage]=useState('home');
 const [profile,setProfile]=useState(readProfile);
 const [loginOpen,setLoginOpen]=useState(!readProfile());
 const [loginForm,setLoginForm]=useState(()=>readProfile()||{name:'',phone:'',avatarId:'black-bald'});
 const [loginStep,setLoginStep]=useState('details');
 const [loginError,setLoginError]=useState('');
 const [teams,setTeams]=useState([]);
 const [teamSearch,setTeamSearch]=useState('');
 const [joinRequests,setJoinRequests]=useState([]);
 const [pendingJoinTeamId,setPendingJoinTeamId]=useState('');
 const [joiningTeamId,setJoiningTeamId]=useState('');
 const [bookings,setBookings]=useState([]);
 const [notice,setNotice]=useState('');
 const [date,setDate]=useState(today());
 const [time,setTime]=useState('');
 const [teamId,setTeamId]=useState('');
 const [contact,setContact]=useState('');
 const [newTeam,setNewTeam]=useState({name:'',captain:'',phone:'',players:['']});
 const [captainIsMe,setCaptainIsMe]=useState(false);
 const [confirmed,setConfirmed]=useState(null);
 const [loadingTeams,setLoadingTeams]=useState(true);
 const [loadingSlots,setLoadingSlots]=useState(true);
 const [dataError,setDataError]=useState('');

 useEffect(()=>{
  if(!supabase){setLoadingTeams(false);setDataError('الخدمة غير متاحة حالياً. حاول تحدّث الصفحة بعد شوية.');return;}
  let active=true;
  supabase.from('teams').select('id,name,captain,visibility,join_status,is_demo').eq('visibility','public').order('created_at',{ascending:true})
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
 const discoverableTeams=useMemo(()=>{
  const query=teamSearch.trim().toLocaleLowerCase();
  return teams.filter(t=>t.visibility==='public'&&(!query||t.name.toLocaleLowerCase().includes(query)));
 },[teams,teamSearch]);

 async function refreshJoinRequests(){
  if(!supabase)return;
  const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
  if(sessionError)throw sessionError;
  const user=sessionData.session?.user;
  if(!user){setJoinRequests([]);return;}
  const {data,error}=await supabase.from('team_join_requests')
   .select('id,team_id,player_name,status,created_at')
   .eq('player_id',user.id)
   .order('created_at',{ascending:false});
  if(error)throw error;
  setJoinRequests(data||[]);
 }

 useEffect(()=>{
  if(!supabase||!profile)return;
  let active=true;
  (async()=>{
   const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
   if(sessionError)throw sessionError;
   const user=sessionData.session?.user;
   if(!user)return;
   const {data,error}=await supabase.from('team_join_requests')
    .select('id,team_id,player_name,status,created_at')
    .eq('player_id',user.id)
    .order('created_at',{ascending:false});
   if(error)throw error;
   if(active)setJoinRequests(data||[]);
  })().catch(error=>console.error('Could not load player join requests.',error));
  return ()=>{active=false;};
 },[profile]);

 const requestForTeam=id=>joinRequests.find(request=>request.team_id===id);
 async function requestToJoin(teamIdToJoin,playerProfile=profile){
  const team=teams.find(item=>String(item.id)===String(teamIdToJoin));
  if(!team)return setNotice('الفريق ده ما متاح حالياً.');
  if(team.visibility!=='public'||team.join_status!=='open')return setNotice('الفريق حالياً ما بقبل طلبات انضمام.');
  if(!playerProfile?.name||!playerProfile?.phone){
   setPendingJoinTeamId(String(team.id));editProfile();
   setNotice('أكمل بياناتك أول عشان ترسل طلب الانضمام.');return;
  }
  setJoiningTeamId(String(team.id));setNotice('');
  try{
   let {data:sessionData,error:sessionError}=await supabase.auth.getSession();
   if(sessionError)throw sessionError;
   let user=sessionData.session?.user;
   if(!user){
    const {data,error}=await supabase.auth.signInAnonymously();
    if(error)throw error;
    user=data.user;
   }
   if(!user)throw new Error('تعذر إنشاء جلسة اللاعب.');
   const {error}=await supabase.from('team_join_requests').insert({
    team_id:team.id,player_id:user.id,player_name:playerProfile.name.trim(),player_phone:playerProfile.phone.trim()
   });
   if(error){
    if(error.code==='23505'){
     await refreshJoinRequests();
     setNotice('عندك طلب سابق للفريق ده، تابع حالته في طلبات الانضمام.');return;
    }
    throw error;
   }
   await refreshJoinRequests();
   setNotice('تم إرسال طلبك بنجاح. تقدر تتابع حالته هنا.');
  }catch(error){
   console.error('Could not submit team join request.',error);
   const message=String(error?.message||'');
   if(/anonymous|disabled|not enabled/i.test(message)){
    setNotice('خدمة طلبات الانضمام محتاجة تفعيل الدخول المجهول في إعدادات الحسابات بـ Supabase.');
   }else setNotice('ما قدرنا نرسل طلب الانضمام. حاول تاني بعد شوية.');
  }finally{setJoiningTeamId('');}
 }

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
  const players=newTeam.players.map(x=>x.trim()).filter(Boolean);
  setNotice('');
  const {data,error}=await supabase.from('teams').insert({name,captain,phone,players}).select('id,name,captain,visibility,join_status,is_demo').single();
  if(error){console.error(error);setNotice('ما قدرنا نسجّل الفريق. راجع البيانات وحاول تاني.');return;}
  setTeams(v=>[...v,data]);
  setTeamId(String(data.id));
  setNewTeam({name:'',captain:'',phone:'',players:['']});setCaptainIsMe(false);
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
  const booking={id:Date.now(),date,time,teamId:selectedTeam.id,teamName:selectedTeam.name,captain:selectedTeam.captain,contact:contact.trim(),status:'confirmed'};
  setBookings(v=>[...v,{booking_date:date,time_slot:time}]);
  setConfirmed(booking);setContact('');setNotice('');setPage('confirmation');
 }
 function home(){setNotice('');setPage('home');}
 async function saveProfile(e){
  e.preventDefault();
  if(loginStep==='details'){
   const name=loginForm.name.trim(),phone=loginForm.phone.trim();
   if(name.length<2){setLoginError('أكتب اسمك عشان نرحّب بيك.');return;}
   if(!/^[+0-9()\\s-]{9,18}$/.test(phone)){setLoginError('أكتب رقم تلفون صحيح.');return;}
   setLoginError('');setLoginStep('avatar');return;
  }
  const name=loginForm.name.trim(),phone=loginForm.phone.trim();
  setLoginError('');
  let fingerprint=profile?.fingerprint||'';
  if(!fingerprint){try{fingerprint=await getBrowserFingerprint();}catch(error){console.warn('Fingerprint unavailable.',error);}}
  const next={...profile,name,phone,avatarId:loginForm.avatarId||profile?.avatarId||'black-bald',fingerprint};
  try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next));}catch(error){console.error(error);}
  setProfile(next);setLoginOpen(false);
  if(pendingJoinTeamId){const targetTeamId=pendingJoinTeamId;setPendingJoinTeamId('');await requestToJoin(targetTeamId,next);}
 }
  function editProfile(){setLoginForm(profile?{...profile,avatarId:profile.avatarId||'black-bald'}:{name:'',phone:'',avatarId:'black-bald'});setLoginError('');setLoginStep('details');setLoginOpen(true);}

 return <div className="public-app" dir="rtl">
  <header className="public-header"><button className="public-brand" onClick={home} aria-label="الرئيسية"><span className="brand-mark" aria-hidden="true">⚽</span><span><strong>حجز خماسيات</strong></span></button><div className="header-actions"><button className="header-link" onClick={()=>setPage('teams')}>الفرق الموجودة</button><button className="profile-chip" onClick={editProfile}>{profile?.name ? <><PlayerAvatar avatarId={profile.avatarId} className="profile-chip-avatar"/><span>أهلاً، {profile.name}</span></> : 'دخول / تسجيل'}</button></div></header>
  <main className="public-main">
   {(notice||dataError)&&<div className="notice" role="status"><span>{notice||dataError}</span><button onClick={()=>{setNotice('');setDataError('');}} aria-label="إغلاق">×</button></div>}
   {page==='home'&&<div className="public-page">
    <section className="public-hero"><div className="public-hero-copy"><span className="welcome-kicker">يا مرحب بيك {profile?.name ? profile.name+' 👋' : '👋'}</span><h1>جاهز للكورة؟</h1><p>احجز زمنك وتعال ألعب.</p></div></section>
    <section className="journey-options"><article className="journey-card"><span className="journey-icon">⚽</span><div><h2>عندك فريق ومسجّل معانا؟</h2><p>أختار فريقك واحجز الزمن المناسب.</p></div><button className="button button-primary" onClick={()=>openBooking()}>احجز لفريقك <span>←</span></button></article>
    <article className="journey-card"><span className="journey-icon">＋</span><div><h2>أول مرة تزورنا؟</h2><p>شوف الفرق الموجودة أو سجّل فريقك الجديد.</p></div><button className="button button-outline" onClick={()=>setPage('teams')}>استكشف الفرق <span>←</span></button></article></section>
    <p className="hours-note">مواعيد اللعب: من ٥ صباحاً إلى ١١ مساءً</p></div>}
   {page==='teams'&&<div className="public-page narrow-page"><button className="back-link" onClick={home}>→ الرئيسية</button><div className="page-intro"><span className="eyebrow">أهلاً بيك في خماسيات</span><h1>الفرق الموجودة</h1><p>شوف الفرق المسجّلة، ولو داير تكوّن فريقك سجّله هنا.</p></div>
    {loadingTeams?<GoalLoader label="جاري تحميل الفرق..." />:teams.length?<><div className="team-discovery-tools"><label className="team-search-label"><span>ابحث باسم الفريق</span><input type="search" value={teamSearch} onChange={e=>setTeamSearch(e.target.value)} placeholder="أكتب اسم الفريق..." aria-label="ابحث عن فريق بالاسم"/></label></div>{discoverableTeams.length?<div className="public-team-list">{discoverableTeams.map(t=>{const request=requestForTeam(t.id);return <article className="public-team-card" key={t.id}><div className="team-avatar">{t.name.slice(0,1)}</div><div className="team-info"><strong>{t.name}</strong>{t.is_demo&&<span className="demo-team-label">فريق تجريبي</span>}<small>الكابتن: {t.captain}</small><span className={t.join_status==='open'?'membership-status is-open':'membership-status is-locked'}>{t.join_status==='open'?'مفتوح للانضمام':'مغلق حالياً'}</span>{t.join_status!=='open'?<span className="join-request-state is-muted">الفريق لا يستقبل طلبات حالياً</span>:request?.status==='pending'?<span className="join-request-state is-pending">طلبك قيد المراجعة</span>:request?.status==='accepted'?<span className="join-request-state is-accepted">تم قبول طلبك</span>:<button type="button" className="join-request-button" disabled={joiningTeamId===String(t.id)} onClick={()=>requestToJoin(t.id)}>{joiningTeamId===String(t.id)?'جاري الإرسال...':request?.status==='declined'?'إعادة طلب الانضمام':'طلب الانضمام'}</button>}</div></article>})}</div>:<div className="empty-state search-empty"><strong>ما لقينا فريق بالاسم ده</strong><p>جرّب اسم تاني أو امسح البحث.</p><button type="button" className="text-button" onClick={()=>setTeamSearch('')}>مسح البحث</button></div>}</>:<div className="empty-state"><strong>لسه ما في فرق مسجّلة</strong><p>كون فريقك وسجّله عشان تبدأ.</p></div>}
     {profile&&<section className="my-join-requests"><div className="section-heading"><div><span className="eyebrow">متابعة الطلبات</span><h2>طلبات الانضمام</h2></div></div>{joinRequests.length?<div className="my-join-request-list">{joinRequests.map(request=>{const team=teams.find(item=>item.id===request.team_id);return <article className="my-join-request" key={request.id}><div><strong>{team?.name||'فريق'}</strong><small>{request.player_name}</small></div><span className={`join-request-state is-${request.status}`}>{request.status==='pending'?'قيد المراجعة':request.status==='accepted'?'تم القبول':'تم الرفض'}</span></article>})}</div>:<p className="join-requests-hint">أي طلب ترسله للانضمام لفريق حيظهر هنا وتقدر تتابع حالته.</p>}</section>}
    <div className="page-action"><button className="button button-primary full-width" onClick={()=>{setNotice('');setPage('register');}}>سجّل فريقك</button><button className="text-button" onClick={()=>openBooking()}>عندك فريق مسجّل؟ احجز مباشرة</button></div></div>}
   {page==='register'&&<div className="public-page narrow-page"><button className="back-link" onClick={()=>setPage('teams')}>→ الفرق الموجودة</button><div className="page-intro"><span className="eyebrow">فريق جديد</span><h1>سجّل فريقك</h1><p>أدخل بيانات الفريق والكابتن، وبعدها تقدر تحجز الزمن المناسب مباشرة.</p></div>
    <form className="panel public-form" onSubmit={saveTeam}><label>اسم الفريق<input value={newTeam.name} onChange={e=>setNewTeam({...newTeam,name:e.target.value})} placeholder="مثال: فريق الأصدقاء" required/></label><div className="captain-field-group"><label>اسم الكابتن<input value={newTeam.captain} onChange={e=>setNewTeam({...newTeam,captain:e.target.value})} placeholder="اسم الكابتن" required/></label><label>رقم تلفون الكابتن<input type="tel" inputMode="tel" autoComplete="tel" value={newTeam.phone} onChange={e=>setNewTeam({...newTeam,phone:e.target.value})} placeholder="مثال: 09XXXXXXXX أو +249..." minLength={9} maxLength={18} required/></label><label className="captain-self-check"><input type="checkbox" checked={captainIsMe} onChange={e=>{const checked=e.target.checked;setCaptainIsMe(checked);setNewTeam(current=>({...current,captain:checked?(profile?.name||''):'',phone:checked?(profile?.phone||''):''}));}}/><span>الكابتن أنا</span></label></div><small className="field-hint">رقم شغال عشان نتواصل مع الكابتن بخصوص الحجز.</small><div className="player-fields"><div className="player-fields-heading"><span>أسماء اللاعبين <small className="optional-label">اختياري</small></span><small className="field-hint">أضف اسم كل لاعب في خانة منفصلة.</small></div>{newTeam.players.map((player,index)=><div className="player-name-row" key={index}><input aria-label={`اسم اللاعب ${index+1}`} value={player} onChange={e=>setNewTeam(current=>({...current,players:current.players.map((name,i)=>i===index?e.target.value:name)}))} placeholder={`اسم اللاعب ${index+1}`}/>{newTeam.players.length>1&&<button type="button" className="remove-player-button" onClick={()=>setNewTeam(current=>({...current,players:current.players.filter((_,i)=>i!==index)}))} aria-label="حذف اسم اللاعب">×</button>}</div>)}<button type="button" className="add-player-button" onClick={()=>setNewTeam(current=>({...current,players:[...current.players,'']}))}>＋ أضف لاعباً آخر</button></div><button className="button button-primary full-width" type="submit">احفظ الفريق وواصل للحجز <span>←</span></button></form></div>}
   {page==='booking'&&<div className="public-page narrow-page"><button className="back-link" onClick={home}>→ الرئيسية</button><div className="page-intro"><span className="eyebrow">حجز زمن الملعب</span><h1>احجز لفريقك</h1><p>اختار فريقك واليوم والزمن المتاح.</p></div>
    {!loadingTeams&&!teams.length?<div className="empty-state"><strong>مافي فرق مسجّلة لسه</strong><p>سجّل فريقك أول عشان تقدر تحجز.</p><button className="button button-primary" onClick={()=>setPage('register')}>سجّل فريقك</button></div>:<form className="panel public-form" onSubmit={submitBooking}><label>الفريق<select value={teamId} onChange={e=>setTeamId(e.target.value)} required><option value="" disabled>اختار فريقك</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}{t.is_demo?' — تجريبي':''}</option>)}</select></label><label>اليوم<input type="date" min={today()} value={date} onChange={e=>setDate(e.target.value)} required/></label><div className="field-label">اختار الزمن</div><div className="time-grid">{TIMES.map(t=><button type="button" key={t} disabled={loadingSlots||occupied.has(t)} className={time===t?'time-option selected':'time-option'} onClick={()=>setTime(t)}>{t}{occupied.has(t)&&<small>محجوز</small>}</button>)}</div>{!loadingSlots&&!available.length&&<p className="inline-help">كل الأزمنة محجوزة في اليوم ده. اختار يوم تاني.</p>}{loadingSlots&&<GoalLoader label="جاري التحقق من الأزمنة..." />}<label>رقم تلفون للتواصل <span className="optional-label">اختياري</span><input type="tel" inputMode="tel" value={contact} onChange={e=>setContact(e.target.value)} placeholder="رقم نتواصل معاك عليه"/></label>
    {selectedTeam&&<div className="booking-summary"><span>ملخص الحجز</span><strong>{selectedTeam.name}</strong><small>{formatDate(date)} · {time||'اختار الزمن'}</small><small>الكابتن: {selectedTeam.captain}</small></div>}
    <button className="button button-primary full-width" type="submit" disabled={!selectedTeam||!time||!available.length||loadingSlots}>أكد الحجز <span>←</span></button></form>}</div>}
   {page==='confirmation'&&confirmed&&<div className="public-page narrow-page confirmation-page"><div className="confirmation-mark">✓</div><span className="eyebrow">تم تسجيل الحجز</span><h1>تمام، حجز فريقك اتسجّل.</h1><p>مستنينكم. دي تفاصيل حجزكم:</p><div className="panel confirmation-details"><div><small>الفريق</small><strong>{confirmed.teamName}</strong></div><div><small>اليوم</small><strong>{formatDate(confirmed.date)}</strong></div><div><small>الزمن</small><strong dir="ltr">{confirmed.time}</strong></div></div><button className="button button-primary full-width" onClick={home}>العودة للرئيسية</button><button className="text-button" onClick={()=>openBooking(confirmed.teamId)}>احجز زمن تاني لنفس الفريق</button></div>}
  </main>
  {loginOpen&&<div className="welcome-overlay" role="presentation"><section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title" dir="rtl"><button className="welcome-close" type="button" onClick={()=>{if(profile)setLoginOpen(false);}} aria-label="إغلاق" disabled={!profile}>×</button><div className="welcome-animation"><GoalLoader label=""/><span className="football-spark spark-one">✦</span><span className="football-spark spark-two">✦</span></div><div className="welcome-modal-copy"><span className="eyebrow">حجز خماسيات</span><h2 id="welcome-title">{profile?'تعديل ملفك الشخصي':'يا مرحب بيك في خماسيات! 👋'}</h2><p>{loginStep==='details'?(profile?'حدّث اسمك ورقم تلفونك.':'قبل ما نبدأ، أدخل اسمك ورقم تلفونك.'):'اختار الصورة الأقرب ليك، وتقدر تغيّرها بعدين.'}</p></div><form className="welcome-login-form" onSubmit={saveProfile}>
  {loginStep==='details'?<><label>اسمك<input autoFocus value={loginForm.name} onChange={e=>setLoginForm({...loginForm,name:e.target.value})} placeholder="أكتب اسمك" autoComplete="name" maxLength={60} required/></label><label>رقم تلفونك<input type="tel" inputMode="tel" value={loginForm.phone} onChange={e=>setLoginForm({...loginForm,phone:e.target.value})} placeholder="09XXXXXXXX أو +249..." autoComplete="tel" minLength={9} maxLength={18} required/></label></>:<><AvatarPicker value={loginForm.avatarId||'black-bald'} onChange={avatarId=>setLoginForm({...loginForm,avatarId})}/><button className="welcome-step-back" type="button" onClick={()=>{setLoginError('');setLoginStep('details');}}>← تعديل الاسم والرقم</button></>}
  {loginError&&<p className="login-error" role="alert">{loginError}</p>}
  <button className="button button-primary full-width" type="submit">{loginStep==='details'?'التالي: اختار صورتك':'تم، خلّينا نلعب'} <span>←</span></button>
 </form><small className="welcome-modal-footnote">خطوة بسيطة ونكون جاهزين للكورة ⚽</small></section></div>}
  <footer className="public-footer"><span>حجز خماسيات</span></footer>
 </div>;
}
