export function reportPayload(state){return {schema:'token-yearbook/v1',year:state.stats.year,demo:state.demo,name:state.name,theme:state.theme,prices:state.prices,records:state.records.filter(r=>r.date.slice(0,4)===String(state.stats.year)).map(r=>({date:r.date,source:r.source,model:r.model,input_tokens:r.input,output_tokens:r.output,cache_read_tokens:r.cacheRead,cache_creation_tokens:r.cacheCreation,provider_total_tokens:r.total,...(r.annual?{period:'year'}:{}),...(!r.pricingBreakdown?{pricing_incomplete:true}:{})}))};}
export async function createReport(payload){
 const response=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const data=await response.json();if(!response.ok)throw Error(data.error||'年鉴链接未能保存，请重试。');return data;
}
export async function readReport(id){const response=await fetch('/api/reports/'+id);const data=await response.json();if(!response.ok)throw Error(data.error||'这份年鉴暂时无法打开。');return data;}
