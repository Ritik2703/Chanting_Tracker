import {useEffect} from 'react';import {motion,AnimatePresence} from 'framer-motion';import confetti from 'canvas-confetti';
import {useStore,useUI,useT,useNow,sync,sb,countIn,soh,sod,mondayOf,wdi,dkey,PRESETS,toast} from './lib.js';
import Onboard,{Auth} from './Onboard.jsx';import JaapMode from './JaapMode.jsx';import {Sadhana,Insights} from './Screens.jsx';import Settings from './Settings.jsx';
export function Ring({v,max,size=240,stroke=16,done,children}){const r=(size-stroke)/2,c=2*Math.PI*r,p=Math.min(1,max?v/max:0);
 return <div style={{width:size,height:size,position:'relative',margin:'0 auto'}}><svg width={size} height={size} style={{transform:'rotate(-90deg)'}}>
 <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc23d"/><stop offset=".5" stopColor="#ff7a18"/><stop offset="1" stopColor="#ff3d81"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#19e3c4"/><stop offset="1" stopColor="#3ddc84"/></linearGradient></defs>
 <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bd)" strokeWidth={stroke}/>
 <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`url(#${done?'g2':'g1'})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{strokeDashoffset:c}} animate={{strokeDashoffset:c*(1-p)}} transition={{type:'spring',stiffness:60,damping:16}} style={{filter:`drop-shadow(0 0 10px ${done?'rgba(25,227,196,.8)':'rgba(255,122,24,.8)'})`}}/></svg><div className="ringin">{children}</div></div>}
export const boom=(msg)=>{confetti({particleCount:140,spread:90,origin:{y:.62},colors:['#ffc23d','#ff7a18','#ff3d81','#19e3c4','#8b5cf6']});navigator.vibrate&&navigator.vibrate([40,30,40]);toast(msg)};
function Home(){const s=useStore(),t=useT(),ui=useUI(),now=useNow();
 const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0]||PRESETS[0];
 const h0=soh(now),hc=countIn(s.rounds,h0,h0+36e5),hr=new Date(now).getHours(),act=hr>=s.wake&&hr<s.sleep;
 const pc=countIn(s.rounds,h0-36e5,h0),pAct=((hr+23)%24)>=s.wake&&((hr+23)%24)<s.sleep;
 const d0=sod(now),td=countIn(s.rounds,d0,d0+864e5),dt=s.dayTargets[wdi(now)],wk=countIn(s.rounds,mondayOf(now),now+1);
 const dm={};s.rounds.forEach(r=>{const k=dkey(r.ts);dm[k]=(dm[k]||0)+1});let st=0,d=td>=dt?d0:d0-864e5;while((dm[dkey(d)]||0)>=s.dayTargets[wdi(d)]&&st<999){st++;d-=864e5}
 const tap=()=>{s.addRound();navigator.vibrate&&navigator.vibrate(15);if(act&&hc+1===s.target)boom(t('hourDone'));else if(td+1===dt)boom(t('dayDone'))};
 useEffect(()=>{const k=e=>{if(e.code==='Space'&&!/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)&&!useUI.getState().jaap){e.preventDefault();tap()}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)});
 const hello=s.profile.name?`${t('greet')}, ${s.profile.name}`:t('greet');
 return <><div className="top"><div><div className="hi">{hello} 🙏</div><div className="sub">{st>0?`🔥 ${st} ${t('streak')}`:new Date(now).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</div></div>
  <button className="chip" onClick={()=>useUI.setState(u=>u.user?{tab:'settings'}:{auth:true})}>{ui.user?'👤 '+ui.user.email.split('@')[0].slice(0,10):t('login')}</button></div>
 <div className="two"><div>
  <motion.div className="card hero" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}><div className="photo" style={m.photo?{backgroundImage:`url(${m.photo})`}:{}}>{!m.photo&&'🪷'}</div><div className="mantra">{m.text}</div>
   {s.mantras.length>1&&<div className="row" style={{justifyContent:'center',marginTop:12}}>{s.mantras.map(x=><button key={x.id} className={'chip'+(x.id===s.active?' on':'')} style={{flex:'none'}} onClick={()=>s.patch({active:x.id})}>{x.name}</button>)}</div>}</motion.div>
 </div><div>
  <div className="card" style={{textAlign:'center'}}>
   <div className="h">{act?t('thisHour'):'🌙 '+t('rest')}</div>
   <Ring v={hc} max={s.target} done={act&&hc>=s.target}><div className="big">{hc}</div><div className="sub">{t('of')} {s.target}</div></Ring>
   <div className="sub" style={{marginTop:12}}>{act?(hc>=s.target?'✨ '+t('met'):`${s.target-hc} ${t('left')}`):t('restS')}</div>
   {pAct&&<div className="sub" style={{marginTop:4}}>{t('prev')}: <b style={{color:pc>=s.target?'var(--teal)':'var(--rose)'}}>{pc>=s.target?'✓ ':'✗ '}{pc}/{s.target}</b></div>}
  </div>
  <div className="orbwrap"><motion.button className="orb" whileTap={{scale:.9}} onClick={tap}>+1<small>{s.rounds.length===0?t('start'):'ROUND'}</small></motion.button></div>
  {s.rounds.length===0&&<div className="card sub" style={{textAlign:'center'}}>{t('empty')}</div>}
  <div className="row" style={{marginBottom:14}}><button className="btn" onClick={()=>useUI.setState({jaap:true})}>📿 {t('mala')}</button><button className="btn g" style={{flex:'none'}} onClick={()=>s.undo()}>↩ {t('undo')}</button></div>
  <div className="card row"><div className="stat"><div className="h">{t('today')}</div><b>{td}</b><div className="bar"><i style={{width:Math.min(100,td/dt*100)+'%'}}/></div><div className="sub">/ {dt}</div></div><div className="stat"><div className="h">{t('week')}</div><b>{wk}</b></div><div className="stat"><div className="h">{t('life')}</div><b>{s.rounds.length}</b></div></div>
 </div></div></>}
const TABS=[['home','📿','Jaap'],['sadhana','🪔','Sadhana'],['insights','📊','Insights'],['settings','⚙️','Settings']];
export default function App(){const s=useStore(),ui=useUI(),t=useT();
 useEffect(()=>{document.documentElement.dataset.theme=s.profile.theme},[s.profile.theme]);
 useEffect(()=>{sb.auth.getSession().then(({data})=>{useUI.setState({user:data.session?data.session.user:null});if(data.session)sync.pull()});
  const {data:sub}=sb.auth.onAuthStateChange((ev,ss)=>{useUI.setState({user:ss?ss.user:null});if(ev==='PASSWORD_RECOVERY')useUI.setState({recovery:true,auth:true});if(ev==='SIGNED_IN')sync.pull()});
  const v=()=>{if(document.visibilityState==='visible')sync.pull()};document.addEventListener('visibilitychange',v);window.addEventListener('online',sync.run);
  return()=>{sub.subscription.unsubscribe();document.removeEventListener('visibilitychange',v);window.removeEventListener('online',sync.run)}},[]);
 const petals=Array.from({length:10},(_,i)=><span key={i} className="petal" style={{left:(i*10+Math.random()*6)+'%',animationDuration:(16+i*2.3)+'s',animationDelay:-(i*3)+'s'}}/>);
 return <><div className="blob b1"/><div className="blob b2"/><div className="blob b3"/>{petals}
 {!s.profile.onboarded?<Onboard/>:<div className="app">
  <AnimatePresence mode="wait"><motion.div key={ui.tab} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.25}}>
   {ui.tab==='home'&&<Home/>}{ui.tab==='sadhana'&&<Sadhana/>}{ui.tab==='insights'&&<Insights/>}{ui.tab==='settings'&&<Settings/>}</motion.div></AnimatePresence>
  <div className="nav">{TABS.map(([k,e,n])=><button key={k} className={ui.tab===k?'on':''} onClick={()=>useUI.setState({tab:k})}>{ui.tab===k&&<motion.div layoutId="pill" className="pill" transition={{type:'spring',stiffness:400,damping:32}}/>}<span className="e">{e}</span><span className="t">{k==='home'?'Jaap':k==='sadhana'?t('sadhana'):k==='insights'?t('insights'):t('settings')}</span></button>)}</div></div>}
 {ui.jaap&&<JaapMode/>}{ui.auth&&<Auth/>}
 <AnimatePresence>{ui.toast&&<motion.div key={ui.toast.k} className="toast" initial={{y:-60,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-60,opacity:0}}>{ui.toast.text}</motion.div>}</AnimatePresence></>}
