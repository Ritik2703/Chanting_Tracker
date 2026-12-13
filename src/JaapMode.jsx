import {useEffect,useRef} from 'react';import {useStore,useUI,useT,sod,countIn,soh} from './lib.js';import {boom} from './App.jsx';
const N=108;
function bell(){try{const A=new(window.AudioContext||window.webkitAudioContext)(),o=A.createOscillator(),g=A.createGain();o.frequency.value=880;o.connect(g);g.connect(A.destination);g.gain.setValueAtTime(.15,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+1.4);o.start();o.stop(A.currentTime+1.4)}catch(e){}}
export default function JaapMode(){const s=useStore(),t=useT(),wl=useRef(null);
 const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0];const b=s.bead||0;
 const bead=()=>{const n=b+1;if(n>=N){useStore.setState({bead:0});s.addRound();bell();navigator.vibrate&&navigator.vibrate([60,40,60]);const h=soh(Date.now()),c=countIn(useStore.getState().rounds,h,h+36e5);if(c===s.target)boom(t('hourDone'))}else{useStore.setState({bead:n});navigator.vibrate&&navigator.vibrate(8)}};
 useEffect(()=>{try{navigator.wakeLock.request('screen').then(l=>wl.current=l).catch(()=>{})}catch(e){}
  const k=e=>{if(e.key==='Escape')close();else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();bead()}};window.addEventListener('keydown',k);
  return()=>{window.removeEventListener('keydown',k);try{wl.current&&wl.current.release()}catch(e){}}});
 const close=()=>useUI.setState({jaap:false});
 const R=128;
 return <div className="over" onClick={bead}>
  <button className="chip" style={{position:'absolute',top:'calc(14px + env(safe-area-inset-top))',right:16}} onClick={e=>{e.stopPropagation();close()}}>✕</button>
  <div style={{position:'relative',width:'min(340px,88vw)',aspectRatio:'1'}}>
   <svg viewBox="0 0 320 320" style={{width:'100%',height:'100%'}}>
    {Array.from({length:N},(_,i)=>{const a=i/N*2*Math.PI-Math.PI/2;return <circle key={i} cx={160+R*Math.cos(a)} cy={160+R*Math.sin(a)} r={i<b?5.2:3.6} fill={i<b?'#ffc23d':'rgba(255,255,255,.22)'} style={{transition:'all .15s',filter:i<b?'drop-shadow(0 0 5px #ff7a18)':'none'}}/>})}
   </svg>
   <div className="ringin"><div className="big" style={{fontSize:'clamp(56px,16vw,84px)'}}>{b}</div><div className="sub">/ {N} {t('beads')}</div><div style={{marginTop:6}} className="sub">× {s.rounds.filter(r=>r.ts>=sod(Date.now())).length}</div></div>
  </div>
  <div className="mantra" style={{marginTop:18}}>{m&&m.text}</div><div className="sub" style={{marginTop:8}}>{t('start')} · Space</div></div>}
