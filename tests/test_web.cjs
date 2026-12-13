const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../reading-statistics.crosspoint-plugin/web-core.js');
const O=require('../reading-statistics.crosspoint-plugin/web-overlay.js');
const id='0123456789abcdef0123456789abcdef';
const start=Date.parse('2026-12-03T15:00:00Z')/1000;
const session={doc:id,start,secs:600,tz:-300,title:'Test book',from:100,to:9000};
const log=rows=>rows.map(x=>typeof x==='string'?x:JSON.stringify(x)).join('\n')+'\n';
function checkpoint(kind,rows,source=1){
 const importing=kind==='rc-import-',begin={type:kind+'begin',v:1,records:rows.length,...(importing?{source}:{})};
 let h=importing?Math.imul(2166136261^source,16777619)>>>0:2166136261;
 for(const row of rows)h=C.hashLine(h,JSON.stringify(row));
 return [begin,...rows,{type:kind+'end',v:1,hash:h}];
}
test('stock sessions, timezone, current streak and progress',()=>{
 const s=C.parseHistory(log([session,{...session,start:start+86400,to:10000}]));
 assert.equal(s.seconds,1200);assert.equal(s.sessions,2);assert.equal(s.days.get('2026-12-03'),600);
 assert.deepEqual(s.tod,[1200,0,0,0]);assert.equal(s.books.get(id).progress,100);
 assert.equal(C.streak(s,'2026-12-05'),2);assert.equal(C.streak(s,'2026-12-06'),0);
});
test('extended tracked time does not invent dated time',()=>{
 const s=C.parseHistory(log([{...session,v:2,type:'session',tracked_secs:900,turns:10},{...session,start:0,secs:40}]));
 assert.equal(s.seconds,940);assert.equal(s.days.get('2026-12-03'),600);assert.equal(s.sessions,2);
 assert.equal(s.books.get(id).seconds,940);assert.equal(C.periodStats(s,'Month','2026-12-03').seconds,600);
});
test('invalid and incomplete session records are rejected',()=>{
 const s=C.parseHistory(log(['{"doc":','null',{...session,secs:9},{...session,secs:'600'},{...session,v:2,tracked_secs:20,turns:0},{...session,v:77},{...session,doc:'bad'},session]));
 assert.equal(s.rejected,7);assert.equal(s.seconds,600);
});
test('mixed ownership marker records do not change totals',()=>{
 const s=C.parseHistory(log([{type:'rc-history-owner',v:1},session,{type:'rc-history-transfer',v:1},{...session,start:start+60}]));
 assert.equal(s.sessions,2);assert.equal(s.seconds,1200);
});
test('validated additive aggregate does not count book totals twice',()=>{
 const day=Math.floor(start/86400);
 const rows=[{type:'rc-import-total',v:1,seconds:2000,sessions:3,periods:[1000,1000,0,0]},{type:'rc-import-day',v:1,day,seconds:2000},{type:'rc-import-total',v:1,doc:id,seconds:2000,sessions:3,periods:[1000,1000,0,0]}];
 const s=C.parseHistory(log([...checkpoint('rc-import-',rows),session]));
 assert.equal(s.seconds,2600);assert.equal(s.sessions,4);assert.equal(s.books.get(id).seconds,2600);
 assert.equal(s.days.get('2026-12-03'),2600);assert.equal(s.imported,true);
});
test('bad aggregate checksum and incomplete transaction never contribute',()=>{
 const rows=[{type:'rc-import-total',v:1,seconds:2000,sessions:3,periods:[1000,1000,0,0]}];
 const cp=checkpoint('rc-import-',rows);cp[2].hash^=1;
 assert.equal(C.parseHistory(log([...cp,session])).seconds,600);
 assert.equal(C.parseHistory(log(cp.slice(0,2))).seconds,0);
});
test('baseline replaces prior totals instead of adding them',()=>{
 const cp=checkpoint('rc-baseline-',[{type:'rc-baseline-total',v:1,seconds:2000,sessions:3,periods:[0,0,0,0]}]);
 const s=C.parseHistory(log([session,...cp,session]));
 assert.equal(s.seconds,2600);assert.equal(s.sessions,4);
});
test('all supported timezone hour buckets match firmware',()=>{
 const rows=[5,6,12,17,21].map(h=>({...session,start:Date.parse('2026-12-03T00:00:00Z')/1000+h*3600,tz:0}));
 assert.deepEqual(C.parseHistory(log(rows)).tod,[600,600,600,1200]);
});
test('server summary adapter validates counters',()=>{
 const s=C.serverStats({seconds:7200,sessions:4,completed:2,tod:[100,200,300,400],daily:[{date:'2026-12-03',seconds:7200}]});
 assert.equal(s.seconds,7200);assert.equal(s.completed,2);assert.equal(C.metricRows(s,C.settings({metrics:['Today','All time']}),'2026-12-03')[0][1],'2h 0m');
 assert.throws(()=>C.serverStats({seconds:'7200',sessions:4,daily:[]}));
 assert.throws(()=>C.serverStats({seconds:1,sessions:1,daily:[{date:'2026-99-99',seconds:1}]}));
});
test('settings sanitization and overlay ownership comparison',()=>{
 assert.deepEqual(C.settings({goal:-2,style:'unknown',width:0,height:99999,metrics:['Today','Today','bad']}),{border:'Plain',decorator:'None',device:'other',source:'Device',position:'Bottom',goal:30,yearGoal:25,width:480,height:800,metrics:['Today']});
 assert.equal(O.equalBytes(new Uint8Array([1,2]),new Uint8Array([1,2])),true);
 assert.equal(O.equalBytes(new Uint8Array([1,2]),new Uint8Array([1,3])),false);
 assert.equal(O.equalBytes(null,new Uint8Array([1])),false);
});
test('all decorative presets render inside the fixed card and fit portrait',()=>{
 const calls=[];const ctx=new Proxy({}, {get(t,k){return (...args)=>calls.push([k,...args]);},set(){return true;}});
 for(const border of C.BORDERS)for(const decorator of C.DECORATORS){const canvas={getContext:()=>ctx};O.drawOverlay(canvas,[['Today','42m'],['Streak','7 days']],{width:480,height:800,border,decorator,position:'Bottom'});
 assert.equal(canvas.width,480);assert.equal(canvas.height,800);}
 assert.equal(calls.filter(c=>c[0]==='fillText').length,C.BORDERS.length*C.DECORATORS.length*5);
 assert.throws(()=>O.drawOverlay({getContext:()=>ctx},[],{width:480,height:800,style:'Plain'}));
});
test('credentials are sent only to two fixed HTTPS services and never via redirects',async()=>{
 const old=global.fetch;const calls=[];const login={version:1,user:'demo',key:C.md5('dummy')};
 global.fetch=async(url,opt)=>{calls.push([url,opt]);return {ok:true,json:async()=>({seconds:1})};};
 try{
  for(const provider of ['crosspoint','techy'])await C.requestServer({...login,provider},'/api/v1/stats/summary');
  assert.equal(calls.length,2);assert.equal(calls[0][0],C.SERVERS.crosspoint+'/api/v1/stats/summary');
  assert.equal(calls[1][1].headers['x-auth-key'],login.key);assert.equal(calls[1][1].redirect,'error');assert.equal(calls[1][1].method,'GET');assert.equal(calls[1][1].credentials,'omit');
  await assert.rejects(C.requestServer({provider:'https://untrusted.example'},'/api/v1/stats/summary'));
  await assert.rejects(C.requestServer({provider:'__proto__'},'/api/v1/stats/summary'));
  await assert.rejects(C.requestServer({provider:'techy'},'/api/v1/stats/sessions'));
  assert.equal(calls.length,2);
  global.fetch=async()=>({ok:false,status:401});await assert.rejects(C.requestServer({...login,provider:'techy'},'/api/v1/stats/summary'),/credentials rejected/);
 }finally{global.fetch=old;}
});

