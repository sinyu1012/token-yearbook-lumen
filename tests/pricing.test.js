import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize} from '../src/data.js';
import {defaultPrices,estimateCost,groupKey,parseRate,resolvePrice} from '../src/pricing.js';

const record=(overrides={})=>normalize({date:'2026-01-01',source:'codex',model:'example-model',input_tokens:1_000_000,output_tokens:100_000,cache_read_tokens:800_000,cache_creation_tokens:0,provider_total_tokens:1_100_000,...overrides});
const price=(rows,rates=[10,50,1,12.5])=>estimateCost(rows,2026,Object.fromEntries(rows.map(r=>[groupKey(r),{rates}])));

test('Unconfigured models stay unknown instead of receiving a fallback price',()=>{
 const rows=[record(),record({date:'2026-02-01',model:'unknown-model'})];
 const cost=estimateCost(rows,2026,defaultPrices(rows,2026));
 assert.equal(cost.hasPrice,false);assert.equal(cost.pricedTokens,0);assert.equal(cost.total,2_200_000);
 assert.throws(()=>resolvePrice('external-price-preset'));
});
test('Custom rates price cached input once and separate cache for other sources',()=>{
 assert.equal(price([record()]).amount,7.8);
 assert.equal(price([record({source:'claude',provider_total_tokens:1_900_000})]).amount,15.8);
});
test('Zero and blank remain distinct and only used unknown rates block pricing',()=>{
 assert.equal(price([record()],[0,0,0,null]).hasPrice,true);
 assert.equal(price([record()],[0,0,0,null]).amount,0);
 assert.equal(price([record()],[0,null,0,0]).hasPrice,false);
 assert.equal(parseRate(''),null);assert.equal(parseRate('0'),0);
 for(const rate of [-1,Infinity,NaN,'oops'])assert.throws(()=>parseRate(rate));
});
test('Missing components do not become free usage; coverage is partial',()=>{
 const rows=[record(),record({date:'2026-01-02',cache_creation_tokens:undefined})];
 const cost=price(rows);assert.equal(cost.coverage,.5);assert.equal(cost.complete,false);assert.equal(cost.amount,7.8);
});
test('Year selection, daily averages and annual-only amounts keep their meanings',()=>{
 const rows=[record(),record({date:'2026-02-01'}),record({date:'2025-01-01'}),record({date:'2026',period:'year'})];
 const cost=price(rows);assert.ok(Math.abs(cost.amount-23.4)<1e-10);assert.equal(cost.days,2);assert.equal(cost.months,2);assert.equal(cost.daily,7.8);assert.equal(cost.monthly,7.8);assert.equal(cost.peak[0],'2026-01-01');
});
