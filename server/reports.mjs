import {randomBytes} from 'node:crypto';
import {mkdir,readdir,readFile,writeFile,unlink,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {parseDocument,analyze} from '../src/data.js';
import {priceGroups,resolvePrice,defaultPrices} from '../src/pricing.js';
export const TTL=72*60*60*1000,MAX_BODY=1024*1024,ID=/^[A-Za-z0-9_-]{24}$/;
export function reportData(value){
 if(!value||value.schema!=='token-yearbook/v1'||!Array.isArray(value.records)||value.records.length>10000)throw Error('年鉴数据格式不正确。');
 const year=Number(value.year);if(!Number.isInteger(year)||year<2000||year>new Date().getFullYear())throw Error('年份不正确。');
 const parsed=parseDocument(JSON.stringify(value));const rows=parsed.records.filter(r=>r.date.slice(0,4)===String(year));analyze(rows,year);
 const records=rows.map(r=>({date:r.date,source:r.source,model:r.model,input_tokens:r.input,output_tokens:r.output,cache_read_tokens:r.cacheRead,cache_creation_tokens:r.cacheCreation,provider_total_tokens:r.total,...(r.annual?{period:'year'}:{}),...(!r.pricingBreakdown?{pricing_incomplete:true}:{})}));
 const prices=defaultPrices(rows,year);for(const g of priceGroups(rows,year)){if(value.prices&&Object.hasOwn(value.prices,g.key)){const selection=value.prices[g.key],p=resolvePrice(selection);if(selection&&!p)throw Error('折算方案不正确。');prices[g.key]=p?.id==='custom'?{rates:p.rates}:p?.id||'';}}
 return {schema:'token-yearbook/v1',year,records,demo:parsed.demo,name:typeof value.name==='string'?value.name.trim().slice(0,16):'',theme:['night','blue','paper'].includes(value.theme)?value.theme:'night',prices};
}
export async function createStore(directory,{now=Date.now,quota=256*1024*1024}={}){
 await mkdir(directory,{recursive:true,mode:0o700});let bytes=0;const entries=new Map(),timers=new Map();
 async function remove(id){const entry=entries.get(id);if(!entry)return;await unlink(join(directory,id+'.json')).catch(e=>{if(e.code!=='ENOENT')throw e;});if(!entries.delete(id))return;bytes-=entry.size;clearTimeout(timers.get(id));timers.delete(id);}
 function expire(id,at){const timer=setTimeout(()=>{if(now()<at){expire(id,at);return;}remove(id).catch(e=>console.error('Expired report cleanup failed:',e.code||e.name));},Math.max(1,at-now()));timer.unref();timers.set(id,timer);}
 for(const name of await readdir(directory)){const id=name.slice(0,-5);if(!name.endsWith('.json')||!ID.test(id))continue;const path=join(directory,name),file=await stat(path);const {expiresAt}=JSON.parse(await readFile(path,'utf8'));entries.set(id,{size:file.size,expiresAt});bytes+=file.size;if(expiresAt<=now())await remove(id);else expire(id,expiresAt);}
 return {
  async create(data){const id=randomBytes(18).toString('base64url'),createdAt=now(),expiresAt=createdAt+TTL;const report={id,createdAt,expiresAt,data};const body=JSON.stringify(report),size=Buffer.byteLength(body);if(bytes+size>quota)throw Object.assign(Error('暂时无法创建链接，请稍后重试。'),{status:503});bytes+=size;try{await writeFile(join(directory,id+'.json'),body,{flag:'wx',mode:0o600});}catch(e){bytes-=size;throw e;}entries.set(id,{size,expiresAt});expire(id,expiresAt);return report;},
  async get(id){if(!ID.test(id))return null;const entry=entries.get(id);if(!entry)return null;if(entry.expiresAt<=now()){await remove(id);return {expired:true};}try{const report=JSON.parse(await readFile(join(directory,id+'.json'),'utf8'));return report.expiresAt<=now()?{expired:true}:report;}catch(e){if(e.code==='ENOENT')return null;throw e;}},
  close(){for(const timer of timers.values())clearTimeout(timer);timers.clear();}
 };
}