test('MD5 interoperates with standard UTF-8 KOSync password hashes',()=>{
 const crypto=require('node:crypto');
 for(const v of ['','a','abc','dummy','é','测试','✈️','x'.repeat(56),'x'.repeat(1000)])
  assert.equal(C.md5(v),crypto.createHash('md5').update(v,'utf8').digest('hex'));
});
test('only supported credential records are restored; no raw password retained',()=>{
 const good={version:1,provider:'techy',user:'demo',key:C.md5('dummy')};
 assert.deepEqual(C.loginRecord({...good,password:'dummy'}),good);
 for(const bad of [{...good,provider:'__proto__'},{...good,key:'dummy'},{...good,version:2},{...good,user:'\r\n'},{...good,user:''},null])
  assert.throws(()=>C.loginRecord(bad));
});
test('device presets, detection, overrides and old appearance settings',()=>{
 assert.equal(C.detectDevice('X3'),'xteink_x3');
 assert.equal(C.detectDevice('xteink_x4_pro'),'xteink_x4_pro');
 assert.equal(C.detectDevice('BOOX Tiles'),'picco');
 assert.equal(C.detectDevice('unknown'),'other');
 assert.equal(C.settings({},'xteink_x3').width,528);
 assert.equal(C.settings({},'xteink_x3').height,792);
 assert.equal(C.settings({device:'eego_a4'},'xteink_x3').height,768);
 assert.equal(C.settings({device:'other'},'xteink_x3').width,480);
 assert.equal(C.settings({style:'Floral'}).decorator,'Flowers');
 assert.equal(C.settings({style:'Vines'}).decorator,'None');
 assert.equal(C.settings({border:'Receipt',decorator:'Airplanes'}).decorator,'Airplanes');
});

