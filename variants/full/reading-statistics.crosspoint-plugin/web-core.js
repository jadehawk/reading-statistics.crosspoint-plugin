/* Browser-side reading history and server adapters. No network writes. */
(function(root){
'use strict';
const SERVERS=Object.freeze({crosspoint:'https://sync.crosspointreader.com',techy:'https://sync.techy-notes.com'});
const BORDERS=Object.freeze(['Plain','Ripped paper','Receipt']);
const DECORATORS=Object.freeze(['None','Tiny books','Flowers','Cats','Dogs','Birds','Airplanes']);
// Portrait dimensions from the supported CrossPoint/FreeInk board profiles.
const DEVICES=Object.freeze([
 ['xteink_x3','Xteink X3',528,792],
 ['xteink_x4','Xteink X4',480,800],
 ['xteink_x4_classic','X4 Classic',480,800],
 ['xteink_x4_pro','X4 Pro',480,800],
 ['picco','BOOX Picco / Tiles',480,800],
 ['eego_a4','EEGO A4',552,768],
 ['sticky','Seeed Sticky',480,800],
 ['m5stack_paper_mono','M5Stack Paper Mono',480,800],
 ['metalio_eink4','Metalio E-Ink 4',480,800],
 ['metalio_eink4_plus','Metalio E-Ink 4 Plus',684,1216],
 ['onepage','OnePage',480,800],
 ['other','Other',480,800]
].map(Object.freeze));
function detectDevice(name){
 const n=typeof name==='string'?name.toLowerCase().trim().replace(/[^a-z0-9]/g,''):'';
 const aliases={x3:'xteink_x3',x4:'xteink_x4',x4pro:'xteink_x4_pro',x4classic:'xteink_x4_classic',booxpicco:'picco',booxpiccotiles:'picco',tiles:'picco',booxtiles:'picco',seeedsticky:'sticky',papermono:'m5stack_paper_mono'};
 return DEVICES.find(d=>d[0]===aliases[n]||d[0].replace(/_/g,'')===n)?.[0]||'other';
}
function deviceInfo(id){return DEVICES.find(d=>d[0]===id)||DEVICES[DEVICES.length-1];}
const METRICS=['Today','Daily goal','Streak','Books finished','Month','All time','Yearly book goal'];
const DEFAULT={border:'Plain',decorator:'None',source:'Device',position:'Bottom',goal:30,yearGoal:25,metrics:METRICS.slice(0,3),width:480,height:800};
const dayKey=t=>new Date(t*1000).toISOString().slice(0,10);
const today=()=>{const d=new Date();return dayKey((d.getTime()-d.getTimezoneOffset()*60000)/1000);};
const shiftDay=(d,n)=>dayKey(Date.parse(d+'T00:00:00Z')/1000+n*86400);
const count=v=>Number.isSafeInteger(v)&&v>=0;
const docId=v=>typeof v==='string'&&/^[0-9a-f]{32}$/i.test(v);
const sum=a=>a.reduce((s,v)=>s+v,0);
const duration=s=>s==null?'—':Math.floor(s/3600)?Math.floor(s/3600).toLocaleString()+'h '+Math.floor(s%3600/60)+'m':Math.floor(s/60)+'m';
function empty(){return {seconds:0,sessions:0,days:new Map(),books:new Map(),tod:[0,0,0,0],rejected:0,imported:false};}
function addDay(s,d,n){s.days.set(d,(s.days.get(d)||0)+n);}
function book(s,id){id=id.toLowerCase();if(!s.books.has(id))s.books.set(id,{id,title:'',seconds:0,sessions:0,progress:null,last:0,finished:false});return s.books.get(id);}
function validTotal(r){return count(r.seconds)&&count(r.sessions)&&Array.isArray(r.periods)&&r.periods.length===4&&r.periods.every(count)&&(r.doc==null||docId(r.doc));}
function hashLine(h,line){for(const b of new TextEncoder().encode(line+'\n'))h=Math.imul(h^b,16777619)>>>0;return h;}
function parseHistory(text){
 let s=empty(),pending=null,checkpoint=false;
 for(const raw of text.split('\n')){
  const line=raw.replace(/\r$/,'');if(!line.trim())continue;
  let r;try{r=JSON.parse(line);}catch{if(pending)pending.bad=true;s.rejected++;continue;}
  if(!r||typeof r!=='object'||Array.isArray(r)){s.rejected++;if(pending)pending.bad=true;continue;}
  const kind=r.type||'';
  if(kind==='rc-import-begin'||kind==='rc-baseline-begin'){
   if(pending||checkpoint||r.v!==1||!count(r.records)||r.records<1||r.records>800000||(kind==='rc-import-begin'&&![1,2].includes(r.source))){s.rejected++;if(pending)pending.bad=true;continue;}
   const importing=kind==='rc-import-begin';
   pending={prefix:importing?'rc-import-':'rc-baseline-',importing,n:r.records,hash:importing?Math.imul(2166136261^r.source,16777619)>>>0:2166136261,data:empty(),global:false,bad:false};continue;
  }
  if(pending){
   const p=pending;
   if(kind===p.prefix+'end'){
    if(!p.bad&&p.n===0&&p.global&&r.hash===p.hash){
     if(!p.importing){const rejected=s.rejected;s=p.data;s.rejected=rejected;}
     else{const d=p.data;s.seconds+=d.seconds;s.sessions+=d.sessions;d.days.forEach((v,k)=>addDay(s,k,v));s.tod=s.tod.map((v,i)=>v+d.tod[i]);d.books.forEach((v,k)=>{const b=book(s,k);b.seconds+=v.seconds;b.sessions+=v.sessions;if(v.title)b.title=v.title;if(v.progress!=null)b.progress=v.progress;b.finished=b.finished||v.finished;});}
     s.imported=true;checkpoint=true;
    }else s.rejected++;
    pending=null;continue;
   }
   p.n--;p.hash=hashLine(p.hash,line);
   if(p.n<0||typeof kind!=='string'||!kind.startsWith(p.prefix)){p.bad=true;continue;}
   if(kind===p.prefix+'total'&&validTotal(r)){
    if(r.doc==null){if(p.global)p.bad=true;p.global=true;p.data.seconds=r.seconds;p.data.sessions=r.sessions;p.data.tod=r.periods.slice();}
    else{const id=r.doc.toLowerCase();if(p.data.books.has(id))p.bad=true;const b=book(p.data,id);b.seconds=r.seconds;b.sessions=r.sessions;if(typeof r.title==='string'&&r.title.trim())b.title=r.title.slice(0,256);if(count(r.to)&&r.to<=10000){b.progress=r.to/100;b.finished=r.to===10000;}}
   }else if(kind===p.prefix+'day'&&count(r.day)&&r.day>=10957&&r.day<=47482&&count(r.seconds)&&(r.doc==null||docId(r.doc))){
    if(r.doc==null)addDay(p.data,dayKey(r.day*86400),r.seconds);
   }else if(kind!==p.prefix+'week')p.bad=true;
   continue;
  }
  if(typeof kind==='string'&&kind.startsWith('rc-history-'))continue;
  if((kind&&kind!=='session')||!docId(r.doc)||!count(r.secs)||r.secs<10||r.secs>604800||![undefined,null,1,2].includes(r.v)){s.rejected++;continue;}
  const extended=r.v===2;
  if(extended&&(!count(r.tracked_secs)||r.tracked_secs<r.secs||r.tracked_secs>604800||!count(r.turns))){s.rejected++;continue;}
  const tracked=extended?r.tracked_secs:r.secs,id=r.doc.toLowerCase();
  // Local history is append-only: match the native accounting of each valid record.
  s.seconds+=tracked;s.sessions++;
  const b=book(s,id);b.seconds+=tracked;b.sessions++;
  if(typeof r.title==='string'&&r.title.trim())b.title=r.title.slice(0,256);
  else if(!b.title&&typeof r.path==='string')b.title=r.path.split('/').pop().replace(/\.[^.]+$/,'').slice(0,256);
  if(Number.isSafeInteger(r.start)&&r.start>=946684800&&r.start<=4102444799&&Number.isInteger(r.tz)&&r.tz>=-720&&r.tz<=840){
   const t=r.start+r.tz*60;addDay(s,dayKey(t),r.secs);const hour=Math.floor((t%86400)/3600);s.tod[hour<6||hour>=21?3:hour<12?0:hour<17?1:2]+=r.secs;
  }
  if(r.to===10000)b.finished=true;
  if(count(r.to)&&r.to<=10000){b.progress=r.to/100;b.last=Number.isSafeInteger(r.start)?r.start:0;}
 }
 if(pending)s.rejected++;return s;
}
function serverStats(r){
 if(!r||!count(r.seconds)||!count(r.sessions)||!Array.isArray(r.daily))throw Error('Unsupported server statistics response.');
 const s=empty();s.seconds=r.seconds;s.sessions=r.sessions;s.completed=count(r.completed)?r.completed:null;
 s.tod=Array.isArray(r.tod)&&r.tod.length===4&&r.tod.every(count)?r.tod.slice():null;
 for(const d of r.daily){if(!d||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isFinite(Date.parse(d.date+'T00:00:00Z'))||!count(d.seconds))throw Error('Invalid server day.');addDay(s,d.date,d.seconds);}
 s.server=true;s.books=null;return s;
}
function streak(s,d){let k=s.days.get(d)>0?d:shiftDay(d,-1),n=0;while(s.days.get(k)>0&&n<=s.days.size){n++;k=shiftDay(k,-1);}return n;}
function periodStats(s,p,d){const prefix=p==='Month'?d.slice(0,7):p==='Year'?d.slice(0,4):'';const days=[...s.days].filter(([k,n])=>n>0&&k.startsWith(prefix));return {seconds:prefix?sum(days.map(x=>x[1])):s.seconds,days:days.length,sessions:prefix?null:s.sessions,books:prefix?null:s.books?.size??null};}
function settings(raw,detected='other'){
 const x=raw&&typeof raw==='object'?raw:{};
 const device=DEVICES.some(d=>d[0]===x.device)?x.device:deviceInfo(detected)[0];
 const [, ,width,height]=deviceInfo(device);
 return {border:BORDERS.includes(x.border)?x.border:BORDERS.includes(x.style)?x.style:'Plain',
 decorator:DECORATORS.includes(x.decorator)?x.decorator:x.style==='Floral'?'Flowers':DECORATORS.includes(x.style)?x.style:'None',
 device,source:x.source==='All devices'?x.source:'Device',position:['Top','Middle','Bottom'].includes(x.position)?x.position:'Bottom',
 goal:count(x.goal)&&x.goal>=1&&x.goal<=1440?x.goal:30,yearGoal:count(x.yearGoal)&&x.yearGoal>=1&&x.yearGoal<=1000?x.yearGoal:25,metrics:count(x.mask)&&x.mask<=127?METRICS.filter((m,i)=>x.mask&(1<<i)):Array.isArray(x.metrics)?METRICS.filter(m=>x.metrics.includes(m)):DEFAULT.metrics.slice(),width,height};
}
function sharedSettings(c){return {...c,mask:METRICS.reduce((n,m,i)=>n|(c.metrics.includes(m)?1<<i:0),0)};}
// KOSync wire compatibility, not password storage encryption. MD5 is required
// by the protocol. A reusable MD5 key is itself sensitive.
function md5(value){
 const bytes=new TextEncoder().encode(value), padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);
 padded.set(bytes);padded[bytes.length]=128;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-8,(bytes.length*8)>>>0,true);view.setUint32(padded.length-4,Math.floor(bytes.length/0x20000000),true);
 const shifts=[[7,12,17,22],[5,9,14,20],[4,11,16,23],[6,10,15,21]];
 const k=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0);
 let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
 for(let off=0;off<padded.length;off+=64){
  let a=a0,b=b0,c=c0,d=d0;
  for(let i=0;i<64;i++){
   const group=i>>>4;let f,g;
   if(group===0){f=(b&c)|(~b&d);g=i;}
   else if(group===1){f=(d&b)|(~d&c);g=(5*i+1)%16;}
   else if(group===2){f=b^c^d;g=(3*i+5)%16;}
   else{f=c^(b|~d);g=(7*i)%16;}
   const t=(a+f+k[i]+view.getUint32(off+g*4,true))>>>0,r=shifts[group][i%4];
   a=d;d=c;c=b;b=(b+((t<<r)|(t>>>(32-r))))>>>0;
  }
  a0=(a0+a)>>>0;b0=(b0+b)>>>0;c0=(c0+c)>>>0;d0=(d0+d)>>>0;
 }
 return [a0,b0,c0,d0].map(n=>[0,8,16,24].map(i=>((n>>>i)&255).toString(16).padStart(2,'0')).join('')).join('');
}
function loginRecord(x){
 if(!x||x.version!==1||!Object.prototype.hasOwnProperty.call(SERVERS,x.provider)||typeof x.user!=='string'||!x.user.trim()||x.user.length>256||/[\r\n]/.test(x.user)||typeof x.key!=='string'||! /^[a-f0-9]{32}$/.test(x.key))throw Error('Invalid saved server login.');
 return {version:1,provider:x.provider,user:x.user,key:x.key};
}

