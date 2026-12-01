import test from 'node:test';import assert from 'node:assert/strict';import {normalize,parseDocument,parseCSV,mergeDocuments,analyze,makeDemo,formatTokens,number} from '../src/data.js';
const row=(date,total,source='codex')=>normalize({date,source,totalTokens:total});
test('source-specific cache and reported total',()=>{
 assert.equal(normalize({date:'2026-01-01',source:'codex',input_tokens:100,output_tokens:20,cache_read_tokens:80}).total,120);
 assert.equal(normalize({date:'2026-01-01',source:'claude',input_tokens:100,output_tokens:20,cache_read_tokens:80,cache_creation_tokens:10}).total,210);
 assert.equal(normalize({date:'2026-01-01',source:'gemini',input_tokens:100,output_tokens:20,totalTokenCount:130,thoughts_tokens:10}).total,130);
});
test('Cowork aliases and Hermes retain source, model and separate cache',()=>{
 for(const [name,source] of [['Claude Cowork','cowork'],['Hermes Agent','hermes']]){
  const input={date:'2026-01-01',source:name,model:'claude-sonnet-5-5',input_tokens:100,output_tokens:20,cache_read_tokens:80,cache_creation_tokens:10};
  const result=normalize(input);assert.equal(result.source,source);assert.equal(result.total,210);assert.equal(result.model,input.model);
  assert.throws(()=>normalize({...input,provider_total_tokens:120}),/缓存/);
 }
});
test('invalid dates and token counts are rejected',()=>{
 for(const value of [-1,Infinity,NaN,1.2,Number.MAX_SAFE_INTEGER+1,true])assert.throws(()=>number(value,'x'));
 for(const date of ['2026-02-30','2026-1-1','2999-01-01'])assert.throws(()=>row(date,10));
 assert.throws(()=>normalize({date:'2026-01-01',cache_read_tokens:20,input_tokens:10}));
 assert.throws(()=>normalize({date:'2026-01-01',tokens_used:123}));
 assert.throws(()=>normalize({date:'2026-01-01',input_tokens:100,totalTokens:50}));
});
test('daily wins over sessions, source inferred from session prefix',()=>{
 const d=parseDocument(JSON.stringify({summary:{total_tokens:120},sessions:[{session_id:'codex:foo',date:'2026-01-01',input_tokens:100,output_tokens:20,cache_read_tokens:80}],daily:{'2026-01-01':{input_tokens:100,output_tokens:20,cache_read_tokens:80}}}));
 assert.equal(d.records.length,1);assert.equal(d.records[0].source,'codex');assert.equal(d.records[0].total,120);
});
test('deduplication is explicit and overlapping aggregates are rejected',()=>{
 const r={session_id:'codex:a',date:'2026-01-01',provider_total_tokens:100};const d=parseDocument(JSON.stringify({sessions:[r,r]}));assert.equal(d.skipped,1);assert.equal(d.records[0].total,100);assert.throws(()=>mergeDocuments([d,d]),/重叠/);assert.throws(()=>parseDocument(JSON.stringify([r,r])),/重复/);
});
test('CSV quotes, CRLF, BOM and malicious model text remain plain data',()=>{
 const d=parseDocument('\uFEFFdate,source,model,totalTokens\r\n2026-01-01,codex,"<model,\"\"x\"\">",42\r\n','test.csv');assert.equal(d.records[0].model,'<model,"x">');assert.equal(d.records[0].total,42);assert.throws(()=>parseCSV('date,date\nx,x'));assert.throws(()=>parseCSV('date,totalTokens\n2026-01-01,"42'));
});
test('year, leap day, consecutive dates, zero-data',()=>{
 const s=analyze([row('2024-02-28',10),row('2024-02-29',20),row('2024-03-01',30),row('2025-01-01',900)],2024);assert.equal(s.total,60);assert.equal(s.longest,3);assert.equal(s.active,3);assert.equal(s.peak[0],'2024-03-01');assert.equal(s.monthly[1],30);assert.equal(s.monthly[2],30);assert.throws(()=>analyze([row('2025-01-01',0)],2025));
});
test('peak ties, overflow, absent models, low usage',()=>{
 const s=analyze([row('2026-01-01',50),row('2026-01-03',50)],2026);assert.equal(s.peakTies,2);assert.equal(s.peak[0],'2026-01-01');assert.equal(s.persona[0],'灵感启航者');assert.equal(s.modelCoverage,0);assert.equal(s.completeBreakdown,false);assert.throws(()=>analyze([row('2026-01-01',Number.MAX_SAFE_INTEGER),row('2026-01-02',1)],2026));
});
test('sample data is valid and bounded to today',()=>{
 const records=makeDemo();const s=analyze(records,2026);assert.ok(records.every(r=>r.date.startsWith('2026-')));assert.ok(s.total>0);assert.ok(s.active<=366);assert.ok(s.last<=new Date().toLocaleDateString('sv-SE'));assert.deepEqual(formatTokens(10_000_000),{value:'1000',unit:'万'});
});

test('demo provenance survives JSON and CSV and cannot mix with real data',()=>{
 const a=parseDocument(JSON.stringify({demo:true,records:[{date:'2025-01-01',totalTokens:100}]}));
 const b=parseDocument('date,totalTokens,is_demo\n2025-01-02,50,true','example.csv');
 assert.equal(a.demo,true);assert.equal(b.demo,true);assert.equal(mergeDocuments([a,b]).length,2);
 const real=parseDocument(JSON.stringify([{date:'2025-01-03',totalTokens:10}]));assert.equal(real.demo,false);assert.throws(()=>mergeDocuments([a,real]),/示例/);
});