test('Metalio E-Ink 4 Plus uses native portrait dimensions in both WebUI variants',()=>{
 const full=require('../variants/full/reading-statistics.crosspoint-plugin/web-core.js');
 for(const core of [C,full]){
  for(const name of ['metalio_eink4_plus','Metalio E-Ink4-Plus','Metalio E-Ink 4 Plus']){
   const detected=core.detectDevice(name);
   assert.equal(detected,'metalio_eink4_plus');
   const cfg=core.settings({},detected);
   assert.deepEqual([cfg.width,cfg.height],[684,1216]);
   assert.deepEqual(core.settings(core.sharedSettings(cfg)),cfg);
   const ctx=new Proxy({}, {get(){return ()=>{};},set(){return true;}});
   const canvas={getContext:()=>ctx};
   O.drawOverlay(canvas,[['Today','42m'],['Streak','7 days']],cfg);
   assert.deepEqual([canvas.width,canvas.height],[684,1216]);
  }
  assert.equal(core.detectDevice('metalio_eink4'),'metalio_eink4');
  assert.deepEqual([core.settings({device:'metalio_eink4'}).width,core.settings({device:'metalio_eink4'}).height],[480,800]);
  assert.equal(core.settings({device:'other'},'metalio_eink4_plus').device,'other');
 }
});

test('annual book goal is shown only for a verified annual completion count',()=>{
 const s=C.serverStats({seconds:7200,sessions:4,completed:2,daily:[]});
 const p=C.settings({source:'All devices',yearGoal:25,metrics:['Yearly book goal','All time']});
 assert.deepEqual(C.metricRows(s,p,'2026-12-03'),[['All time','2h 0m']]);
 s.finishedThisYear=12;
 assert.deepEqual(C.metricRows(s,p,'2026-12-03'),[['All time','2h 0m'],['Yearly book goal','12 / 25']]);
 assert.equal(C.sharedSettings(p).mask,96);
 assert.deepEqual(C.settings(C.sharedSettings(p)).metrics,p.metrics);
});

test('native overlay snapshot is metrics-only and bounded',()=>{
 const s=C.serverStats({seconds:7200,sessions:4,completed:2,daily:[{date:'2026-12-03',seconds:600}]});
 s.finishedThisYear=1;s.key='secret';
 assert.deepEqual(C.overlaySnapshot(s,'2026-12-03'),{version:1,day:Math.floor(Date.parse('2026-12-03')/86400000),total:7200,today:600,month:600,streak:1,books:2,annual:1});
});