function metricRows(s,c,d){const n=s.days.get(d)||0;return c.metrics.filter(m=>m!=='Yearly book goal'||(s.server&&count(s.finishedThisYear))).map(m=>[m,m==='Today'?duration(n):m==='Daily goal'?Math.floor(n/60)+' / '+c.goal+' min':m==='Streak'?streak(s,d)+' days':m==='Books finished'?String(s.server?s.completed??'—':[...s.books.values()].filter(b=>b.finished).length):m==='Month'?duration(periodStats(s,'Month',d).seconds):m==='Yearly book goal'?s.finishedThisYear+' / '+c.yearGoal:duration(s.seconds)]);}
// A metrics-only snapshot for the native Sleep Overlay page. No account identifiers or secrets.
function overlaySnapshot(s,d=today()){
 const day=Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
 const bounded=v=>count(v)&&v<4294967295?v:null;
 return {version:1,day,total:bounded(s.seconds),today:bounded(s.days.get(d)||0),month:bounded(periodStats(s,'Month',d).seconds),streak:bounded(streak(s,d)),books:bounded(s.completed),annual:bounded(s.finishedThisYear)};
}
async function requestServer(c,path){
 if(!Object.prototype.hasOwnProperty.call(SERVERS,c.provider)||!/^\/api\/v1\/stats\/(?:summary|books|overview)(?:\?|$)/.test(path))throw Error('Unsupported sync service or request.');
 const login=loginRecord(c);
 const r=await fetch(SERVERS[login.provider]+path,{method:'GET',headers:{'x-auth-user':login.user,'x-auth-key':login.key,'Accept':'application/json'},credentials:'omit',redirect:'error',cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined});
 if(!r.ok){const e=Error(r.status===401?'Sync credentials rejected.':'Server request failed (HTTP '+r.status+').');e.status=r.status;throw e;}return r.json();
}
const api={SERVERS,BORDERS,DECORATORS,DEVICES,detectDevice,deviceInfo,sharedSettings,md5,loginRecord,METRICS,today,dayKey,shiftDay,count,docId,sum,duration,empty,parseHistory,serverStats,streak,periodStats,settings,metricRows,overlaySnapshot,hashLine,requestServer};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReadingStatsWebCore=api;
})(globalThis);
