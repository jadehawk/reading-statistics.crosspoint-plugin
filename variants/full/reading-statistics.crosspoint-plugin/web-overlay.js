/* Small monochrome ornaments; transparent outside the statistics card. */
(function(root){
'use strict';
function motif(ctx,style,x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.lineWidth=1.5;ctx.strokeStyle='#222';ctx.fillStyle='#222';ctx.lineCap='round';ctx.lineJoin='round';
 const path=(pts,close=false)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));if(close)ctx.closePath();ctx.stroke();};
 const circle=(a,b,r,fill=false)=>{ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);fill?ctx.fill():ctx.stroke();};
 if(style==='Tiny books'){for(let i=0;i<3;i++){ctx.strokeRect(3+i*6,5+(i%2)*3,5,15-(i%2)*3);path([[4+i*6,10],[7+i*6,10]]);}}
 if(style==='Flowers'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;circle(12+Math.cos(a)*5,10+Math.sin(a)*5,3);}circle(12,10,2,true);path([[12,17],[12,23],[17,19]]);}
 if(style==='Cats'){path([[4,15],[4,4],[10,9],[15,9],[21,4],[21,15],[18,20],[7,20],[4,15]]);circle(9,13,1,true);circle(16,13,1,true);path([[11,16],[13,17],[15,16]]);path([[1,14],[6,16]]);path([[19,16],[23,14]]);}
 if(style==='Dogs'){path([[6,8],[3,4],[1,13],[5,16],[7,19],[17,19],[20,15],[23,13],[20,4],[17,8],[6,8]]);circle(9,12,1,true);circle(15,12,1,true);circle(12,15,2,true);}
 if(style==='Birds'){ctx.beginPath();ctx.ellipse(11,14,8,5,-.15,0,Math.PI*2);ctx.stroke();circle(16,7,4);circle(17,6,.8,true);path([[20,7],[24,9],[20,10]]);path([[9,19],[8,22],[13,22]]);path([[4,13],[1,7],[8,11]]);}
 if(style==='Airplanes'){
  // Small symmetric aircraft silhouette; no external images or emoji fonts.
  ctx.beginPath();ctx.moveTo(12,2);ctx.lineTo(14,9);ctx.lineTo(23,14);ctx.lineTo(23,17);
  ctx.lineTo(14,14);ctx.lineTo(14,19);ctx.lineTo(18,22);ctx.lineTo(18,24);
  ctx.lineTo(12,22);ctx.lineTo(6,24);ctx.lineTo(6,22);ctx.lineTo(10,19);
  ctx.lineTo(10,14);ctx.lineTo(1,17);ctx.lineTo(1,14);ctx.lineTo(10,9);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
function drawOverlay(canvas,rows,c){
 canvas.width=c.width;canvas.height=c.height;
 const ctx=canvas.getContext('2d'),scale=c.width/480;ctx.scale(scale,scale);
 const W=480,H=c.height/scale,inset=16,w=W-2*inset,h=46+rows.length*30;
 const top=40/scale+2,bottom=64/scale+2;
 if(!rows.length||h+top+bottom>H)throw Error('Choose fewer metrics or a taller display.');
 const y=c.position==='Top'?top:c.position==='Middle'?(H-h)/2:H-h-bottom;ctx.translate(inset,y);
 ctx.fillStyle='#fff';ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
 if(c.border==='Ripped paper'||c.border==='Receipt'){
  const step=c.border==='Receipt'?12:19;ctx.moveTo(0,7);
  for(let x=0;x<w;x+=step)ctx.lineTo(x,c.border==='Receipt'?(x%(step*2)===0?0:7):[2,7,1,5,0][Math.floor(x/step)%5]);
  ctx.lineTo(w,7);ctx.lineTo(w,h-7);
  for(let x=w;x>0;x-=step)ctx.lineTo(x,c.border==='Receipt'?(Math.round(x/step)%2?h-7:h):h-[2,7,1,5,0][Math.round(x/step)%5]);
  ctx.lineTo(0,h-7);ctx.closePath();
 }else if(ctx.roundRect)ctx.roundRect(0,0,w,h,12);else ctx.rect(0,0,w,h);
 ctx.fill();ctx.stroke();ctx.fillStyle='#111';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('READING STATISTICS',w/2,27);
 motif(ctx,c.decorator,12,7,23);motif(ctx,c.decorator,w-35,7,23);
 ctx.beginPath();if(c.border==='Receipt')ctx.setLineDash([4,4]);ctx.moveTo(14,36);ctx.lineTo(w-14,36);ctx.stroke();ctx.setLineDash([]);
 rows.forEach(([label,value],i)=>{const yy=60+i*30;ctx.textAlign='left';ctx.font='22px '+(c.border==='Receipt'?'monospace':'sans-serif');ctx.fillText(label,16,yy,w/2);ctx.textAlign='right';ctx.font='bold 22px '+(c.border==='Receipt'?'monospace':'sans-serif');ctx.fillText(value,w-16,yy,w/2);});
 return canvas;
}
const equalBytes=(a,b)=>!!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
// Keep the matching copy until the new live PNG is safely published.
// Both slots survive plugin removal and are shared with the Full editor.
const LIVE='/sleep-overlay.png',OWNER='/rs-overlay-owner.png',PENDING='/rs-overlay-pending.png';
async function ownerStage(io){
 const existing=await io.read(LIVE);
 if(!existing)return OWNER;
 if(equalBytes(existing,await io.read(OWNER)))return PENDING;
 if(equalBytes(existing,await io.read(PENDING))||equalBytes(existing,await io.read(io.legacy)))return OWNER;
 throw Error('Another sleep overlay exists. It was not replaced. Back it up or remove it in File Manager first.');
}
async function publishOverlay(io,data){
 const stage=await ownerStage(io);
 await io.write(stage,data);
 await io.write(LIVE,data);
 if(stage===PENDING)await io.write(OWNER,data);
 await io.remove(PENDING);await io.remove(io.legacy);
}
async function removeOverlay(io){
 const existing=await io.read(LIVE);
 if(!existing)return false;
 await ownerStage(io);
 await io.remove(LIVE);
 await io.remove(OWNER);await io.remove(PENDING);await io.remove(io.legacy);
 return true;
}
const api={drawOverlay,equalBytes,ownerStage,publishOverlay,removeOverlay};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReadingStatsWebOverlay=api;
})(globalThis);
