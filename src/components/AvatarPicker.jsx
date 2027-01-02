import React from 'react';
import { PLAYER_AVATARS } from '../data/avatars';

const SKIN = {
  deep: ['#7b432d', '#a96749', '#4c291f'],
  warm: ['#b87551', '#e1a27d', '#7d4a36'],
  light: ['#d69a76', '#f0c3a2', '#a96f55'],
};

function Hair({ type, fill }) {
  if (type === 'bald') return null;
  if (type === 'curly' || type === 'short-curly' || type === 'medium-curly') {
    const count = type === 'medium-curly' ? 13 : type === 'curly' ? 15 : 11;
    return <g fill={fill}>{Array.from({ length: count }, (_, i) => {
      const x = 31 + (i % 8) * 8 + (i > 7 ? 4 : 0);
      const y = i < 8 ? 30 + (i % 2) * 2 : 35;
      return <circle key={i} cx={x} cy={y} r={type === 'medium-curly' ? 7 : 6} />;
    })}</g>;
  }
  if (type === 'fade') return <path fill={fill} d="M29 49c-2-21 10-32 27-32 18 0 29 12 27 31-4-8-10-12-16-13-12 9-24 9-38 14z"/>;
  return <path fill={fill} d="M29 51c-3-21 10-34 27-34 19 0 29 13 27 34-6-9-13-13-21-13-10 0-20 4-33 13z"/>;
}

function AvatarArt({ avatar }) {
  const [shadow, skin, dark] = SKIN[avatar.tone];
  const hair = '#201b1a';
  return <svg viewBox="0 0 112 128" role="img" aria-label={avatar.label}>
    <defs>
      <linearGradient id={`skin-${avatar.id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={skin}/><stop offset=".62" stopColor={shadow}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <linearGradient id={`shirt-${avatar.id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={avatar.shirt}/><stop offset="1" stopColor="#101820"/>
      </linearGradient>
    </defs>
    <ellipse cx="56" cy="120" rx="39" ry="6" fill="#15251d" opacity=".12"/>
    <path d="M13 126c2-28 17-39 43-39s41 11 43 39" fill={`url(#shirt-${avatar.id})`}/>
    <path d="M46 79h20v19H46z" fill={`url(#skin-${avatar.id})`}/>
    <ellipse cx="56" cy="54" rx="30" ry="36" fill={`url(#skin-${avatar.id})`}/>
    <ellipse cx="25" cy="57" rx="5" ry="9" fill={shadow}/><ellipse cx="87" cy="57" rx="5" ry="9" fill={shadow}/>
    <Hair type={avatar.hair} fill={hair}/>
    <path d="M38 53q6-4 12 0M62 53q6-4 12 0" stroke="#2b1d19" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <ellipse cx="44" cy="60" rx="3" ry="4" fill="#241b18"/><ellipse cx="68" cy="60" rx="3" ry="4" fill="#241b18"/>
    <path d="M56 62l-3 10 6 1" stroke={dark} strokeWidth="2" strokeLinecap="round" fill="none"/>
    <path d="M47 78q9 7 18 0" stroke="#6f3029" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    {avatar.beard === 'full' && <path d="M31 68q2 31 25 31t25-31q-5 9-11 9-14 12-28 0-7 0-11-9z" fill={hair} opacity=".94"/>}
    {avatar.glasses && <g fill="none" stroke="#282d34" strokeWidth="3"><rect x="31" y="54" width="25" height="17" rx="7"/><rect x="57" y="54" width="25" height="17" rx="7"/><path d="M56 61h2"/></g>}
    <path d="M32 42q4-22 24-22" stroke="#fff" strokeWidth="3" opacity=".12" fill="none" strokeLinecap="round"/>
  </svg>;
}

export default function AvatarPicker({ value, onChange, label = 'اختار صورتك' }) {
  return <fieldset className="avatar-picker">
    <legend>{label}</legend>
    <div className="avatar-picker-grid">
      {PLAYER_AVATARS.map(avatar => <button
        type="button"
        key={avatar.id}
        className={`avatar-choice${value === avatar.id ? ' selected' : ''}`}
        aria-pressed={value === avatar.id}
        onClick={() => onChange(avatar.id)}
      >
        <span className="avatar-art"><AvatarArt avatar={avatar}/></span>
        <span className="avatar-label">{avatar.label}</span>
      </button>)}
    </div>
  </fieldset>;
}
