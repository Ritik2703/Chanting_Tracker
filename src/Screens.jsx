import {useMemo,useState} from 'react';import {motion} from 'framer-motion';
import {useStore,useT,useNow,countIn,sod,addDays,dkey,wdi,mondayOf,uid} from './lib.js';import {Ring} from './App.jsx';
export function Sadhana(){const s=useStore(),t=useT(),now=useNow(60000),[nt,setNt]=useState(''),[nw,setNw]=useState('');
 const done=(id,ts)=>id==='jap'?countIn(s.rounds,sod(ts),sod(ts)+864e5)>=s.dayTargets[wdi(ts)]:!!(s.log[dkey(ts)]||{})[id];
 const streak=id=>{let d=sod(now),c=0;if(!done(id,d))d=addDays(d,-1);while(done(id,d)&&c<500){c++;d=addDays(d,-1)}return c};
 const day=dkey(now),o=s.log[day]||{},n=s.tasks.filter(k=>done(k.id,now)).length,N=s.tasks.length;
 const tog=id=>{if(id==='jap')return;const l={...s.log},x={...(l[day]||{})};if(x[id])delete x[id];else x[id]=true;if(id==='daan'&&!x.daan)delete x.daan;l[day]=x;s.patch({log:l})};
 const daan=v=>{const l={...s.log},x={...(l[day]||{})};if(v>0)x.daan=v;else delete x.daan;l[day]=x;s.patch({log:l})};
 return <><div className="top"><div><div className="hi">🪔 {t('sadhana')}</div><div className="sub">{n}/{N}</div></div></div>
 <div className="two"><div><div className="card" style={{textAlign:'center'}}><Ring v={n} max={N} size={190} stroke={14} done={n===N&&N>0}><div className="big" style={{fontSize:52}}>{n}</div><div className="sub">/ {N}</div></Ring></div>
  <div className="card"><div className="h">{t('daanPh')}</div><input className="in" type="number" min="0" placeholder="0" defaultValue={typeof o.daan==='number'?o.daan:''} onBlur={e=>daan(parseFloat(e.target.value))}/></div></div>
 <div><div className="card">{s.tasks.map(k=>{const d=done(k.id,now);return <motion.div whileTap={{scale:.98}} key={k.id} className={'task'+(d?' dn':'')} onClick={()=>tog(k.id)}><div className="ck">{d?'✓':''}</div>
  <div style={{flex:1}}><div>{k.e} {k.n}</div><div className="sub">{[6,5,4,3,2,1,0].map(i=><span key={i} className={'dot'+(done(k.id,addDays(sod(now),-i))?' on':'')}/>)} 🔥 {streak(k.id)}</div></div>
  {!['wake','snan','jap','vani','granth','satsang','nitya','seva','daan'].includes(k.id)&&<span className="sub" onClick={e=>{e.stopPropagation();s.patch({tasks:s.tasks.filter(x=>x.id!==k.id)})}}>✕</span>}</motion.div>})}
  <div className="row" style={{marginTop:10}}><input className="in" style={{margin:0,flex:3}} placeholder={t('addTask')} value={nw} onChange={e=>setNw(e.target.value)}/><button className="btn" style={{flex:1}} onClick={()=>{if(nw.trim()){s.patch({tasks:[...s.tasks,{id:uid(),n:nw.trim(),e:'✨'}]});setNw('')}}}>+</button></div></div>
  <div className="card"><div className="h">{t('notes')}</div><textarea className="in" rows="3" placeholder={t('notesPh')} value={nt} onChange={e=>setNt(e.target.value)}/><button className="btn" onClick={()=>{if(nt.trim()){s.patch({notes:[{id:uid(),d:Date.now(),t:nt.trim()},...s.notes]});setNt('')}}}>{t('save')}</button>
   {s.notes.map(x=><div key={x.id} style={{padding:'12px 0',borderTop:'1px solid var(--bd)',fontSize:14,whiteSpace:'pre-wrap'}}><div className="sub">{new Date(x.d).toLocaleDateString()} <span style={{float:'right'}} onClick={()=>s.patch({notes:s.notes.filter(y=>y.id!==x.id)})}>✕</span></div>{x.t}</div>)}</div></div></div></>}
