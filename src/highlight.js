import {formatMoney} from './pricing.js';

// Deliberately fixed creative references, not claims about market prices.
export function highlight(cost){
 if(!cost?.hasPrice)return {kind:'spark',title:'好奇心，无法标价。',line:'你的每一次探索，都算数。',basis:'完整用量与单价就绪后，揭晓你的灵感彩蛋。',count:0};
 if(cost.amount===0)return {kind:'spark',title:'零价出发，也能点亮星河。',line:'今天的灵感，自带光芒。',basis:'已计价记录按所选零单价折算。',count:0};
 const [kind,unit,name]=cost.amount>=20000?['car',20000,'辆小汽车']:cost.amount>=1500?['laptop',1500,'台创作电脑']:cost.amount>=300?['headphones',300,'副灵感耳机']:['coffee',5,'杯灵感咖啡'];
 const count=Math.floor(cost.amount/unit);
 if(!count)return {kind:'spark',title:'第一颗灵感火花，已点亮。',line:'小小的开始，也有自己的光。',basis:'趣味比喻 · API 折算，不是实际支出。',count:0};
 return {kind,count,title:`${count.toLocaleString('zh-CN')} ${name}`,line:cost.complete?'你把对话框，聊成了':'只算已计价的部分，也相当于',basis:`趣味参照：${{coffee:'咖啡',headphones:'耳机',laptop:'电脑',car:'汽车'}[kind]}按 ${formatMoney(unit)} / ${kind==='car'?'辆':kind==='laptop'?'台':kind==='headphones'?'副':'杯'} · 非市场报价或实际支出`};
}

export function highlightIcon(kind){
 const paths={coffee:'M24 40h45v22a21 21 0 0 1-42 0V40m42 4h8a12 12 0 0 1 0 24H67M22 88h60M40 14c-10 10 10 12 0 21m17-21c-10 10 10 12 0 21',car:'M18 60l10-26h43l12 26m-68 1h72v20H15V61m12 20v9m48-9v9M29 67h6m32 0h6M34 34l-7 25h48l-9-25',laptop:'M25 22h53v48H25V22m-8 59h69l8 10H9l8-10m22-42h25m-25 10h15',headphones:'M23 58V46a28 28 0 0 1 56 0v12M22 55h12v31H22a9 9 0 0 1-9-9V64a9 9 0 0 1 9-9m57 0H67v31h12a9 9 0 0 0 9-9V64a9 9 0 0 0-9-9',spark:'M51 12l10 28 28 11-28 10-10 28-11-28-28-10 28-11 11-28'};
 return `<svg viewBox="0 0 102 102" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind]||paths.spark}"/></svg>`;
}
