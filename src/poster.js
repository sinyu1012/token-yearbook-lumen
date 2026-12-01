import {cosmicPlanet} from './cosmic.js';
import {highlight,highlightIcon} from './highlight.js';
import {formatTokens,formatMonthDay,SOURCES} from './data.js';
import {formatMoney,coverageLabel} from './pricing.js';
export const themes={night:{bg:'#030815',fg:'#f6f5ef',accent:'#d3ff40'},blue:{bg:'#102b51',fg:'#f6f5ef',accent:'#cce8ff'},paper:{bg:'#eae4d6',fg:'#18202d',accent:'#324c58'}};
const planetIcons=new Map();
function loadPlanetIcon(id){if(!planetIcons.has(id))planetIcons.set(id,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{planetIcons.delete(id);reject(Error('星球图标未能载入，请重试。'));};img.src=`/images/planets/${id}.webp`;}));return planetIcons.get(id);}
export async function drawPoster(canvas,stats,{name='',theme='night',demo=false,kind='cover'}={}){
 const planet=cosmicPlanet(stats.total);
 const icon=await loadPlanetIcon(planet.id);await document.fonts.ready;
 canvas.width=1080;canvas.height=1440;const ctx=canvas.getContext('2d');const c=themes[theme],annualModel=stats.modelRanking[0]?.[0];ctx.fillStyle=c.bg;ctx.fillRect(0,0,1080,1440);const sky=ctx.createRadialGradient(920,260,20,920,260,950);sky.addColorStop(0,'#54778d');sky.addColorStop(.35,'#18324b');sky.addColorStop(1,c.bg);ctx.fillStyle=sky;ctx.fillRect(0,0,1080,1440);for(let i=0;i<110;i++){ctx.fillStyle=i%3?'#ffffff55':'#d3ff4088';ctx.beginPath();ctx.arc((i*199+37)%1080,(i*347+61)%1440,i%4===0?1.8:.8,0,Math.PI*2);ctx.fill();}
 if(theme==='paper'){ctx.fillStyle='#eae4d6d9';ctx.fillRect(0,0,1080,1440);}else if(theme==='blue'){ctx.fillStyle='#123e7059';ctx.fillRect(0,0,1080,1440);}
 const shade=ctx.createLinearGradient(0,400,0,1440);shade.addColorStop(0,'transparent');shade.addColorStop(1,c.bg);ctx.fillStyle=shade;ctx.fillRect(0,400,1080,1040);ctx.textBaseline='alphabetic';
 const serif='"Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", Georgia, serif';const sans='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
 function text(value,x,y,size=28,color=c.fg,weight=400,font=sans,max=920){ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${font}`;let n=size;while(ctx.measureText(String(value)).width>max&&n>12){n--;ctx.font=`${weight} ${n}px ${font}`;}ctx.fillText(String(value),x,y);}
 function line(y){ctx.strokeStyle=c.fg;ctx.globalAlpha=.25;ctx.beginPath();ctx.moveTo(75,y);ctx.lineTo(1005,y);ctx.stroke();ctx.globalAlpha=1;}
 text('TOKEN YEARBOOK',75,82,23,c.fg,500);text(`${stats.year}  ·  TOKEN 年鉴`,75,120,20);text(name?`${name} 的年鉴`:'我的年度年鉴',650,84,23,c.fg,400,undefined,350);if(demo)text('示例报告',650,120,20);line(151);
 if(kind==='highlight'){
 const h=highlight(stats.cost),n=formatTokens(stats.total);
 text('我把这一年的好奇，',75,263,52,c.fg,400,serif);text('聊出了具体的形状。',75,336,52,c.fg,400,serif);
 if(annualModel)text('年度模型 · '+annualModel,75,390,25,c.accent,400,undefined,930);
 text(n.value+n.unit+' TOKENS',75,437,42,c.fg,400,'Arial,sans-serif');
 text(!stats.cost.hasPrice?'让用量，遇见具体的价格':stats.cost.complete?'按 API 单价折算':'已计价部分 · API 折算',75,521,26);
 text(stats.cost.hasPrice?formatMoney(stats.cost.amount):'尚未计价',68,692,160,c.accent,400,'Arial,sans-serif',940);
 text(h.line,75,802,30,c.fg,400,serif);text(h.title,75,882,57,c.accent,400,serif,930);
 const path=highlightIcon(h.kind).match(/<path d="([^"]+)"/)[1];ctx.save();ctx.translate(450,937);ctx.scale(1.5,1.5);ctx.strokeStyle=c.accent;ctx.lineWidth=2.3;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(new Path2D(path));ctx.restore();
 text('我的年度星球',75,1160,25,c.fg,400,serif);text(planet.name,75,1215,49,c.accent,400,serif,700);text(planet.identity,77,1260,23,c.fg,400,undefined,700);ctx.drawImage(icon,815,1100,185,185);line(1290);
 text(`${stats.first} — ${stats.last}${demo?' · 示例数据':''}`,75,1340,21);text('TOKEN YEARBOOK',75,1390,20);text(`${stats.year} · 灵感高光`,790,1390,20,c.fg,400,undefined,230);return canvas;
 }
 text('这一年，',75,255,63,c.fg,400,serif);text('我的灵感',75,342,63,c.fg,400,serif);text('有了回响。',75,429,63,c.fg,400,serif);
 text('我的年度星球',77,502,25,c.fg,400,serif);text(planet.name,75,571,58,c.accent,400,serif,700);text(planet.identity,77,616,25,c.fg,400,undefined,700);ctx.drawImage(icon,805,445,200,200);
 text(stats.persona[0],75,687,30,c.accent,400,serif);
 const n=formatTokens(stats.total);text(n.value+n.unit,68,868,155,c.fg,400,'Arial,sans-serif',930);text('TOKENS',77,920,25,c.fg,400,'Georgia,serif');text(`${stats.total.toLocaleString('en-US')} 个 Token`,535,920,23,c.fg,400,undefined,465);line(961);
 [[String(stats.active),'创作日'],[String(stats.longest),'最长连续天数'],[formatMonthDay(stats.peak[0]),'灵感巅峰']].forEach(([value,label],i)=>{const x=75+i*326;text(value,x,1050,66,c.fg,400,'Arial,sans-serif',280);text(label,x,1097,23);});
 text(stats.cost?.hasPrice?'$'+Math.trunc(stats.cost.amount).toLocaleString('en-US'):'尚未计价',75,1209,stats.cost?.hasPrice?54:38,c.fg,400,'Arial,sans-serif',280);text('年度 API 折算',75,1256,23,c.accent);
 text(SOURCES[stats.toolRanking[0][0]],401,1209,30,c.fg,400,undefined,280);text('年度搭档',401,1256,23,c.accent);
 if(annualModel){text(annualModel,727,1209,26,c.fg,400,undefined,280);text('年度模型',727,1256,23,c.accent);}
 line(1280);
 text(`${stats.first} — ${stats.last}${demo?' · 示例数据':''}`,75,1336,21,c.fg,400,undefined,930);text('TOKEN YEARBOOK',75,1390,19);text('每一次尝试，都算数。',745,1390,19,c.fg,400,undefined,270);
 return canvas;
}
export function canvasBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('图片生成失败，请重试。')),'image/png'));}
