import React from 'react';
import { PLAYER_AVATARS, DEFAULT_AVATAR_ID } from '../data/avatars';

const SKIN = {
  deep: { base:'#75432f', light:'#ad7655', mid:'#8c563d', shade:'#48291f', highlight:'#d08d68' },
  warm: { base:'#a96547', light:'#e2a17b', mid:'#c27d5b', shade:'#74402f', highlight:'#f0bb98' },
  light: { base:'#bd8060', light:'#f0c5a5', mid:'#dca181', shade:'#87563f', highlight:'#ffe0c3' },
};

function Hair({ type, fill }) {
  if (type === 'bald') return null;
  if (type === 'curly' || type === 'short-curly' || type === 'medium-curly') {
    const medium = type === 'medium-curly';
    const dense = type === 'curly';
    const curls = medium
      ? [[25,39,9],[34,29,9],[45,23,9],[57,21,9],[69,24,9],[80,31,9],[88,42,8],[23,51,8],[85,53,8],[32,42,8],[43,35,9],[56,32,9],[69,36,9],[78,44,8],[38,53,7],[71,53,7]]
      : dense
      ? [[27,40,8],[35,30,8],[45,25,8],[56,23,8],[67,26,8],[77,32,8],[85,42,8],[29,50,8],[82,52,8],[39,41,8],[50,35,8],[62,35,8],[73,42,8],[48,48,7],[62,49,7]]
      : [[29,39,7],[38,29,7],[49,25,7],[60,25,7],[71,30,7],[81,40,7],[35,43,7],[47,38,7],[60,38,7],[73,43,7],[42,51,6],[66,51,6]];
    return <g fill={fill} stroke="#100f10" strokeOpacity=".22" strokeWidth="1">
      <path d={medium ? "M21 56Q15 22 43 16Q70 7 89 34L91 58 79 48 70 37 55 31 40 39 30 56Z" : "M24 55Q18 25 42 18Q66 10 86 35L88 55 77 46 66 34 52 31 39 40 30 55Z"}/>
      {curls.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r}/>)}
      {curls.slice(2,8).map(([x,y,r],i)=><circle key={'shine'+i} cx={x-2} cy={y-3} r={r*.24} fill="#fff" stroke="none" opacity=".22"/>)}
    </g>;
  }
  if (type === 'fade') return <path fill={fill} d="M28 52Q23 20 48 17Q77 12 84 42L82 52 75 42Q58 49 40 44Z"/>;
  if (type === 'short') return <path fill={fill} d="M27 51Q22 23 47 17Q75 12 85 42L82 53Q70 38 57 38Q40 39 27 51Z"/>;
  return <path fill={fill} d="M27 53Q22 22 48 17Q77 12 85 43L82 53Q69 37 56 38Q40 39 27 53Z"/>;
}

function AvatarArt({ avatar }) {
  const skin = SKIN[avatar.tone] || SKIN.deep;
  const hair = '#211b1a';
  const id = avatar.id;
  return <svg viewBox="0 0 112 128" role="img" aria-label={avatar.label}>
    <defs>
      <linearGradient id={`skin-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={skin.highlight}/><stop offset=".38" stopColor={skin.light}/><stop offset=".76" stopColor={skin.mid}/><stop offset="1" stopColor={skin.shade}/></linearGradient>
      <linearGradient id={`shirt-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={avatar.shirt}/><stop offset="1" stopColor="#101820"/></linearGradient>
      <radialGradient id={`cheek-${id}`}><stop stopColor="#e58b76" stopOpacity=".34"/><stop offset="1" stopColor="#e58b76" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="56" cy="121" rx="40" ry="5" fill="#15251d" opacity=".15"/>
    <path d="M10 128Q13 91 43 88L56 98 69 88Q99 92 102 128Z" fill={`url(#shirt-${id})`}/>
    <path d="M43 81H69V101Q56 111 43 101Z" fill={`url(#skin-${id})`}/>
    <path d="M35 91Q56 101 77 91L70 105Q56 114 42 105Z" fill={skin.shade} opacity=".2"/>
    <ellipse cx="56" cy="55" rx="30" ry="36" fill={`url(#skin-${id})`}/>
    <ellipse cx="25.5" cy="58" rx="5" ry="8" fill={skin.mid}/><ellipse cx="86.5" cy="58" rx="5" ry="8" fill={skin.shade}/>
    <ellipse cx="40" cy="72" rx="10" ry="6" fill={`url(#cheek-${id})`}/><ellipse cx="72" cy="72" rx="10" ry="6" fill={`url(#cheek-${id})`}/>
    <Hair type={avatar.hair} fill={hair}/>
    <path d="M34 51Q42 46 49 50M63 50Q71 46 78 51" stroke={skin.shade} strokeWidth="4" strokeLinecap="round" fill="none"/>
    <path d="M36 57Q43 52 50 57M62 57Q69 52 76 57" stroke="#f5d5bd" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
    <ellipse cx="44" cy="59" rx="4.2" ry="4.7" fill="#fff"/><ellipse cx="68" cy="59" rx="4.2" ry="4.7" fill="#fff"/>
    <ellipse cx="45" cy="59.5" rx="2.2" ry="3.2" fill="#38271f"/><ellipse cx="67" cy="59.5" rx="2.2" ry="3.2" fill="#38271f"/>
    <circle cx="45.7" cy="58.3" r="1" fill="#fff"/><circle cx="67.7" cy="58.3" r="1" fill="#fff"/>
    <path d="M56 61Q53 69 52 72Q56 75 60 72" fill="none" stroke={skin.shade} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
    {avatar.beard === 'full' && <g fill={hair}><path d="M30 70Q31 94 48 99Q56 102 64 99Q81 94 82 70L76 76Q75 88 65 90Q56 94 47 90Q37 87 36 76Z"/><path d="M43 77Q56 83 69 77L66 85Q56 91 46 85Z"/></g>}
    <path d="M48 81Q56 85 64 81" fill="none" stroke="#582b28" strokeWidth="2.6" strokeLinecap="round"/>
    {avatar.glasses && <g fill="none" stroke="#202b31" strokeWidth="3"><rect x="31" y="51" width="25" height="19" rx="7"/><rect x="57" y="51" width="25" height="19" rx="7"/><path d="M56 58h2M31 56l-5-2M82 56l5-2"/></g>}
    <path d="M31 43Q36 25 51 23" stroke="#fff" strokeWidth="3" opacity=".17" fill="none" strokeLinecap="round"/>
  </svg>;
}

export function PlayerAvatar({ avatarId, className = '' }) {
  const avatar = PLAYER_AVATARS.find(item => item.id === avatarId) || PLAYER_AVATARS.find(item => item.id === DEFAULT_AVATAR_ID) || PLAYER_AVATARS[0];
  return <span className={`player-avatar-art ${className}`}><AvatarArt avatar={avatar}/></span>;
}

export default function AvatarPicker({ value, onChange, label = 'اختار صورتك' }) {
  return <fieldset className="avatar-picker">
    <legend>{label}</legend>
    <div className="avatar-picker-grid">
      {PLAYER_AVATARS.map(avatar => <button type="button" key={avatar.id} className={`avatar-choice${value === avatar.id ? ' selected' : ''}`} aria-pressed={value === avatar.id} onClick={() => onChange(avatar.id)}>
        <span className="avatar-art"><AvatarArt avatar={avatar}/></span>
        <span className="avatar-label">{avatar.label}</span>
      </button>)}
    </div>
  </fieldset>;
}