test('three overlay positions retain the physical top and charging-strip margins',()=>{
 for(const device of ['xteink_x4','xteink_x3','eego_a4'])for(const position of ['Top','Middle','Bottom']){
  const calls=[];const ctx=new Proxy({}, {get(t,k){return (...args)=>calls.push([k,...args]);},set(){return true;}});
  const cfg=C.settings({device,position});assert.equal(cfg.position,position);
  const rows=[['Today','42m'],['Daily goal','42 / 60 min'],['Streak','7 days'],['Books finished','12'],['Month','20h'],['All time','500h'],['Yearly book goal','12 / 25']];
  O.drawOverlay({getContext:()=>ctx},rows,cfg);
  const scale=cfg.width/480,y=calls.find(c=>c[0]==='translate')[2]*scale,h=(46+rows.length*30)*scale;
  assert.ok(y-scale>=40-1e-7);assert.ok(cfg.height-y-h-scale>=64-1e-7);
  if(position==='Middle')assert.ok(Math.abs(2*y+h-cfg.height)<1e-7);
 }
});

test('replacement checkpoint retains book metadata without double counting',()=>{
 const id2='1234567890abcdef1234567890abcdef';
 const base=checkpoint('rc-baseline-',[
 {type:'rc-baseline-total',v:1,seconds:7200,sessions:5,periods:[0,0,0,0]},
 {type:'rc-baseline-total',v:1,doc:id,seconds:3600,sessions:3,periods:[0,0,0,0],title:'Historical title',to:9917},
 {type:'rc-baseline-total',v:1,doc:id2,seconds:3600,sessions:2,periods:[0,0,0,0],title:'Only in checkpoint',to:10000}
 ]);
 const s=C.parseHistory(log([session,...base,{...session,title:'',to:5371}]));
 assert.equal(s.seconds,7800);assert.equal(s.books.size,2);assert.equal(s.books.get(id).title,'Historical title');assert.equal(s.books.get(id).seconds,4200);assert.equal(s.books.get(id).progress,53.71);
 assert.equal(s.books.get(id2).title,'Only in checkpoint');assert.equal(s.books.get(id2).finished,true);
});

test('persistent overlay ownership migrates legacy and survives reinstall',async()=>{
 const live='/sleep-overlay.png',owner='/rs-overlay-owner.png',pending='/rs-overlay-pending.png',legacy='/app/web-overlay.png';
 const png=n=>new Uint8Array([137,80,78,71,n]),files=new Map([[live,png(1)],[legacy,png(1)]]);
 const io={legacy,read:async p=>files.get(p)||null,write:async(p,v)=>files.set(p,v.slice()),remove:async p=>files.delete(p)};
 await O.publishOverlay(io,png(2));
 assert.deepEqual(files.get(live),files.get(owner));assert(!files.has(legacy));assert(!files.has(pending));
 // Remove/reinstall all app-local files, then edit through the other interface.
 for(const p of files.keys())if(p.startsWith('/app/'))files.delete(p);
 await O.publishOverlay(io,png(3));assert.deepEqual(files.get(owner),png(3));
 files.set(live,png(99));
 await assert.rejects(O.publishOverlay(io,png(4)),/Another sleep overlay/);
 await assert.rejects(O.removeOverlay(io),/Another sleep overlay/);
 assert.deepEqual(files.get(live),png(99));
 files.set(live,png(3));assert(await O.removeOverlay(io));
 assert(!files.has(live)&&!files.has(owner)&&!files.has(pending));
});
test('interrupted overlay publication preserves the matching ownership slot',async()=>{
 const live='/sleep-overlay.png',owner='/rs-overlay-owner.png',pending='/rs-overlay-pending.png',legacy='/app/web-overlay.png';
 const png=n=>new Uint8Array([137,80,78,71,n]),files=new Map([[live,png(1)],[owner,png(1)]]);
 let fail=live;
 const io={legacy,read:async p=>files.get(p)||null,write:async(p,v)=>{if(p===fail)throw Error('write failed');files.set(p,v.slice());},remove:async p=>files.delete(p)};
 await assert.rejects(O.publishOverlay(io,png(2)),/write failed/);
 assert.deepEqual(files.get(owner),files.get(live));
 fail=owner;
 await assert.rejects(O.publishOverlay(io,png(3)),/write failed/);
 assert.deepEqual(files.get(pending),files.get(live));
 fail='';
 await O.publishOverlay(io,png(4));
 assert.deepEqual(files.get(owner),files.get(live));assert(!files.has(pending));
});
