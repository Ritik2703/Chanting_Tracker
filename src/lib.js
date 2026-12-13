import {useEffect,useState} from 'react';import {create} from 'zustand';import {persist} from 'zustand/middleware';import {createClient} from '@supabase/supabase-js';
export const sb=createClient('https://aswxfrzioexxnkytsejq.supabase.co','sb_publishable_KAlxdlrU7SEpA11wDg46wQ_HihQb9-L');
export const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(16).slice(2);
export const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
export const soh=t=>{const d=new Date(t);d.setMinutes(0,0,0);return +d};
export const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const addDays=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
export const mondayOf=t=>{const d=new Date(sod(t));d.setDate(d.getDate()-((d.getDay()+6)%7));return +d};
export const wdi=t=>(new Date(t).getDay()+6)%7;
export const countIn=(rs,a,b)=>{let c=0;for(const r of rs)if(r.ts>=a&&r.ts<b)c++;return c};
export const PRESETS=[
 {id:'rv',name:'Radha Vallabh',text:'राधा वल्लभ श्री हरिवंश',photo:'/radha-vallabh.jpg'},
 {id:'hk',name:'Hare Krishna',text:'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',photo:''},
 {id:'rr',name:'Radhe Radhe',text:'राधे राधे',photo:''},
 {id:'ons',name:'Om Namah Shivaya',text:'ॐ नमः शिवाय',photo:''},
 {id:'jsr',name:'Jai Shri Ram',text:'जय श्री राम',photo:''},
 {id:'gur',name:'Waheguru',text:'वाहेगुरु',photo:''}];
export const TASKS=[['wake','Brahma Muhurat / Amritvela','🌅'],['snan','Snan (bath)','🚿'],['jap','Naam Jap (auto)','📿'],['vani','Vani Path','📖'],['granth','Granth Path','📚'],['satsang','Satsang / Katha listening','🎧'],['nitya','Nitya Path','🙏'],['seva','Seva / Aarti','🪔'],['daan','Daan (charity)','🤲']].map(([id,n,e])=>({id,n,e}));
export const resizeImg=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,640/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};i.src=r.result};r.readAsDataURL(f)});
const base={profile:{name:'',lang:'en',theme:'dark',onboarded:false},mantras:[],active:null,target:10,dayTargets:[100,100,100,100,100,100,100],wake:5,sleep:22,tasks:TASKS,log:{},notes:[],rounds:[],deleted:[],settingsAt:0,bead:0};
const BLOB=['profile','mantras','active','target','dayTargets','wake','sleep','tasks','log','notes'];
export const useStore=create(persist((set,get)=>({...base,
 patch:p=>{set(typeof p==='function'?p(get()):p);set({settingsAt:Date.now()});sync.soon()},
 addRound(){set(s=>({rounds:[...s.rounds,{id:uid(),ts:Date.now(),m:s.active,s:0}]}));sync.soon()},
 undo(){const s=get(),r=s.rounds[s.rounds.length-1];if(!r)return;set({rounds:s.rounds.slice(0,-1),deleted:r.s?[...s.deleted,r.id]:s.deleted});sync.soon()},
 reset(){set({...base})}
}),{name:'jaap-v2'}));
export const useUI=create(()=>({tab:'home',jaap:false,toast:null,user:null,auth:false,recovery:false,canInstall:false,status:''}));
export const toast=text=>{useUI.setState({toast:{text,k:Date.now()}});setTimeout(()=>useUI.setState({toast:null}),3200)};
export function useNow(ms=15000){const [n,setN]=useState(Date.now());useEffect(()=>{const i=setInterval(()=>setN(Date.now()),ms);return()=>clearInterval(i)},[ms]);return n}
let tm;
export const sync={soon(){clearTimeout(tm);tm=setTimeout(()=>sync.run(),1500)},
 async user(){const {data}=await sb.auth.getSession();return data.session&&data.session.user},
 async run(){const u=await sync.user();if(!u||!navigator.onLine)return;const st=useStore.getState();
  try{const un=st.rounds.filter(r=>!r.s);
   for(let i=0;i<un.length;i+=500){const {error}=await sb.from('rounds').upsert(un.slice(i,i+500).map(r=>({id:r.id,user_id:u.id,ts:new Date(r.ts).toISOString(),m:r.m})));if(error)throw error}
   if(un.length){const ids=new Set(un.map(r=>r.id));useStore.setState(s=>({rounds:s.rounds.map(r=>ids.has(r.id)?{...r,s:1}:r)}))}
   if(st.deleted.length){await sb.from('rounds').delete().in('id',st.deleted);useStore.setState({deleted:[]})}
   const data={};BLOB.forEach(k=>data[k]=st[k]);
   const {error}=await sb.from('user_settings').upsert({user_id:u.id,data,updated_at:new Date(st.settingsAt||Date.now()).toISOString()});if(error)throw error;
   useUI.setState({status:'synced'})}catch(e){useUI.setState({status:'error'})}},
 async pull(){const u=await sync.user();if(!u)return;
  try{const {data:row}=await sb.from('user_settings').select('data,updated_at').eq('user_id',u.id).maybeSingle();
   if(row&&new Date(row.updated_at).getTime()>useStore.getState().settingsAt){const d={};BLOB.forEach(k=>{if(row.data[k]!==undefined)d[k]=row.data[k]});useStore.setState({...d,settingsAt:new Date(row.updated_at).getTime()})}
   let all=[],from=0;for(;;){const {data,error}=await sb.from('rounds').select('id,ts,m').eq('user_id',u.id).order('ts').range(from,from+999);if(error)throw error;all=all.concat(data);if(data.length<1000)break;from+=1000}
   const ids=new Set(all.map(r=>r.id)),loc=useStore.getState().rounds,mine=new Set(loc.map(r=>r.id));
   const keep=loc.filter(r=>!r.s||ids.has(r.id)),add=all.filter(r=>!mine.has(r.id)).map(r=>({id:r.id,ts:new Date(r.ts).getTime(),m:r.m,s:1}));
   useStore.setState({rounds:keep.concat(add).sort((a,b)=>a.ts-b.ts)});
   if(!row&&useStore.getState().profile.onboarded)useStore.setState({settingsAt:Date.now()});
   await sync.run()}catch(e){useUI.setState({status:'error'})}}};
