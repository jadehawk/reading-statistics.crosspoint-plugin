/* Universal Reading Statistics WebUI. */
(function(){
'use strict';
function load(api,file){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=api.pluginFile(file);s.onload=resolve;s.onerror=()=>reject(Error('Cannot load '+file));document.head.append(s);});}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,fn){const e=node('button',text);e.type='button';e.onclick=fn;return e;}
function select(items,value,fn){const e=node('select');for(const [v,l] of items.map(x=>Array.isArray(x)?x:[x,x])){const o=node('option',l);o.value=v;e.append(o);}e.value=value;e.onchange=()=>fn(e.value);return e;}
function label(text,control){const e=node('label');e.append(node('span',text),control);return e;}
function field(type,placeholder,value=''){const e=node('input');e.type=type;e.placeholder=placeholder;e.value=value;return e;}
let radioSequence=0;
function radioGrid(items,value,fn,cls=''){
 const grid=node('div',undefined,'rs-radio-grid '+cls),name='rs-choice-'+(++radioSequence);
 for(const [v,l,sub] of items.map(x=>Array.isArray(x)?x:[x,x])){
  const e=field('radio','',v);e.name=name;e.checked=v===value;
  const text=node('span',l);if(sub)text.append(node('small',sub));
  const wrap=node('label');wrap.append(e,text);e.onchange=()=>{if(e.checked)fn(v);};grid.append(wrap);
 }
 return grid;
}
function disclosure(title,subtitle,open=false){
 const d=node('details',undefined,'rs-disclosure'),summary=node('summary');
 summary.append(node('strong',title),node('small',subtitle));d.append(summary);d.open=open;return d;
}
function row(...children){const e=node('div',undefined,'rs-row');e.append(...children);return e;}
async function readFile(path,missing=false){const r=await fetch('/download?path='+encodeURIComponent(path),{cache:'no-store'});if(missing&&r.status===404)return null;if(!r.ok)throw Error('Cannot read '+path+' (HTTP '+r.status+').');return r;}
async function bytes(path){const r=await readFile(path,true);return r?new Uint8Array(await r.arrayBuffer()):null;}
function b64(a){let v='';for(let i=0;i<a.length;i+=8192)v+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(v);}
async function write(api,path,data){const r=await api.writeFile(path,b64(data));if(!r||r.ok!==true||r.bytes!==data.length)throw Error('Reader did not confirm the complete write.');}
async function mount(container,api){
 await load(api,'web-core.js');await load(api,'web-overlay.js');
 const C=globalThis.ReadingStatsWebCore,O=globalThis.ReadingStatsWebOverlay;
 const style=node('link');style.rel='stylesheet';style.href=api.pluginFile('style.css');container.append(style);
 const root=node('section',undefined,'rs-root');container.append(root);
 const header=button('Reading Statistics',()=>{body.hidden=!body.hidden;header.setAttribute('aria-expanded',String(!body.hidden));try{localStorage.setItem('reading-statistics-expanded',String(!body.hidden));}catch{}});
 header.className='rs-header';const sub=node('span','Loading local history…','rs-muted');header.append(sub);
 const body=node('div',undefined,'rs-body');body.hidden=true;try{body.hidden=localStorage.getItem('reading-statistics-expanded')!=='true';}catch{}header.setAttribute('aria-expanded',String(!body.hidden));root.append(header,body);
 let local=C.empty(),remote=null,credentials=null,tab='Overview',source='Device',period='All time',month=0,query='',page=0,cfg=C.settings(null),busy=false,notice='',error=false,localReady=false,remoteBooks=null,remembered=false,savedLoginExists=false,loginProblem='',detected='other',appearanceOpen=false,deviceOpen=false;
 const dir=api.dir.replace(/\/$/,''),configPath=dir+'/web-settings.json',loginPath=dir+'/web-sync-login.json',legacyLoginPath=dir+'/web-login.json',snapshotPath=dir+'/web-overlay-stats.json',legacyOwnerPath=dir+'/web-overlay.png',history='/.crosspoint/reading_sessions.jsonl';
 const overlayIo={legacy:legacyOwnerPath,read:bytes,write:(path,data)=>write(api,path,data),remove:async path=>{
  if(await bytes(path)){
   const r=await fetch('/delete',{method:'POST',body:new URLSearchParams({path})});
   if(!r.ok||await bytes(path))throw Error('Reader did not confirm overlay file removal.');
  }
 }};
 function message(text,bad=false){notice=text;error=bad;}
 async function run(fn){if(busy)return;busy=true;message('Working…');render();try{await fn();}catch(e){message(e.message||'Operation failed.',true);}finally{busy=false;render();}}
 async function loadLocal(){const r=await readFile(history,true);local=r?C.parseHistory(await r.text()):C.empty();localReady=true;}
 async function removeFile(path){
  if(await readFile(path,true)){
   const r=await fetch('/delete',{method:'POST',body:new URLSearchParams({path})});
   if(!r.ok||await readFile(path,true))throw Error('Saved login could not be removed. Remove the WebUI login file before reconnecting.');
  }
 }
 async function legacyLogin(){
  const r=await readFile(legacyLoginPath,true);if(!r)return null;
  try{return C.loginRecord(await r.json());}catch{return null;} // Native PIN files are not browser login records.
 }
 async function forgetLogin(){
  await removeFile(snapshotPath);
  await removeFile(loginPath);
  if(await legacyLogin())await removeFile(legacyLoginPath);
  remembered=false;savedLoginExists=false;
 }
 function clearAccount(){credentials=null;remote=null;remoteBooks=null;source='Device';}
 async function invalidateLogin(){
  clearAccount();loginProblem='Sync credentials rejected. Sign in again.';
  try{await forgetLogin();}catch(e){loginProblem+=' '+e.message;}
 }
 async function accountRequest(path){
  if(!credentials)throw Error('Connect a supported server first.');
  try{return await C.requestServer(credentials,path);}
  catch(e){if(e.status===401){await invalidateLogin();throw Error(loginProblem);}throw e;}
 }
 async function loadRemote(){
  const next=C.serverStats(await accountRequest('/api/v1/stats/summary'));
  try{
   const annual=await accountRequest('/api/v1/stats/overview?days=1&tz='+new Date().getTimezoneOffset());
   if(C.count(annual.finished_this_year))next.finishedThisYear=annual.finished_this_year;
   if(C.count(annual.books_finished))next.completed=annual.books_finished;
  }catch(e){if(!credentials)throw e;/* Older server or transient failure: annual metric unavailable. */}
  remote=next;remoteBooks=null;loginProblem='';
  try{await write(api,snapshotPath,new TextEncoder().encode(JSON.stringify(C.overlaySnapshot(next))));}
  catch{loginProblem='Connected, but saving native overlay statistics failed. Refresh to retry.';}

 }
 async function loadBooks(){
  if(!credentials)throw Error('Connect a supported server first.');const books=new Map();let cursor='',pages=0;
  do{const r=await accountRequest('/api/v1/stats/books?limit=25&cursor='+encodeURIComponent(cursor));if(!Array.isArray(r.items))throw Error('Unsupported server book response.');
   for(const item of r.items){if(!item||!C.docId(item.document)||!C.count(item.stats?.seconds))continue;const id=item.document.toLowerCase();let b=books.get(id)||{id,title:String(item.title||item.filename||id),seconds:0,progress:null};b.seconds+=item.stats.seconds;if(item.stats.completed)b.progress=100;books.set(id,b);}
   const next=typeof r.next==='string'?r.next:'';if(next&&next===cursor)throw Error('Server book pagination stalled.');cursor=next;if(++pages>400)throw Error('Book history exceeds the browser page limit.');
  }while(cursor);remoteBooks=books;
 }
 function sourceControl(value,fn){return select(remote?['Device','All devices']:['Device'],value,fn);}
 function overview(content){
  const s=source==='All devices'&&remote?remote:local,today=C.today(),p=C.periodStats(s,period,today);
  content.append(row(sourceControl(source,v=>{source=v;page=0;render();}),select(['Month','Year','All time'],period,v=>{period=v;render();}),button('Refresh',()=>run(async()=>{if(source==='All devices')await loadRemote();else await loadLocal();message('Statistics updated.');}))));
  const metrics=node('div',undefined,'rs-metrics');
  for(const [k,v] of [['Reading',C.duration(p.seconds)],[s.server?'Finished':'Books',s.server?(period==='All time'?s.completed??'—':'—'):p.books??'—'],['Sessions',p.sessions??'—'],['Active days',p.days]]){const e=node('div');e.append(node('small',k),node('strong',String(v)));metrics.append(e);}content.append(metrics);
  if(source==='Device'&&!localReady){metrics.replaceChildren(node('small','Local history could not be loaded.'));return;}
  const goal=node('progress');goal.max=cfg.goal;goal.value=Math.min(cfg.goal,(s.days.get(today)||0)/60);
  content.append(row(node('small',C.duration(s.days.get(today)||0)+' / '+cfg.goal+'m'),goal,node('small',C.streak(s,today)+'-day streak')));
  const pair=node('div',undefined,'rs-pair'),weekly=node('div'),cal=node('div');weekly.append(node('strong','Last 7 days'));
  const graph=node('div',undefined,'rs-bars'),vals=Array.from({length:7},(_,i)=>s.days.get(C.shiftDay(today,i-6))||0),max=Math.max(1,...vals);
  vals.forEach((v,i)=>{const e=node('div'),bar=node('i');bar.style.height=Math.max(2,Math.round(v/max*64))+'px';bar.title=C.duration(v);e.append(bar,node('small',new Date(C.shiftDay(today,i-6)+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})));graph.append(e);});weekly.append(graph);
  weekly.append(node('strong','Time of day'));if(s.tod&&C.sum(s.tod)>0){['Morning','Afternoon','Evening','Night'].forEach((name,i)=>{const p=node('progress');p.max=C.sum(s.tod);p.value=s.tod[i];weekly.append(row(node('small',name),p));});}else weekly.append(node('small','Not available for this history.'));
  const d=new Date(today+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+month);
  const next=button('›',()=>{month++;render();});next.disabled=month>=0;
  cal.append(row(button('‹',()=>{month--;render();}),node('strong',d.toLocaleDateString(undefined,{month:'short',year:'numeric'})),next));
  const grid=node('div',undefined,'rs-calendar');['M','T','W','T','F','S','S'].forEach(x=>grid.append(node('small',x)));
  for(let i=0;i<(d.getDay()+6)%7;i++)grid.append(node('span'));
  const prefix=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-';let active=0;
  for(let i=1;i<=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();i++){const value=s.days.get(prefix+String(i).padStart(2,'0'))||0,e=node('span',String(i));if(value){active++;e.className='rs-day';e.style.backgroundColor='rgba(47,125,100,'+Math.min(.95,.18+value/14400)+')';}e.title=C.duration(value);grid.append(e);}
  cal.append(grid,node('small',active+' active days'));pair.append(weekly,cal);content.append(pair);
  if(s.rejected)content.append(node('small',s.rejected+' malformed or incomplete history records skipped.'));
  if(s.imported)content.append(node('small','Includes validated imported history. Some legacy dates and book titles may be unavailable.'));
  if(s.server)content.append(node('small','Server-reported counters; measured session coverage depends on the service.'));
 }
 function bookList(content){
  const q=field('search','Search books',query),list=node('div'),pager=node('div',undefined,'rs-row');
  function show(){list.replaceChildren();pager.replaceChildren();const data=source==='All devices'?(remoteBooks||new Map()):local.books;
   const found=[...data.values()].filter(b=>(b.title||b.id).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.seconds-a.seconds);
   page=Math.max(0,Math.min(page,Math.ceil(found.length/8)-1));
   for(const b of found.slice(page*8,page*8+8)){const text=node('div');text.append(node('strong',b.title||'Unknown book'),node('small',b.progress==null?'Progress unavailable':Math.floor(b.progress)+'% complete'));list.append(row(text,node('span',C.duration(b.seconds))));}
   if(!found.length)list.append(node('small','No books to display.'));const prev=button('‹',()=>{page--;show();}),next=button('›',()=>{page++;show();});prev.disabled=page===0;next.disabled=(page+1)*8>=found.length;pager.append(prev,node('small',found.length+' books'),next);
  }
  q.oninput=()=>{query=q.value;page=0;show();};content.append(row(q,sourceControl(source,v=>{source=v;page=0;render();})));
  if(source==='All devices'&&!remoteBooks)content.append(button('Load server books',()=>run(async()=>{await loadBooks();message('Server book counters loaded.');})),node('small','Includes books with uploaded book counters.'));
  content.append(list,pager);show();
 }


 function sleep(content){
  const pair=node('div',undefined,'rs-sleep'),preview=node('div',undefined,'rs-preview'),canvas=node('canvas'),controls=node('div',undefined,'rs-controls');
  preview.append(canvas,node('small','Sample wallpaper · tap to enlarge'));pair.append(preview,controls);content.append(pair);
  const info=node('small');
  function draw(){try{const s=cfg.source==='All devices'?remote:local;if(!s||(cfg.source==='Device'&&!localReady)){canvas.width=cfg.width;canvas.height=cfg.height;info.textContent='Connect to the selected server to preview combined stats.';return;}O.drawOverlay(canvas,C.metricRows(s,cfg,C.today()),cfg);info.textContent='';}catch(e){info.textContent=e.message;}}
  // Preserve the chosen server source across page reloads; never silently substitute local values.
  const sources=remote||cfg.source==='All devices'?['Device','All devices']:['Device'];
  const annualAvailable=()=>cfg.source==='All devices'&&remote&&C.count(remote.finishedThisYear);
  const sourceSection=node('div',undefined,'rs-sleep-section');
  sourceSection.append(node('strong','Stats source'),radioGrid(sources,cfg.source,v=>{cfg.source=v;render();}));
  controls.append(sourceSection);
  const stats=node('div',undefined,'rs-sleep-section');
  stats.append(node('strong','Sleep Overlay Stats'));
  const checks=node('div',undefined,'rs-checks');
  for(const m of C.METRICS){
   if(m==='Yearly book goal'&&!annualAvailable())continue;
   const e=field('checkbox','');e.checked=cfg.metrics.includes(m);
   e.onchange=()=>{cfg.metrics=C.METRICS.filter(k=>k===m?e.checked:cfg.metrics.includes(k));draw();};checks.append(label(m,e));
  }
  stats.append(checks);controls.append(stats);
  const goal=field('number','Minutes',String(cfg.goal));goal.min=1;goal.max=1440;goal.onchange=()=>{cfg.goal=C.settings({...cfg,goal:Number(goal.value)}).goal;goal.value=cfg.goal;draw();};
  controls.append(label('Set Daily Goal (minutes)',goal));
  if(annualAvailable()){
   const year=field('number','Books',String(cfg.yearGoal));year.min=1;year.max=1000;
   year.onchange=()=>{cfg.yearGoal=C.settings({...cfg,yearGoal:Number(year.value)}).yearGoal;year.value=cfg.yearGoal;draw();};
   controls.append(label('Set Books Read Goal (Year)',year));
  }
  const position=node('div',undefined,'rs-sleep-section');position.append(node('strong','Sleep Overlay Position'),radioGrid(['Top','Middle','Bottom'],cfg.position,v=>{cfg.position=v;draw();}));controls.append(position);
  const appearance=disclosure('Sleep Overlay Appearance',cfg.border+' · '+cfg.decorator,appearanceOpen);
  appearance.ontoggle=()=>{appearanceOpen=appearance.open;};
  const updateAppearance=()=>{appearance.querySelector('summary small').textContent=cfg.border+' · '+cfg.decorator;draw();};
  appearance.append(node('small','Border style'),radioGrid(C.BORDERS,cfg.border,v=>{cfg.border=v;updateAppearance();}),
   node('small','Decorator'),radioGrid(C.DECORATORS,cfg.decorator,v=>{cfg.decorator=v;updateAppearance();}));
  controls.append(appearance);
  const describeDevice=()=>{const d=C.deviceInfo(cfg.device);return d[1]+' · '+d[2]+' × '+d[3];};
  const display=disclosure('Reader Display Screen Size',describeDevice(),deviceOpen);
  display.ontoggle=()=>{deviceOpen=display.open;};
  display.append(radioGrid(C.DEVICES.map(([id,name,w,h])=>[id,name,w+' × '+h]),cfg.device,v=>{
   cfg=C.settings({...cfg,device:v});display.querySelector('summary small').textContent=describeDevice();draw();
  },'rs-device-grid'));
  controls.append(display,info);
  controls.append(button('Save preferences',()=>run(async()=>{await write(api,configPath,new TextEncoder().encode(JSON.stringify(C.sharedSettings(cfg))));message('Preferences saved.');})));
  controls.append(button('Refresh Sleep Overlay',()=>run(async()=>{
   if(!cfg.metrics.length)throw Error('Choose at least one metric.');
   if(cfg.width*cfg.height>2000000)throw Error('Display dimensions exceed the overlay limit.');
   if(cfg.source==='All devices')await loadRemote();else await loadLocal();
   if(await bytes('/sleep-overlay.bmp'))throw Error('A BMP overlay already takes priority. Remove it in File Manager before creating a PNG overlay.');
   await O.ownerStage(overlayIo);
   const c=document.createElement('canvas');O.drawOverlay(c,C.metricRows(cfg.source==='All devices'?remote:local,cfg,C.today()),cfg);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob||blob.size>256*1024)throw Error('Overlay is too large for the reader.');
   const data=new Uint8Array(await blob.arrayBuffer());
   await write(api,configPath,new TextEncoder().encode(JSON.stringify(C.sharedSettings(cfg))));
   await O.publishOverlay(overlayIo,data);
   message('Sleep overlay refreshed. Set a compatible transparent sleep mode on the reader.');
  })));
  controls.append(button('Remove our overlay',()=>run(async()=>{
   if(!await O.removeOverlay(overlayIo)){message('No PNG overlay installed.');return;}
   message('Reading Statistics overlay removed.');
  })));
  controls.append(node('small','Refresh manually to update sleep statistics. Use Cover + Transparent or a compatible transparent sleep mode. Existing wallpaper files are not changed.'),node('small','Reader display is detected when available. Override it above if necessary. Native statistics sleep-screen settings remain separate.'));
  preview.onclick=()=>preview.classList.toggle('rs-preview-large');canvas.tabIndex=0;canvas.setAttribute('aria-label','Sleep overlay preview. Enter to enlarge.');canvas.onkeydown=e=>{if(e.key==='Enter')preview.classList.toggle('rs-preview-large');};draw();
 }
 function serverPanel(content){
  content.append(node('small','Connect your sync account to view combined reading statistics across all your devices.'));
  if(loginProblem)content.append(node('p',loginProblem,'rs-login-error'));
  if(credentials){
   content.append(row(node('strong',credentials.provider==='techy'?'Techy-Notes Sync':'CrossPoint Sync'),node('small',credentials.user)));
   if(remote)content.append(node('strong',C.duration(remote.seconds)+' all-time reading'));
   else content.append(node('small','Server statistics are unavailable. Refresh to retry.'));
   content.append(node('small',remembered?'Login remembered on this reader.':'Login active for this browser session.'));
   content.append(row(button('Refresh server statistics',()=>run(async()=>{await loadRemote();message('Server statistics updated.');})),
    button('Disconnect',()=>run(async()=>{clearAccount();await forgetLogin();loginProblem='';message('Disconnected. Saved login removed.');}))));
  }else{
   content.append(button('Clear saved server statistics',()=>run(async()=>{await removeFile(snapshotPath);message('Saved overlay statistics cleared.');})));
   if(savedLoginExists)content.append(button('Remove saved login',()=>run(async()=>{await forgetLogin();loginProblem='';message('Saved login removed.');})));
   const address=node('small',C.SERVERS.crosspoint),provider=select([['crosspoint','CrossPoint Sync'],['techy','Techy-Notes Sync']],'crosspoint',v=>address.textContent=C.SERVERS[v]);
   const u=field('text','Sync username'),pw=field('password','Sync password');u.autocomplete='username';pw.autocomplete='current-password';
   const remember=field('checkbox','');remember.checked=false;
   const warning=node('p','Your original password is not stored. A reusable authentication key is saved on your SD card. Anyone with access to this file could access your sync account. Only enable this on a trusted device.','rs-login-notice');
   warning.hidden=true;remember.onchange=()=>{warning.hidden=!remember.checked;};
   const rememberLabel=node('label',undefined,'rs-remember');rememberLabel.append(remember,node('span','Remember login on this reader'));
   content.append(provider,address,label('Username',u),label('Password',pw),rememberLabel,warning,
    button('Connect & Verify',()=>{
     const user=u.value.trim(),save=remember.checked;
     if(!user||!pw.value){message('Enter your sync username and password.',true);render();return;}
     let next;try{next=C.loginRecord({version:1,provider:provider.value,user,key:C.md5(pw.value)});}catch(e){message(e.message,true);render();return;}finally{pw.value='';}
     run(async()=>{
      loginProblem='';
      // Do not leave an earlier account remembered when changing accounts.
      await forgetLogin();credentials=next;
      try{await loadRemote();}catch(e){clearAccount();throw e;}
      if(save){
       try{await write(api,loginPath,new TextEncoder().encode(JSON.stringify(next)));savedLoginExists=true;remembered=true;}
       catch(e){savedLoginExists=true;throw Error('Connected, but saving login failed. Use Disconnect to remove any saved copy.');}
      }
      message(save?'Connected. Login remembered on this reader.':'Connected.');
     });
    }));
  }
  content.append(node('small','Server refresh saves a small statistics snapshot on the reader for the native Sleep Overlay only. Disconnect clears it.'));
  content.append(node('small','Server sync is optional. Local reading statistics and sleep overlays work without an account.'));
  content.append(node('small','History uploads are not enabled yet. Continue using native sync to upload device history; this avoids duplicate sessions.'));
 }
 function render(){
  sub.textContent=localReady?C.duration(local.days.get(C.today())||0)+' today · '+C.streak(local,C.today())+'-day streak':'Local history unavailable';
  body.replaceChildren();const nav=node('nav',undefined,'rs-tabs');
  for(const t of ['Overview','Books','Sleep','Server']){const b=button(t,()=>{tab=t;message('');render();});b.classList.toggle('rs-active',tab===t);b.disabled=busy;nav.append(b);}body.append(nav);
  const content=node('div',undefined,'rs-content');body.append(content);
  if(tab==='Overview')overview(content);else if(tab==='Books')bookList(content);else if(tab==='Sleep')sleep(content);else serverPanel(content);
  if(notice){const n=node('p',notice,error?'rs-error':'rs-muted');n.setAttribute('role','status');content.append(n);}
  if(busy)content.querySelectorAll('button,input,select').forEach(e=>e.disabled=true);
 }
 try{const r=await fetch('/api/status',{cache:'no-store'});if(r.ok)detected=C.detectDevice((await r.json()).device);}catch{/* Other is the safe 480 x 800 default. */}
 cfg=C.settings(null,detected);
 try{const r=await readFile(configPath,true);if(r)cfg=C.settings(await r.json(),detected);}catch{message('Saved WebUI settings could not be loaded.',true);}
 try{await loadLocal();}catch(e){message(e.message,true);}
 try{
  const r=await readFile(loginPath,true);
  if(r){savedLoginExists=true;credentials=C.loginRecord(await r.json());remembered=true;}
  else{
   const old=await legacyLogin();
   if(old){savedLoginExists=true;await write(api,loginPath,new TextEncoder().encode(JSON.stringify(old)));await removeFile(legacyLoginPath);credentials=old;remembered=true;}
  }
 }catch(e){loginProblem='Saved server login could not be read. Remove it or sign in again.';clearAccount();}
 render();
 if(credentials){
  busy=true;render();
  try{await loadRemote();}catch(e){loginProblem=e.message||'Server connection unavailable.';}
  finally{busy=false;render();}
 }
}
if(typeof CrossPoint!=='undefined')CrossPoint.registerPlugin(mount);
})();
