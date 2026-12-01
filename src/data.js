export const SOURCES = {codex:'Codex',claude:'Claude Code',cowork:'Claude Cowork',hermes:'Hermes',gemini:'Gemini CLI',kimi:'Kimi Code',opencode:'OpenCode',openclaw:'OpenClaw',dsh:'DSH',antigravity:'Antigravity',workbuddy:'WorkBuddy',other:'其他工具'};
const aliases={'claude code':'claude','claude-code':'claude','claude_code':'claude','claude cowork':'cowork','claude-cowork':'cowork','hermes agent':'hermes','hermes-agent':'hermes','claude_cowork':'cowork','kimi code':'kimi','kimi-code':'kimi','gemini cli':'gemini'};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const sum=(a,b)=>{const n=a+b;if(!Number.isSafeInteger(n))throw Error('Token 总量超出安全整数范围。');return n;};
export function number(value,label){if(value===undefined||value===null||value==='')return 0;const n=Number(value);if(!['number','string'].includes(typeof value)||!Number.isSafeInteger(n)||n<0)throw Error(`${label} 必须为非负整数。`);return n;}
function pick(row,keys){for(const k of keys)if(own(row,k)&&row[k]!==null&&row[k]!=='')return row[k];}
function date(value,annual=false){if(annual){if(typeof value==='string'&&/^20\d{2}$/.test(value)&&Number(value)<=new Date().getFullYear())return value;throw Error('年度汇总的 date 须为四位年份。');}if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('日期须为有效的 YYYY-MM-DD（例如 2026-11-18）。');if(value<'2000-01-01'||value>new Date().toLocaleDateString('sv-SE'))throw Error('记录日期不能早于 2000 年或晚于今天。');return value;}
function source(value){const s=String(value||'other').trim().toLowerCase();return aliases[s]|| (own(SOURCES,s)?s:'other');}
export function normalize(row,defaultSource='other'){
 if(!row||typeof row!=='object'||Array.isArray(row))throw Error('每条记录必须是一个对象。');
 const src=source(row.source||defaultSource);
 const input=number(pick(row,['inputTokens','input_tokens','promptTokenCount']),'输入 Token');
 let output=number(pick(row,['outputTokens','output_tokens','candidatesTokenCount']),'输出 Token');
 const cacheRead=number(pick(row,['cacheReadTokens','cache_read_tokens','cache_read_input_tokens','cached_input_tokens','cachedContentTokenCount']),'缓存读取');
 const cacheCreation=number(pick(row,['cacheCreationTokens','cache_creation_tokens','cache_creation_input_tokens']),'缓存创建');
 const totalValue=pick(row,['totalTokens','provider_total_tokens','totalTokenCount','total_tokens']);
 let thinkingIncomplete=false;
 if(src==='gemini'){const thoughts=number(pick(row,['thoughts_tokens','thoughtsTokenCount']),'思考 Token');if(totalValue===undefined||number(totalValue,'总 Token')>=sum(sum(input,output),thoughts))output=sum(output,thoughts);else if(thoughts)thinkingIncomplete=true;}
 const hasBreakdown=['inputTokens','input_tokens','promptTokenCount','outputTokens','output_tokens','candidatesTokenCount','cacheReadTokens','cache_read_tokens','cache_read_input_tokens','cached_input_tokens','cachedContentTokenCount','cacheCreationTokens','cache_creation_tokens','cache_creation_input_tokens'].some(k=>own(row,k));
 if(totalValue===undefined&&!hasBreakdown)throw Error('没有可识别的 Token 字段。聊天文本、tokens_used 或总览数字不能替代逐日真实用量。');
 if(totalValue===undefined&&src==='other'&&(cacheRead||cacheCreation))throw Error('这份数据含缓存但没有总量，请先指定工具来源。');
 const expected=src==='codex'||src==='gemini'?sum(input,output):sum(sum(input,output),sum(cacheRead,cacheCreation));
 const total=totalValue===undefined?expected:number(totalValue,'总 Token');
 if(sum(input,output)>total||sum(cacheRead,cacheCreation)>total)throw Error('总量小于输入/输出或缓存细分，请检查数据口径。');
 if(['claude','cowork','hermes','kimi','opencode','openclaw','dsh','antigravity','workbuddy'].includes(src)&&expected>total)throw Error('该来源的缓存应单独计入总量，请检查数据。');
 if(src==='codex'&&cacheRead>input&&hasBreakdown)throw Error('Codex 缓存读取不能大于输入 Token。');
 const model=typeof row.model==='string'?row.model.trim().slice(0,80):'';
 const pricingBreakdown=!thinkingIncomplete&&row.pricing_incomplete!==true&&[['inputTokens','input_tokens','promptTokenCount'],['outputTokens','output_tokens','candidatesTokenCount'],['cacheReadTokens','cache_read_tokens','cache_read_input_tokens','cached_input_tokens','cachedContentTokenCount'],['cacheCreationTokens','cache_creation_tokens','cache_creation_input_tokens']].every(keys=>pick(row,keys)!==undefined);
 const pricingFactor=1;
 return {date:date(row.date,row.period==='year'),annual:row.period==='year',pricingFactor,source:src,model,input,output,cacheRead,cacheCreation,total,breakdown:hasBreakdown,pricingBreakdown};
}
export function parseCSV(text){
 const rows=[];let row=[],cell='',quoted=false,closed=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;}else if(c==='"'){if(cell||closed)throw Error('CSV 引号格式有误。');quoted=true;}else if(c===','||c==='\n'||c==='\r'){row.push(cell);cell='';closed=false;if(c!==','){if(row.some(x=>x!==''))rows.push(row);row=[];if(c==='\r'&&text[i+1]==='\n')i++;}}else{if(closed&&c.trim())throw Error('CSV 引号后出现多余内容。');cell+=c;}}
 if(quoted)throw Error('CSV 引号未闭合。');row.push(cell);if(row.some(x=>x!==''))rows.push(row);
 if(rows.length<2)throw Error('CSV 需要表头和至少一条记录。');const keys=rows.shift().map(x=>x.trim());if(new Set(keys).size!==keys.length)throw Error('CSV 表头重复。');if(!keys.includes('date'))throw Error('CSV 缺少 date 列。');return rows.map((r,i)=>{if(r.length!==keys.length)throw Error(`CSV 第 ${i+2} 行列数不一致。`);return Object.fromEntries(keys.map((k,j)=>[k,r[j]]));});
}
export function parseDocument(text,name='data.json',defaultSource='other'){
 text=text.replace(/^\uFEFF/,'');let data;
 if(name.toLowerCase().endsWith('.csv'))data=parseCSV(text);else{try{data=JSON.parse(text);}catch{throw Error('JSON 无法读取，请导入导出工具生成的 JSON，或使用标准 CSV。');}}
 let rows;let inferred=defaultSource;let kind='records';let timezone='来源日期';let skipped=0;let warnings=[];let demo=false;
 if(data&&typeof data==='object'&&!Array.isArray(data)){
  demo=data.demo===true;if(data.source)inferred=source(data.source);
  if(Array.isArray(data.failed_sources)&&data.failed_sources.length)warnings.push('导出工具未能读取部分来源：'+data.failed_sources.map(source).map(s=>SOURCES[s]).join('、'));
  if(data.coverage==='existing-parseable-logs')warnings.push('仅统计现有且成功解析的日志');
  if(typeof data.timezone==='string')timezone=data.timezone.slice(0,80);
  if(!data.source&&Array.isArray(data.sessions)&&data.sessions.length){const prefixes=new Set(data.sessions.map(s=>source(s.source||String(s.session_id||'').split(':')[0])));if(prefixes.size===1)inferred=[...prefixes][0];}
  if(Array.isArray(data.records))rows=data.records;
  else if(data.daily&&typeof data.daily==='object'){kind='daily';rows=Array.isArray(data.daily)?data.daily:Object.entries(data.daily).map(([d,v])=>({...v,date:d}));}
  else if(Array.isArray(data.sessions)){kind='sessions';rows=data.sessions;}
  else throw Error('需要 records、daily、sessions 数组，或逐日记录数组。');
 }else rows=data;
 if(!Array.isArray(rows)||rows.length===0)throw Error('文件中没有逐日用量记录。');if(rows.length>200000)throw Error('记录过多，请按年度导出后重试。');
 const flags=rows.map(r=>r?.is_demo===true||r?.is_demo==='true');if(flags.some(Boolean)&&!flags.every(Boolean))throw Error('示例数据不能与真实数据混合。');demo ||= flags.every(Boolean);
 const seen=new Set();const groups=new Map();
 for(let i=0;i<rows.length;i++){
  const raw=rows[i];let r;try{r=normalize(raw,inferred);}catch(e){throw Error(`第 ${i+1} 条：${e.message}`);}
  if(kind==='sessions'&&raw.session_id){const id=`${r.source}|${raw.session_id}|${r.date}`;if(seen.has(id)){skipped++;continue;}seen.add(id);}
  const key=[r.date,r.source,r.model,r.pricingFactor].join('|');const prev=groups.get(key);
  if(prev){if(kind!=='sessions')throw Error(`同一日期、来源和模型有重复汇总（${r.date}）。请先合并，避免重复计算。`);for(const field of ['input','output','cacheRead','cacheCreation','total'])prev[field]=sum(prev[field],r[field]);prev.breakdown&&=r.breakdown;prev.pricingBreakdown&&=r.pricingBreakdown;}else groups.set(key,r);
 }
 return {records:[...groups.values()],timezone,skipped,warnings,demo};
}
export function mergeDocuments(docs){if(docs.some(d=>d.demo)&&docs.some(d=>!d.demo))throw Error('示例数据不能与真实数据混合，请分别导入。');const seen=new Set();const records=[];for(const doc of docs)for(const row of doc.records){const key=[row.date,row.source,row.model,row.pricingFactor].join('|');if(seen.has(key))throw Error(`多个文件的 ${row.date} / ${SOURCES[row.source]} 数据重叠，请只保留一份。`);seen.add(key);records.push(row);}return records.sort((a,b)=>a.date.localeCompare(b.date));}
export function analyze(records,year){
 const selected=records.filter(r=>r.date.slice(0,4)===String(year)&&r.total>0);if(!selected.length)throw Error('这个年份没有大于零的 Token 记录，请选择其他年份。');
 const days=new Map(),sources=new Map(),models=new Map();let total=0,cache=0;let completeBreakdown=true;const monthly=Array(12).fill(0);const weekdays=Array(7).fill(0);
 for(const r of selected){total=sum(total,r.total);cache=sum(cache,sum(r.cacheRead,r.cacheCreation));completeBreakdown&&=r.breakdown;sources.set(r.source,sum(sources.get(r.source)||0,r.total));if(r.model)models.set(r.model,sum(models.get(r.model)||0,r.total));if(r.annual)continue;days.set(r.date,sum(days.get(r.date)||0,r.total));monthly[Number(r.date.slice(5,7))-1]=sum(monthly[Number(r.date.slice(5,7))-1],r.total);const w=new Date(`${r.date}T12:00:00Z`).getUTCDay();weekdays[w]=sum(weekdays[w],r.total);}
 if(!days.size)throw Error('没有逐日用量记录，暂时无法生成完整年鉴。');
 const dates=[...days.keys()].sort();const peaks=[...days].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));let longest=0,streak=0,last=-Infinity;
 for(const d of dates){const day=Date.parse(d)/86400000;streak=day===last+1?streak+1:1;longest=Math.max(longest,streak);last=day;}
 const toolRanking=[...sources].sort((a,b)=>b[1]-a[1]);const modelRanking=[...models].sort((a,b)=>b[1]-a[1]);const active=dates.length;
 let persona=active<7?['灵感启航者','每一个了不起的故事，都从第一次出发开始。']:longest>=14?['长期主义创作家','你把灵感写成了日常，也把日常写成了作品。']:sources.size>=3?['多面创造者','不止一种工具，也不止一种可能。']:peaks[0][1]/total>=0.2?['灵感爆发家','当灵感来敲门，你总能给它一个盛大的回应。']:['灵感实干家','想到的事，你真的有在一件件实现。'];
 return {year,total,cache,completeBreakdown,active,longest,first:dates[0],last:dates.at(-1),peak:peaks[0],peakTies:peaks.filter(p=>p[1]===peaks[0][1]).length,monthly,weekdays,days:Object.fromEntries(days),toolRanking,modelRanking,modelCoverage:[...models.values()].reduce(sum,0),persona};
}
export function formatTokens(n){if(n>=1e8)return {value:(n/1e8).toFixed(2).replace(/\.?0+$/,''),unit:'亿'};if(n>=1e4)return {value:(n/1e4).toFixed(2).replace(/\.?0+$/,''),unit:'万'};return {value:n.toLocaleString('zh-CN'),unit:''};}
export function makeDemo(year=2026){
 const today=new Date().toLocaleDateString('sv-SE');const rows=[];const start=Date.UTC(year,0,1);for(let i=0;i<366;i++){const d=new Date(start+i*86400000).toISOString().slice(0,10);if(!d.startsWith(String(year))||d>today)break;if(i%7===0||i%13===0)continue;for(const [j,source]of ['codex','claude','gemini'].entries()){if((i+j)%3!==0)continue;const total=d.endsWith('11-18')?1864200:Math.floor(12000+(Math.sin(i*1.7+j)+1)*38000+(i%17)*3500);const input=source==='claude'?Math.floor(total*.2):Math.floor(total*.85),output=source==='claude'?Math.floor(total*.15):total-input,read=source==='claude'?Math.floor(total*.6):Math.floor(input*.6);rows.push(normalize({date:d,source,model:{codex:'gpt-6-astra',claude:'claude-sonnet-5-5',gemini:'gemini-4-carbon'}[source],input_tokens:input,output_tokens:output,cache_read_tokens:read,cache_creation_tokens:source==='claude'?total-input-output-read:0,provider_total_tokens:total},source));}}
 return rows;
}

export function formatMonthDay(day){return `${Number(day.slice(5,7))} 月 ${Number(day.slice(8,10))} 日`;}
