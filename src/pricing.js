import {SOURCES} from './data.js';
export const groupKey=r=>JSON.stringify([r.source,r.model]);
export function priceGroups(records,year){const groups=new Map();for(const r of records){if(r.date.slice(0,4)!==String(year)||r.total<=0)continue;const key=groupKey(r);if(!groups.has(key))groups.set(key,{key,source:r.source,model:r.model});}return [...groups.values()];}
export function defaultPrices(records,year){return Object.fromEntries(priceGroups(records,year).map(g=>[g.key,'']));}
export function parseRate(value){if(value===null||value===undefined||String(value).trim()==='')return null;const n=Number(value);if(!['number','string'].includes(typeof value)||!Number.isFinite(n)||n<0||n>1000000)throw Error('单价须为 0 至 1,000,000 的有限数值，单位为美元 / 百万 Token。');return n;}
export function resolvePrice(selection){if(!selection)return null;if(typeof selection!=='object')throw Error('仅支持自定义单价。');if(!Array.isArray(selection.rates)||selection.rates.length!==4)throw Error('请提供四类单价。');return {id:'custom',label:'自定义单价',rates:selection.rates.map(parseRate),assumption:'按你输入的四类单价折算'};}
export function tokenParts(r){
 if(!r.pricingBreakdown)return {error:'缺少完整用量细分'};
 const cached=r.cacheRead+r.cacheCreation;let input=r.input;
 if(['codex','gemini'].includes(r.source)){if(cached>input)return {error:'缓存与输入口径不一致'};input-=cached;}
 else if(r.source==='other'&&cached)return {error:'缓存口径未知，请指定工具来源'};
 const parts=[input,r.output,r.cacheRead,r.cacheCreation];
 if(parts.reduce((n,x)=>n+x,0)!==r.total)return {error:'总量与细分不一致'};
 return {parts};
}
export function estimateCost(records,year,selections={}){
 const groups=new Map(priceGroups(records,year).map(g=>[g.key,{...g,price:resolvePrice(selections[g.key]),total:0,pricedTokens:0,amount:0,reasons:new Set()}]));
 const days=new Map(),months=new Map(),byDay={},byMonth={},bySource={};let amount=0,total=0,pricedTokens=0,cacheRead=0,inputTokens=0,assumed=false;
 for(const r of records){if(r.date.slice(0,4)!==String(year)||r.total<=0)continue;total+=r.total;const g=groups.get(groupKey(r));g.total+=r.total;const scopes=[...(r.annual?[]:[[byDay,r.date],[byMonth,r.date.slice(0,7)]]),[bySource,r.source]].map(([bucket,key])=>bucket[key]??= {amount:0,total:0,pricedTokens:0});for(const scope of scopes)scope.total+=r.total;const {parts,error}=tokenParts(r);let reason=error;if(!reason&&!g.price)reason='未设置折算单价';if(!reason&&parts.some((n,i)=>n>0&&g.price.rates[i]===null))reason='缺少对应缓存或用量单价';if(reason){g.reasons.add(reason);continue;}
 const value=parts.reduce((n,x,i)=>n+x*(g.price.rates[i]??0)/1e6,0);g.amount+=value;g.pricedTokens+=r.total;for(const scope of scopes){scope.amount+=value;scope.pricedTokens+=r.total;}amount+=value;pricedTokens+=r.total;cacheRead+=r.cacheRead;inputTokens+=parts[0]+parts[2]+parts[3];if(g.price.id!==r.model)assumed=true;
 if(!r.annual){days.set(r.date,(days.get(r.date)||0)+value);const month=r.date.slice(0,7);months.set(month,(months.get(month)||0)+value);}
 }
 const peak=[...days].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]||null;
 return {amount,total,pricedTokens,byDay,byMonth,bySource,coverage:total?pricedTokens/total:0,hasPrice:pricedTokens>0,complete:total>0&&pricedTokens===total,assumed,days:days.size,months:months.size,daily:days.size?[...days.values()].reduce((a,b)=>a+b,0)/days.size:null,monthly:months.size?[...months.values()].reduce((a,b)=>a+b,0)/months.size:null,peak,peakMultiple:peak&&amount>0?peak[1]/(amount/days.size):null,cacheHit:inputTokens?cacheRead/inputTokens:null,groups:[...groups.values()].map(g=>({...g,reasons:[...g.reasons]})).sort((a,b)=>b.amount-a.amount)};
}
export function formatMoney(n){if(n===null||n===undefined)return '—';if(n>0&&n<.01)return '<$0.01';return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);}
export function coverageLabel(c){return c.complete?'已计价用量 100%':`已计价用量 ${(Math.floor(c.coverage*1000)/10).toFixed(1)}%`;}
export function groupLabel(g){return `${SOURCES[g.source]}${g.model?' / '+g.model:' / 未提供模型'}`;}
