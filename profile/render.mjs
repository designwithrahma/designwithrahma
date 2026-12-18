import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir=new URL('./',import.meta.url);
const cfg=JSON.parse(await readFile(new URL('config.json',dir),'utf8'));
const portrait=JSON.parse(await readFile(new URL('portrait.json',dir),'utf8'));
const font=(await readFile(new URL('assets/mono.woff',dir))).toString('base64');
let live=null;
try{live=JSON.parse(await readFile(new URL('data/github.json',dir),'utf8'));if(live.username.toLowerCase()!==cfg.username.toLowerCase())throw Error('data username mismatch');}catch(e){if(e.code!=='ENOENT')throw e;}
const themes={
 dark:{bg:'#111214',panel:'#1a1b20',border:'#303036',text:'#f4f1ee',muted:'#a0a0a9',accent:'#ff4148',empty:'#222127',grid:['#352127','#56232c','#9f2836','#e83742','#ff6e73'],face:['#292127','#62232b','#9d2835','#c82e3d','#f84c55','#ff8a87','#ffd1c9']},
 light:{bg:'#f9f7f5',panel:'#f0ebe8',border:'#dfd9d5',text:'#231e20',muted:'#695e62',accent:'#d11926',empty:'#e8e1de',grid:['#f0d7d5','#edb5b1','#e77977','#d62630','#aa1420'],face:['#7b1420','#ab1e2a','#c7313a','#dc5258','#ef7d7e','#f5aaa1','#f6d4c8']}
};
const glyphs={R:['11110','10001','10001','11110','10100','10010','10001'],A:['01110','10001','10001','11111','10001','10001','10001'],H:['10001','10001','10001','11111','10001','10001','10001'],M:['10001','11011','10101','10101','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111']};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const fmt=v=>v==null?'--':v.toLocaleString('en-US');
const cards=[];
const output=new URL('cards/',dir);await mkdir(output,{recursive:true});
for(const [mode,t] of Object.entries(themes)){
 const r=(x,y,w,h,fill,rx=3,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
 const tx=(x,y,s,size=22,color=t.text,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${esc(s)}</text>`;
 const anim=(s,delay=0,cls='rise')=>`<g class="${cls}" style="--d:${Math.round(delay)}ms">${s}</g>`;
 const base=(w,h,label,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><style>@font-face{font-family:DM;src:url(data:font/woff;base64,${font}) format('woff')}text{font-family:DM,'Courier New',monospace;font-weight:400}.rise,.build,.flip{animation-duration:12s;animation-delay:var(--d,0ms);animation-iteration-count:infinite;animation-timing-function:ease;transform-box:fill-box;transform-origin:center;opacity:1}.rise{animation-name:rise}.build{animation-name:build}.flip{animation-name:flip}@keyframes rise{0%{opacity:0;transform:translateY(8px)}12%,88%{opacity:1;transform:translateY(0)}96%{opacity:0;transform:translateY(-4px)}100%{opacity:0}}@keyframes build{0%{opacity:0;transform:scale(.35)}12%,88%{opacity:1;transform:scale(1)}96%,100%{opacity:0;transform:scale(.35)}}@keyframes flip{0%{opacity:0;transform:scaleY(.1)}12%,88%{opacity:1;transform:scaleY(1)}96%,100%{opacity:0;transform:scaleY(.1)}}@media(prefers-reduced-motion:reduce){.rise,.build,.flip{animation:none!important;opacity:1!important;transform:none!important}}</style>${r(1,1,w-2,h-2,t.bg,17,`stroke="${t.border}" stroke-width="2"`)}${content}</svg>`;
 const title=(label,cmd='')=>r(32,31,13,13,t.accent,2)+tx(56,44,label,22)+tx(1248,44,cmd,17,t.muted,'text-anchor="end"');
 const halfTitle=(label,cmd='')=>r(25,26,11,11,t.accent,2)+tx(47,38,label,20)+tx(604,38,cmd,15,t.muted,'text-anchor="end"');
 async function card(name,w,h,label,body){await writeFile(new URL(name+'-'+mode+'.svg',output),base(w,h,label,body));if(mode==='dark')cards.push({name,w,h,label});}
 // Header: identity on left; contribution-pixel silhouette on right.
 let header=tx(38,48,'DESIGN / DEVELOPMENT',19,t.muted)+tx(38,82,cfg.fullName,21,t.text);
 const nm=cfg.name.toUpperCase().slice(0,8); const cols=nm.length*6-1; const step=Math.min(21,Math.floor(770/(cols+2)));
 const ox=39,oy=101;
 for(let y=0;y<9;y++)for(let x=0;x<cols+2;x++){
  const letter=Math.floor((x-1)/6),col=(x-1)%6;const active=x>=1&&x<=cols&&y>0&&y<8&&col<5&&glyphs[nm[letter]]?.[y-1]?.[col]==='1';
  header+=r(ox+x*step,oy+y*step,step-3,step-3,t.empty,3);
  if(active)header+=anim(r(ox+x*step,oy+y*step,step-3,step-3,t.accent,3),x*35+y*12,'build');
 }
 header+=tx(39,oy+9*step+40,cfg.role,25,t.text)+tx(39,oy+9*step+73,cfg.tagline,19,t.muted);
 header+=r(39,385,9,9,t.accent,2)+tx(57,396,cfg.location,19,t.muted);
 // silhouette grid per theme, fixed empty grid and delayed active cells
 const ps=9,px=883,py=30;
 header+=r(866,14,389,392,t.panel,12);
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
   const v=portrait[y][x];header+=r(px+x*ps,py+y*ps,7.8,7.8,t.empty,1.1);
   if(v)header+=anim(r(px+x*ps,py+y*ps,7.8,7.8,t.face[v-1],1.1),(x+y)*14,'build');
 }
 await card('header',1280,420,cfg.name+' — '+cfg.role,header);
 let about=title('about','git log --graph');const rows=cfg.about;
 about+=r(45,83,2,Math.max(0,(rows.length-1)*47),t.border,1);
 rows.forEach((a,i)=>{const y=92+i*47;const hash=createHash('sha1').update(a.message).digest('hex').slice(0,7);about+=anim(r(40,y-13,12,12,i===0?t.accent:t.grid[2],2)+tx(69,y,hash,18,t.muted)+tx(168,y,(i===0?'(HEAD -> main) ':'')+a.message,21,t.text)+tx(1240,y,a.date,18,t.muted,'text-anchor="end"'),i*140);});
 await card('about',1280,112+Math.max(1,rows.length)*47,'About — personal timeline',about);
 let stack=title('toolkit','design + code');const sw=144,sh=100;
 cfg.stack.forEach((s,i)=>{const x=32+(i%8)*152,y=70+Math.floor(i/8)*111;stack+=anim(r(x,y,sw,sh,t.panel,9,`stroke="${t.border}"`)+r(x+8,y+9,7,7,s.color,2)+tx(x+72,y+48,s.symbol,29,s.color,'text-anchor="middle"')+tx(x+72,y+77,s.name,16,t.text,'text-anchor="middle"'),i*75,'flip');});
 await card('stack',1280,90+Math.ceil(cfg.stack.length/8)*111,'Design and development toolkit',stack);
 let st=halfTitle('activity','year + public totals');const metrics=[['Commits',live?.commits],['PRs',live?.prs],['Issues',live?.issues],['Stars',live?.stars],['Repos',live?.repos]];
 if(!live)st+=tx(25,72,'Waiting for GitHub sync',17,t.muted);
 const max=Math.max(1,...metrics.map(x=>Math.log1p(x[1]||0)));
 metrics.forEach(([name,v],i)=>{const x=36+i*117,n=v==null?0:Math.round(12*Math.log1p(v)/max);st+=tx(x+48,118,fmt(v),26,t.text,'text-anchor="middle"');for(let j=0;j<12;j++){st+=r(x,291-j*12.5,96,9.5,t.empty,2);if(j<n)st+=anim(r(x,291-j*12.5,96,9.5,t.grid[Math.min(4,Math.floor(j/3))],2),i*90+j*45,'build');}st+=tx(x+48,329,name,17,t.muted,'text-anchor="middle"');});
 st+=tx(25,366,'Stars & repos: owned public non-forks',15,t.muted);
 await card('stats',630,388,'GitHub activity statistics',st);
 let lang=halfTitle('languages','public repo bytes');
 let entries=Object.entries(live?.languages||{}).sort((a,b)=>b[1].bytes-a[1].bytes);
 if(entries.length>5){const other=entries.slice(5).reduce((n,e)=>n+e[1].bytes,0);entries=[...entries.slice(0,5),['Other',{bytes:other,color:'#888888'}]];}
 const total=entries.reduce((a,e)=>a+e[1].bytes,0);
 const shares=entries.map(([name,d])=>({name,color:d.color,raw:total?100*d.bytes/total:0}));
 const counts=shares.map(e=>Math.floor(e.raw));let remaining=total?100-counts.reduce((a,b)=>a+b,0):0;
 const order=shares.map((e,i)=>({i,frac:e.raw-counts[i]})).sort((a,b)=>b.frac-a.frac);
 for(let i=0;i<remaining;i++)counts[order[i].i]++;
 const squares=shares.flatMap((e,i)=>Array(counts[i]).fill(e.color));
 for(let i=0;i<100;i++){const x=25+(i%10)*27,y=79+Math.floor(i/10)*27;lang+=r(x,y,23,23,t.empty,3);if(squares[i])lang+=anim(r(x,y,23,23,squares[i],3),i*15,'build');}
 if(!total)lang+=tx(320,115,live?'No language data':'Waiting for sync',19,t.muted);
 shares.forEach((s,i)=>{const y=100+i*39;lang+=r(319,y-15,15,15,s.color,3)+tx(345,y,s.name,17,t.text)+tx(602,y,counts[i]+'%',17,t.muted,'text-anchor="end"');});
 lang+=tx(318,348,'1 square = 1%',16,t.muted);
 await card('languages',630,388,'Repository language distribution',lang);
 let streak=title('contributions','rolling 12 months');
 if(!live)streak+=tx(32,76,'Waiting for GitHub sync — no sample numbers',19,t.muted);
 const weeks=live?.weeks||Array.from({length:53},()=>({contributionDays:Array.from({length:7},(_,weekday)=>({weekday,contributionCount:0}))}));
 const days=live?.weeks.flatMap(w=>w.contributionDays)||[];
 let best=[],run=[];
 for(const d of days){if(d.contributionCount>0){run.push(d.date);if(run.length>best.length)best=[...run];}else run=[];}
 let current=0;let idx=days.length-1;if(idx>=0&&days[idx].contributionCount===0)idx--;while(idx>=0&&days[idx].contributionCount>0){current++;idx--;}
 const highlight=new Set(best);const maxC=Math.max(1,...days.map(d=>d.contributionCount));
 weeks.forEach((w,i)=>w.contributionDays.forEach(d=>{const x=32+i*15.5,y=96+d.weekday*20;const level=Math.ceil(Math.log1p(d.contributionCount)/Math.log1p(maxC)*5)-1;streak+=r(x,y,13,17,d.contributionCount?t.grid[Math.max(0,Math.min(4,level))]:t.empty,3);if(highlight.has(d.date))streak+=anim(r(x,y,13,17,t.accent,3),best.indexOf(d.date)*Math.min(35,1400/Math.max(1,best.length)),'build');}));
 streak+=r(886,82,1,157,t.border,0);
 [['TOTAL',live?.total],['CURRENT STREAK',live?current:null],['LONGEST STREAK',live?best.length:null]].forEach(([label,value],i)=>{const y=100+i*62;streak+=tx(915,y,label,15,t.muted)+tx(915,y+30,fmt(value)+(i&&value!=null?' days':''),27,t.text);});
 streak+=tx(32,257,best.length?'Longest: '+best[0]+' to '+best.at(-1):'Contribution calendar',17,t.muted);
 await card('streak',1280,284,'GitHub contribution calendar and streak',streak);
 await card('projects',1280,79,'Selected work',title('selected work','4 projects'));
 
 for(const [i,p] of cfg.projects.entries()){
  let b=r(25,25,12,12,t.accent,2)+tx(48,39,p.name,26,t.text)+tx(604,38,p.cta+' →',17,t.muted,'text-anchor="end"');
  b+=anim(tx(25,84,p.description,20,t.text),120);
  b+=r(25,112,11,11,p.color,5)+tx(46,123,p.language,17,t.muted);
  let x=25;for(const tag of p.tags){const wid=tag.length*10+22;b+=r(x,143,wid,29,t.panel,5)+tx(x+11,163,tag,15,t.muted);x+=wid+8;}
  await card('project-'+i,630,191,p.name+' — '+p.description,b);
 }
 for(const [i,p] of cfg.links.entries()){
  await card('link-'+i,246,86,p.name,r(15,19,46,46,t.panel,8)+tx(38,49,p.symbol,17,t.accent,'text-anchor="middle"')+tx(72,51,p.name,18,t.text));
 }
 let footer=tx(30,44,'$ git push origin main',21,t.text);
 for(let i=0;i<52;i++){footer+=r(31+i*23.4,60,19,17,t.empty,3)+anim(r(31+i*23.4,60,19,17,t.grid[3],3),i*30,'build');}
 footer+=anim(tx(30,104,'Everything up-to-date',18,t.muted),1500);
 await card('footer',1280,125,'Everything up-to-date',footer);
}
const get=n=>cards.find(c=>c.name===n);
const picture=(n,width)=>{const c=get(n);return `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" alt="${esc(c.label)}" width="${width}"></picture>`;};
const link=(url,body)=>`<a href="${esc(url)}">${body}</a>`;
const line=items=>'<p align="center">'+items.join(' ')+'</p>';
const lines=[line([picture('header','100%')]),line([picture('about','100%')]),line([picture('stack','100%')]),line([picture('stats','49%'),picture('languages','49%')]),line([picture('streak','100%')]),line([picture('projects','100%')])];
for(let i=0;i<cfg.projects.length;i+=2)lines.push(line(cfg.projects.slice(i,i+2).map((p,j)=>link(p.url,picture('project-'+(i+j),'49%')))));
lines.push(line(cfg.links.map((p,i)=>link(p.url,picture('link-'+i,'19%')))),line([picture('footer','100%')]));
const readme=lines.join('\n\n')+'\n<!-- Generated by profile/render.mjs; edit profile/config.json. -->\n';
await writeFile(new URL('../README.md',dir),readme);
console.log('Rendered '+cards.length*2+' SVGs'+(live?' using real GitHub data':' with waiting-for-sync placeholders'));
