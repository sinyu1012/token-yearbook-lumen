import {formatTokens} from './data.js';

// Narrative matching by age scale; reference ages and sources: methodology.html.
export const planets=[
 {id:'tidye-1b',years:3_000_000,name:'TIDYE-1 b',identity:'IRAS 04125+2902 b · 初生的遥远世界',surface:0,colors:['#241631','#a94c65','#f6b895']},
 {id:'pds-70b',years:5_400_000,name:'PDS 70 b',identity:'正在生长的年轻世界',surface:0,colors:['#291929','#c66539','#ffd6a0']},
 {id:'beta-pictoris-b',years:23_000_000,name:'绘架座 β b',identity:'Beta Pictoris b · 年轻的气态巨行星',surface:0,colors:['#202339','#688793','#d9e9d0']},
 {id:'toi-837b',years:35_000_000,name:'TOI-837 b',identity:'星团中的少年行星',surface:0,colors:['#1b2238','#987955','#e5cfa0']},
 {id:'kepler-51b',years:500_000_000,name:'开普勒 51 b',identity:'Kepler-51 b · 轻盈的棉花糖星球',surface:3,colors:['#302542','#b89bc6','#ecddf1']},
 {id:'earth',years:4_540_000_000,name:'地球',identity:'EARTH · 蔚蓝的生命家园',surface:2,colors:['#082547','#397759','#dcebe5']},
 {id:'kepler-452b',years:6_000_000_000,name:'开普勒 452 b',identity:'Kepler-452 b · 地球的年长表亲',surface:1,colors:['#182c2d','#7a8450','#d8c49a']},
 {id:'trappist-1e',years:7_600_000_000,name:'TRAPPIST-1 e',identity:'红矮星身旁的岩石世界',surface:1,colors:['#182d3e','#527c91','#dbccc0']},
 {id:'kepler-444b',years:11_200_000_000,name:'开普勒 444 b',identity:'Kepler-444 b · 古老星系里的岩石行星',surface:1,colors:['#272533','#91806b','#e2d6b9']},
 {id:'methuselah',years:13_000_000_000,name:'玛土撒拉',identity:'PSR B1620-26 b · 古老的气态巨行星',surface:0,colors:['#132635','#527e82','#d5e6bc']}
];

export function cosmicPlanet(total){
 const scale=Math.log(Math.max(1,total));
 return planets.reduce((closest,planet)=>Math.abs(scale-Math.log(planet.years))<Math.abs(scale-Math.log(closest.years))?planet:closest);
}

// Story metaphor: one Token represents one year, not elapsed work time.
export function cosmicAge(total){
 const age=formatTokens(total);
 const reference=total>=13_800_000_000?{years:13_800_000_000,name:'宇宙'}:{years:4_540_000_000,name:'地球'};
 const ratio=total/reference.years;
 const number=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2});
 const comparison=ratio>=1?`约等于${reference.name}年龄的 ${number(ratio)} 倍`:ratio<.0001?'不到地球年龄的 0.01%':`约为地球年龄的 ${number(ratio*100)}%`;
 return {value:age.value,unit:age.unit+'年',comparison};
}
