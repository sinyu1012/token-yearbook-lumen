import http from 'node:http';
import {pathToFileURL} from 'node:url';
import {createStore,reportData,MAX_BODY,ID} from './reports.mjs';
export async function createServer({directory,origin='http://127.0.0.1:4286',now,quota}={}){
 const store=await createStore(directory,{now,quota});
 const server=http.createServer(async(req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
  try{
   if(req.url==='/api/health'&&req.method==='GET'){reply(200,{ok:true});return;}
   if(req.url==='/api/reports'&&req.method==='POST'){
    if(req.headers.origin&&req.headers.origin!==origin){reply(403,{error:'请求来源不匹配。'});return;}
    if(!req.headers['content-type']?.startsWith('application/json')){reply(415,{error:'请选择 JSON 汇总。'});return;}
    const length=Number(req.headers['content-length']);if(!Number.isInteger(length)||length<2){reply(411,{error:'缺少请求长度。'});return;}if(length>MAX_BODY){reply(413,{error:'汇总过大，请按年份导出。'});return;}
    const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY)throw Object.assign(Error('汇总过大。'),{status:413});chunks.push(chunk);}
    let data;try{data=reportData(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch(e){reply(400,{error:e.message});return;}
    const report=await store.create(data);
    reply(201,{id:report.id,url:origin+'/'+report.id,expiresAt:report.expiresAt});return;
   }
   const match=/^\/api\/reports\/([^/?]+)$/.exec(req.url);
   if(match&&req.method==='GET'&&ID.test(match[1])){const report=await store.get(match[1]);if(!report){reply(404,{error:'这份年鉴不存在或已过期。'});return;}if(report.expired){reply(410,{error:'这份年鉴已到期。'});return;}reply(200,report);return;}
   reply(404,{error:'没有找到这份年鉴。'});
  }catch(e){console.error('Report request failed:',e.code||e.name);if(!res.headersSent)reply(e.status||500,{error:e.status?e.message:'暂时无法保存，请稍后重试。'});}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;server.on('close',()=>store.close());return server;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const server=await createServer({directory:process.env.YEARBOOK_DATA_DIR||new URL('../.data/reports/',import.meta.url).pathname,origin:process.env.YEARBOOK_ORIGIN||'http://127.0.0.1:4286'});server.listen(Number(process.env.PORT||4287),'127.0.0.1',()=>console.log('Token Yearbook report API ready'));}
