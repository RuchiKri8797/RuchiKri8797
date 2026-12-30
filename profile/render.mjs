import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const config = JSON.parse(await fs.readFile(path.join(here, 'config.json'), 'utf8'));
const cardsDir = path.join(here, 'cards');
await fs.mkdir(cardsDir, { recursive: true });
let sharp = null, subsetFont = null, simpleIcons = null;
try { ({ default: sharp } = await import('sharp')); } catch {}
try { ({ default: subsetFont } = await import('subset-font')); } catch {}
try { simpleIcons = await import('simple-icons'); } catch {}

const palettes = {
 light: { bg:'#FBF3EC', border:'#EAD3CC', text:'#1E0B0C', muted:'#7A5E5A', shades:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'] },
 dark: { bg:'#140A0B', border:'#2E1A1C', text:'#FBF3EC', muted:'#A98F8B', shades:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'] }
};
const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hash = s => createHash('sha1').update(s).digest('hex').slice(0,7);
const sample = {
 sample:true,
 stats:{commits:128,pullRequests:12,issues:8,stars:34,repos:9,totalContributions:286,currentStreak:4,longestStreak:18,longestStreakStart:'2026-03-02',longestStreakEnd:'2026-03-19'},
 languages:[{name:'Python',bytes:52000},{name:'JavaScript',bytes:26000},{name:'HTML',bytes:12000},{name:'CSS',bytes:9000},{name:'Jupyter Notebook',bytes:5000}],
 calendar:Array.from({length:371},(_,i)=>{const d=new Date(Date.UTC(2026,0,1+i));const v=((i*13+i%7*9)%11)>5?((i*7)%5):0;return {date:d.toISOString().slice(0,10),contributionCount:v};})
};
let data = sample;
try { const raw = JSON.parse(await fs.readFile(path.join(here,'data/github.json'),'utf8')); if (raw?.sample === false) data = raw; } catch {}
const isSample = data.sample !== false;
const sampleTag = p => isSample ? `<text x="${p}" y="34" class="sample">SAMPLE DATA</text>` : '';
const style = p => `
  @font-face{font-family:JB;src:url(data:font/woff2;base64,${fontB64}) format('woff2')}*{box-sizing:border-box}
  .bg{fill:${p.bg}}.border{stroke:${p.border};fill:none}.ink{fill:${p.text}}.muted{fill:${p.muted}}.sample{font:700 11px JB,monospace;letter-spacing:1px;fill:${p.muted}}
  text{font-family:JB,ui-monospace,monospace}.sq{opacity:1;transform-box:fill-box;transform-origin:center;animation:pop 11.5s infinite;animation-delay:var(--d,0s)}
  .sweep{animation:sweep 11.5s infinite}.line{stroke:${p.muted};stroke-width:2;fill:none;stroke-dasharray:500;stroke-dashoffset:500;animation:draw 11.5s infinite}
  @keyframes pop{0%,5%{opacity:0;transform:scale(.25)}18%,83%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(.25)}}
  @keyframes draw{0%,5%{stroke-dashoffset:500}25%,83%{stroke-dashoffset:0}94%,100%{stroke-dashoffset:500}}
  @keyframes sweep{0%,28%{transform:translateX(-260px);opacity:0}42%{opacity:.55}62%,100%{transform:translateX(680px);opacity:0}}
  @media(prefers-reduced-motion:reduce){.sq,.sweep,.line{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}
`;
let fontB64='';
try {
  const fontPath='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf';
  const font=await fs.readFile(fontPath);
  if (subsetFont) { const subset=await subsetFont(font,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,;:/()_+-<>@!#%&', {targetFormat:'woff2'}); fontB64=Buffer.from(subset).toString('base64'); }
  else fontB64=font.toString('base64');
} catch { fontB64=''; }
const wrap = (w,h,p,body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${style(p)}</style><rect class="bg" width="${w}" height="${h}" rx="22"/><rect class="border" x="1" y="1" width="${w-2}" height="${h-2}" rx="21"/>${body}</svg>`;
const square=(x,y,s,fill,i=0,rx=2)=>`<rect class="sq" style="--d:${(i%100)*.018}s" x="${x}" y="${y}" width="${s}" height="${s}" rx="${rx}" fill="${fill}"/>`;
const write=async(name,svg)=>{await fs.writeFile(path.join(cardsDir,name),svg);};
const name=config.shortName.toUpperCase().slice(0,8);
const pixelFont={R:['11110','10001','10001','11110','10100','10010','10001'],U:['10001','10001','10001','10001','10001','10001','11111'],C:['01111','10000','10000','10000','10000','10000','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],A:['01110','10001','10001','11111','10001','10001','10001'],K:['10001','10010','10100','11000','10100','10010','10001'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],Y:['10001','10001','01010','00100','00100','00100','00100']};
const lerpHex=(c0,c1,u)=>{const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];const a=p(c0),b=p(c1);return '#'+a.map((v,k)=>Math.round(v+(b[k]-v)*u).toString(16).padStart(2,'0')).join('');};
const sampleRamp=(v,stops)=>{const t=Math.max(0,Math.min(1,v));for(let i=0;i<stops.length-1;i++){const [t0,c0]=stops[i],[t1,c1]=stops[i+1];if(t>=t0&&t<=t1)return lerpHex(c0,c1,(t-t0)/(t1-t0));}return stops[stops.length-1][1];};
const header=async(p,mode)=>{
 const grid=48;
 const cellBg=mode==='dark'?'#1B0B0C':'#F2E4DF';
 const stops=mode==='dark'
  ?[[0,'#1D0A0C'],[0.16,'#450B10'],[0.36,'#8B1016'],[0.58,'#D21920'],[0.76,'#EE3D3F'],[0.90,'#F67A72'],[1,'#FCD2C8']]
  :[[0,'#46060A'],[0.22,'#8A0C12'],[0.45,'#D11A20'],[0.70,'#EA625A'],[0.88,'#F4A8A0'],[1,'#F8CEC6']];
 const photo=path.resolve(root,config.photo);
 let rgba=[];
 try {
  if(sharp){
   const {data:raw,info}=await sharp(photo).ensureAlpha().resize(grid,grid,{fit:'cover',position:'attention'}).raw().toBuffer({resolveWithObject:true});
   for(let i=0;i<grid*grid;i++){const l=(raw[i*info.channels]+raw[i*info.channels+1]+raw[i*info.channels+2])/(3*255);const a=raw[i*info.channels+3]/255;rgba.push([l,a]);}
  } else {
   const ppm=path.join(here,'data','photo.ppm');
   await execFileAsync('convert',[photo,'-resize',`${grid}x${grid}^`,'-gravity','center','-extent',`${grid}x${grid}`,'-colorspace','gray','-depth','8',`ppm:${ppm}`]);
   const b=await fs.readFile(ppm);const start=b.indexOf(Buffer.from('\n255\n'))+5;
   for(let i=0;i<grid*grid;i++)rgba.push([(b[start+i]??0)/255,1]);
  }
 } catch {
  for(let i=0;i<grid*grid;i++)rgba.push([0.1,0]);
 }
 let photoCells='';
 for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
  const [l,a]=rgba[y*grid+x];
  const px=46+x*7,py=42+y*7;
  if(a<0.04){
   photoCells+=`<rect x="${px}" y="${py}" width="5.6" height="5.6" rx="1.2" fill="${cellBg}"/>`;
  } else {
   const fg=sampleRamp(l,stops);
   const col=a>=0.98?fg:lerpHex(cellBg,fg,a);
   photoCells+=square(px,py,5.6,col,x+y,1.2);
  }
 }
 let nameCells='';let cursor=450;
 for(const ch of name){
  const rows=pixelFont[ch]??pixelFont.R;
  for(let y=0;y<7;y++)for(let x=0;x<5;x++){
   const rx=cursor+x*24,ry=108+y*24;
   if(rows[y][x]==='1')nameCells+=square(rx,ry,19.5,p.shades[3],cursor/20+x+y*2,3);
   else nameCells+=`<rect x="${rx}" y="${ry}" width="19.5" height="19.5" rx="3" fill="${cellBg}"/>`;
  }
  cursor+=150;
 }
 const body=`${photoCells}${nameCells}<rect class="sweep" x="440" y="96" width="120" height="190" fill="white" opacity=".0"/><text x="450" y="328" class="ink" font-size="18.5">${esc(config.role)}</text><rect x="450" y="352" width="10" height="10" rx="2" fill="${p.shades[3]}"/><text x="470" y="362" class="muted" font-size="15.5">${esc(config.location)}</text>`;
 return wrap(1280,420,p,body);
};
const about=(p)=>{let b=`<text x="40" y="55" class="ink" font-size="25">$ git log --graph --oneline</text>`;b+=`<path class="line" d="M58 85 V310"/>`;config.about.forEach((c,i)=>{const y=112+i*60;b+=square(48,y-15,18,p.shades[3],i,3)+`<text x="82" y="${y}" class="muted" font-size="13">${hash(c.message+c.date)}</text><text x="180" y="${y}" class="ink" font-size="17">${esc(c.message)}${i===0?'  (HEAD -&gt; main)':''}</text><text x="1135" y="${y}" class="muted" font-size="12" text-anchor="end">${esc(c.date)}</text>`;});return wrap(1280,340,p,b);};
const iconKeys={Python:'siPython',JavaScript:'siJavascript','Node.js':'siNodedotjs',React:'siReact',Flask:'siFlask',HTML5:'siHtml5',CSS3:'siCss3',Git:'siGit',GitHub:'siGithub',TensorFlow:'siTensorflow','Scikit-learn':'siScikitlearn',Pandas:'siPandas',NumPy:'siNumpy',SQL:'siMysql',AWS:'siAmazonaws','Google Cloud':'siGooglecloud'};
const iconMark=(label,p,x,y,size)=>{const icon=simpleIcons?.[iconKeys[label]];if(icon)return `<svg x=\"${x}\" y=\"${y}\" width=\"${size}\" height=\"${size}\" viewBox=\"0 0 24 24\"><path d=\"${icon.path}\" fill=\"${p.text}\"/></svg>`;return `<path d=\"M${x+size*.2} ${y+size*.5} L${x+size*.5} ${y+size*.2} L${x+size*.8} ${y+size*.5} L${x+size*.5} ${y+size*.8} Z\" stroke=\"${p.text}\" stroke-width=\"2\" fill=\"none\"/>`;};
const stack=(p)=>{let b=`<text x=\"40\" y=\"52\" class=\"ink\" font-size=\"25\">$ cat stack.txt</text>`;config.stack.slice(0,16).forEach((v,i)=>{const x=40+(i%8)*150,y=82+Math.floor(i/8)*105;b+=square(x+43,y,58,p.shades[2+i%3],i,8)+iconMark(v,p,x+59,y+14,28)+`<text x=\"${x+72}\" y=\"${y+82}\" class=\"ink\" font-size=\"12\" text-anchor=\"middle\">${esc(v.slice(0,14))}</text>`;});return wrap(1280,300,p,b);};
const stats=(p)=>{const keys=[['COMMITS',data.stats.commits],['PULL REQUESTS',data.stats.pullRequests],['ISSUES',data.stats.issues],['STARS',data.stats.stars],['REPOS',data.stats.repos]];let b=`${sampleTag(480)}<text x="30" y="45" class="ink" font-size="22">$ git stats</text>`;keys.forEach(([label,val],i)=>{const x=35+i*112,h=32+Math.log10(Number(val)+1)*95;b+=`<text x="${x+30}" y="${220-h-15}" class="ink" font-size="16" text-anchor="middle">${Number(val).toLocaleString('en-US')}</text>`;for(let j=0;j<Math.max(1,Math.round(h/14));j++)b+=square(x,220-(j+1)*14,58,p.shades[Math.min(4,1+Math.floor(j/2))],i*20+j,3);b+=`<text x="${x+29}" y="245" class="muted" font-size="10" text-anchor="middle">${label}</text>`;});return wrap(630,270,p,b);};
const languages=(p)=>{const langs=data.languages.slice(0,5);const total=langs.reduce((n,l)=>n+l.bytes,0)||1;let b=`${sampleTag(480)}<text x="30" y="45" class="ink" font-size="22">$ language mix</text>`;let squares='';const fills=langs.map(l=>({name:l.name,percent:l.bytes/total*100}));let counts=fills.map(f=>Math.round(f.percent));counts[counts.length-1]+=100-counts.reduce((a,c)=>a+c,0);const cells=counts.flatMap((n,i)=>Array(n).fill(i));for(let i=0;i<100;i++){const col=cells[i]??0;squares+=square(34+(i%10)*26,68+Math.floor(i/10)*26,19,p.shades[Math.min(4,1+col)],i,3);}b+=squares;langs.forEach((l,i)=>{b+=square(330,82+i*34,12,p.shades[Math.min(4,1+i)],i,2)+`<text x="352" y="93" class="ink" font-size="13">${esc(l.name)}</text><text x="575" y="93" class="muted" font-size="12" text-anchor="end">${(l.bytes/total*100).toFixed(1)}%</text>`;});return wrap(630,370,p,b);};
const streak=(p)=>{let b=`<text x="40" y="50" class="ink" font-size="24">$ contributions --year</text>`;const days=data.calendar.slice(-364);days.forEach((d,i)=>{const x=40+(i%52)*20,y=85+Math.floor(i/52)*23;const level=Math.min(4,Math.floor(Math.log2((d.contributionCount??0)+1)));b+=square(x,y,14,p.shades[level],i,2);});const s=data.stats;b+=`<text x="1110" y="130" class="ink" font-size="34" text-anchor="middle">${s.totalContributions}</text><text x="1110" y="155" class="muted" font-size="12" text-anchor="middle">CONTRIBUTIONS</text><text x="1110" y="220" class="ink" font-size="30" text-anchor="middle">${s.currentStreak}</text><text x="1110" y="245" class="muted" font-size="12" text-anchor="middle">CURRENT STREAK</text><text x="1110" y="310" class="ink" font-size="30" text-anchor="middle">${s.longestStreak}</text><text x="1110" y="335" class="muted" font-size="12" text-anchor="middle">LONGEST STREAK</text><text x="40" y="285" class="muted" font-size="12">Longest streak: ${esc(s.longestStreakStart??'—')} → ${esc(s.longestStreakEnd??'—')}</text>`;return wrap(1280,380,p,b);};
const portfolioBanner=(p)=>{
 const url=(config.portfolioUrl??'https://portfolio-3-3521.onrender.com/').replace(/^https?:\/\//,'').replace(/\/$/,'');
 return wrap(1280,76,p,`<circle cx="44" cy="38" r="11" stroke="${p.shades[3]}" stroke-width="2" fill="none"/><ellipse cx="44" cy="38" rx="5" ry="11" stroke="${p.shades[3]}" stroke-width="1.6" fill="none"/><line x1="33" y1="38" x2="55" y2="38" stroke="${p.shades[3]}" stroke-width="1.6"/><text x="72" y="44" class="ink" font-size="18">$ open ${esc(url)}</text><rect x="990" y="18" width="252" height="40" rx="10" fill="${p.shades[3]}"/><text x="1116" y="44" fill="#FBF3EC" font-size="15" font-weight="700" text-anchor="middle">VISIT PORTFOLIO →</text>`);
};
const projectCard=(p,pr,i)=>{let b=`<text x="30" y="48" class="ink" font-size="22">${esc(pr.name)}</text><circle cx="40" cy="83" r="6" fill="${p.shades[3]}"/><text x="58" y="88" class="muted" font-size="13">${esc(pr.language)}</text><text x="30" y="125" class="ink" font-size="14">${esc(String(pr.description??'').slice(0,72))}</text>`;pr.tags.slice(0,3).forEach((t,j)=>{const x=30+j*180;b+=`<rect x="${x}" y="160" width="154" height="27" rx="7" fill="${p.shades[0]}"/><text x="${x+77}" y="178" class="muted" font-size="11" text-anchor="middle">${esc(t)}</text>`;});return wrap(630,215,p,b);};
const linkCard=(p,l)=>{
 const key=({instagram:'siInstagram',github:'siGithub',linkedin:'siLinkedin',gmail:'siGmail'})[l.icon]??'';
 const icon=simpleIcons?.[key];
 const mark=l.icon==='globe'
  ? `<circle cx="12" cy="12" r="9" stroke="${p.text}" stroke-width="2" fill="none"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="${p.text}" stroke-width="1.8" fill="none"/><line x1="3" y1="12" x2="21" y2="12" stroke="${p.text}" stroke-width="1.8"/>`
  : icon?`<path d="${icon.path}" fill="${p.text}"/>`:`<path d="M5 12h14M13 6l6 6-6 6" stroke="${p.text}" stroke-width="2.2" fill="none"/>`;
 return wrap(290,88,p,`<rect x="18" y="18" width="52" height="52" rx="10" fill="${p.shades[1]}"/><svg x="30" y="30" width="28" height="28" viewBox="0 0 24 24">${mark}</svg><text x="88" y="51" class="ink" font-size="17">${esc(l.label)}</text>`);
};
const footer=(p)=>{let b=`<text x="40" y="56" class="ink" font-size="18">$ git push origin main</text>`;for(let i=0;i<40;i++)b+=square(40+i*29,82,20,p.shades[Math.min(4,Math.floor(i/9))],i,3);b+=`<text x="40" y="137" class="muted" font-size="16">Everything up-to-date</text>`;return wrap(1280,170,p,b);};
for(const [mode,p] of Object.entries(palettes)){
 await write(`header-v2-${mode}.svg`,await header(p,mode));
 await write(`portfolio-banner-${mode}.svg`,portfolioBanner(p));
 await write(`about-${mode}.svg`,about(p)); await write(`stack-${mode}.svg`,stack(p)); await write(`stats-${mode}.svg`,stats(p)); await write(`languages-${mode}.svg`,languages(p)); await write(`streak-${mode}.svg`,streak(p));
 await write(`projects-heading-${mode}.svg`,wrap(1280,90,p,`<text x="40" y="57" class="ink" font-size="26">$ ls ./featured-projects (${config.projects.length})</text>`));
 for(let i=0;i<config.projects.length;i++) await write(`project-v2-${i+1}-${mode}.svg`,projectCard(p,config.projects[i],i));
 for(let i=0;i<config.links.length;i++) await write(`link-v2-${i+1}-${mode}.svg`,linkCard(p,config.links[i]));
 await write(`footer-${mode}.svg`,footer(p));
}
const picture=(name,alt,width,link=null)=>{const el=`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" width="${width}" alt="${esc(alt)}" /></picture>`;return link?`<a href="${esc(link)}">${el}</a>`:el;};
let md=`<!-- Generated by profile/render.mjs. Edit only profile/config.json. -->\n\n`;
md+=picture('header-v2','Pixel-art profile header for Ruchi', '100%')+'\n\n';
md+=picture('portfolio-banner','Visit Ruchi Kumari live portfolio website','100%',config.portfolioUrl??'https://portfolio-3-3521.onrender.com/')+'\n\n';
md+=picture('about','Git-style about and commit timeline','100%')+'\n\n';
md+=picture('stack','Technology stack square tiles','100%')+'\n\n';
md+=`<p align="center">\n${picture('stats','GitHub activity statistics','49%')} ${picture('languages','Programming language distribution','49%')}\n</p>\n\n`;
md+=picture('streak','Yearly contribution graph and streak statistics','100%')+'\n\n';
md+=picture('projects-heading','Featured projects heading','100%')+'\n\n';
md+=`<p align="center">\n`+config.projects.map((pr,i)=>picture(`project-v2-${i+1}`,`${pr.name}: ${pr.description}`,'49%',pr.url)).join(' ')+'\n</p>\n\n';
md+=`<p align="center">\n`+config.links.map((l,i)=>picture(`link-v2-${i+1}`,`${l.label} profile link`,'23%',l.url)).join(' ')+'\n</p>\n\n';
md+=picture('footer','Git push status footer','100%')+'\n';
await fs.writeFile(path.join(root,'README.md'),md);
console.log(`Rendered ${Object.keys(palettes).length} themes of SVG cards and README.md${isSample?' (sample data labelled on data cards)':''}.`);