const T={en:{greet:'Radhe Radhe',hello:'Welcome',namePh:'Your name',next:'Continue',back:'Back',finish:'Begin my sadhana',mantraQ:'Which naam do you chant?',mantraS:'Pick one or more. You can change this anytime.',custom:'Add your own',rhythm:'Your daily rhythm',hourT:'Rounds per hour',wake:'I wake at',sleep:'I rest at',dayT:'Rounds per day',thisHour:'This hour',of:'of',left:'left',hourDone:'Hour complete! Radhe Radhe 🙏',dayDone:'Daily target complete! 🎉',rest:'Rest time',restS:'Your next hour target begins when you wake',prev:'Previous hour',met:'target met',missed:'missed',today:'Today',week:'This week',month:'This month',life:'Lifetime',mala:'Mala mode',undo:'Undo',add:'Add rounds',sadhana:'Sadhana',insights:'Insights',settings:'Settings',streak:'day streak',daanPh:'Daan amount ₹',notes:'Satsang notes',notesPh:'Key points from satsang, vani or katha…',save:'Save',login:'Log in',signup:'Create account',email:'Email',pw:'Password (6+ characters)',forgot:'Forgot password?',logout:'Log out',local:'Continue without account',lang:'Language',theme:'Theme',mantras:'My naam',targets:'Targets',account:'Account',install:'Install app',feedback:'Feedback',send:'Send',thanks:'Thank you! 🙏',peak:'Peak hours',focus:'Needs focus',empty:'Tap the glowing button each time you complete one round. Your story starts here.',start:'Tap to count',beads:'beads',newPw:'Set a new password',reset:'Email me a reset link',sent:'Check your email',del:'Delete my cloud data',cal:'Last 26 weeks',days14:'Last 14 days',byHour:'Average by hour',addTask:'Add a practice',exp:'Download backup',iosTip:'On iPhone: Share → Add to Home Screen',sync:'Synced',nosync:'Saved on this device'},
hi:{greet:'राधे राधे',hello:'स्वागत है',namePh:'आपका नाम',next:'आगे',back:'पीछे',finish:'साधना शुरू करें',mantraQ:'आप कौन सा नाम जपते हैं?',mantraS:'एक या अधिक चुनें। कभी भी बदल सकते हैं।',custom:'अपना जोड़ें',rhythm:'आपकी दिनचर्या',hourT:'प्रति घंटा माला',wake:'मैं जागता हूँ',sleep:'मैं विश्राम करता हूँ',dayT:'प्रति दिन माला',thisHour:'यह घंटा',of:'में से',left:'बाकी',hourDone:'घंटा पूरा! राधे राधे 🙏',dayDone:'आज का लक्ष्य पूरा! 🎉',rest:'विश्राम का समय',restS:'जागने पर अगला लक्ष्य शुरू होगा',prev:'पिछला घंटा',met:'पूरा',missed:'अधूरा',today:'आज',week:'इस सप्ताह',month:'इस माह',life:'कुल',mala:'माला मोड',undo:'वापस',add:'माला जोड़ें',sadhana:'साधना',insights:'विश्लेषण',settings:'सेटिंग',streak:'दिन लगातार',daanPh:'दान राशि ₹',notes:'सत्संग नोट्स',notesPh:'सत्संग, वाणी या कथा की मुख्य बातें…',save:'सहेजें',login:'लॉग इन',signup:'खाता बनाएँ',email:'ईमेल',pw:'पासवर्ड (6+ अक्षर)',forgot:'पासवर्ड भूल गए?',logout:'लॉग आउट',local:'बिना खाते के चलाएँ',lang:'भाषा',theme:'थीम',mantras:'मेरे नाम',targets:'लक्ष्य',account:'खाता',install:'ऐप इंस्टॉल करें',feedback:'सुझाव',send:'भेजें',thanks:'धन्यवाद! 🙏',peak:'सर्वोत्तम घंटे',focus:'ध्यान दें',empty:'हर माला पूरी होने पर चमकते बटन को दबाएँ। आपकी यात्रा यहीं से शुरू होती है।',start:'गिनने के लिए दबाएँ',beads:'मनके',newPw:'नया पासवर्ड',reset:'रीसेट लिंक भेजें',sent:'ईमेल देखें',del:'मेरा क्लाउड डेटा हटाएँ',cal:'पिछले 26 सप्ताह',days14:'पिछले 14 दिन',byHour:'घंटे के अनुसार औसत',addTask:'नई साधना जोड़ें',exp:'बैकअप डाउनलोड',iosTip:'iPhone: Share → Add to Home Screen',sync:'सिंक हो गया',nosync:'इस डिवाइस पर सहेजा'}};
export const useT=()=>{const l=useStore(s=>s.profile.lang);return k=>(T[l]||T.en)[k]||T.en[k]||k};
if(typeof window!=='undefined')window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__ip=e;useUI.setState({canInstall:true})});