const tierColor=['#19e3c4','#ffc23d','#ff3d81'];
export function Insights(){const s=useStore(),t=useT(),now=useNow(60000);
 const D=useMemo(()=>{const d0=sod(now),dm={},hrs=Array(24).fill(0),wd=Array(7).fill(0),from=addDays(d0,-27);
  s.rounds.forEach(r=>{dm[dkey(r.ts)]=(dm[dkey(r.ts)]||0)+1;if(r.ts>=from){hrs[new Date(r.ts).getHours()]++;wd[wdi(r.ts)]++}});
  const days=[...Array(14)].map((_,i)=>{const d=addDays(d0,i-13);return[d,dm[dkey(d)]||0]});
  const hi=[];for(let h=s.wake;h<s.sleep;h++)hi.push(h);const ha=hi.map(h=>hrs[h]/28),srt=[...ha].sort((a,b)=>b-a),k=Math.max(1,Math.ceil(hi.length/3));
  const tier=v=>v>=srt[k-1]&&v>0?0:v<=srt[hi.length-k]?2:1;
  const st=addDays(mondayOf(now),-25*7),cells=[];for(let w=0;w<26;w++)for(let r=0;r<7;r++){const d=addDays(st,w*7+r);cells.push(d>now?null:dm[dkey(d)]||0)}
  return{dm,days,hi,ha,tier,wd,cells,peak:hi.filter((h,i)=>tier(ha[i])===0&&ha[i]>0),low:hi.filter((h,i)=>tier(ha[i])===2)}},[s.rounds.length,s.wake,s.sleep,now>>16]);
 const d0=sod(now),c=(a,b)=>countIn(s.rounds,a,b),mon=new Date(now);const mo=c(new Date(mon.getFullYear(),mon.getMonth(),1).getTime(),now+1);
 const mx=Math.max(1,...D.days.map(x=>x[1]),s.dayTargets[wdi(now)]),hx=Math.max(.1,...D.ha),dx=Math.max(1,...D.wd);const hl=h=>(h%12||12)+(h<12?'a':'p');
 return <><div className="top"><div className="hi">📊 {t('insights')}</div></div>
 <div className="card row">{[[t('today'),c(d0,d0+864e5)],[t('week'),c(mondayOf(now),now+1)],[t('month'),mo],[t('life'),s.rounds.length]].map(([n,v])=><div className="stat" key={n}><div className="h">{n}</div><b>{v}</b></div>)}</div>
 <div className="two"><div className="card"><div className="h">{t('days14')}</div><div className="bars">{D.days.map(([d,v],i)=><motion.div key={d} initial={{height:0}} animate={{height:v/mx*130}} transition={{delay:i*.03}} style={{background:v>=s.dayTargets[wdi(d)]?'linear-gradient(#19e3c4,#3ddc84)':'linear-gradient(#ffc23d,#ff3d81)'}}/>)}</div><div className="lbl">{D.days.map(([d])=><span key={d}>{new Date(d).getDate()}</span>)}</div></div>
 <div className="card"><div className="h">{t('byHour')}</div><div className="bars">{D.ha.map((v,i)=><motion.div key={i} initial={{height:0}} animate={{height:v/hx*130}} transition={{delay:i*.02}} style={{background:tierColor[D.tier(v)]}}/>)}</div><div className="lbl">{D.hi.map(h=><span key={h}>{h%2?'':hl(h)}</span>)}</div>
  {s.rounds.length>=30?<><div className="sub" style={{marginTop:10}}>🟢 {t('peak')}: <b>{D.peak.map(hl).join(', ')||'–'}</b></div><div className="sub">🔴 {t('focus')}: <b>{D.low.map(hl).join(', ')||'–'}</b></div></>:<div className="sub" style={{marginTop:10}}>✨ {s.rounds.length}/30</div>}</div>
 <div className="card"><div className="h">Mon – Sun</div><div className="bars">{D.wd.map((v,i)=><motion.div key={i} initial={{height:0}} animate={{height:v/dx*130}} style={{background:'linear-gradient(#8b5cf6,#ff3d81)'}}/>)}</div><div className="lbl">{['M','T','W','T','F','S','S'].map((x,i)=><span key={i}>{x}</span>)}</div></div>
 <div className="card"><div className="h">{t('cal')}</div><div className="heat" style={{gridTemplateColumns:'repeat(26,1fr)'}}>{D.cells.map((v,i)=><i key={i} style={v===null?{visibility:'hidden'}:v?{background:`rgba(25,227,196,${Math.min(1,.25+v/s.dayTargets[i%7]*.75)})`}:{}}/>)}</div></div></div></>}
