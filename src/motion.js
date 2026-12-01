const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ease='cubic-bezier(0.23, 1, 0.32, 1)';
let animations=[],frames=[],timers=[],settle=[],audioContext,enabled=false;
export function cancelMotion(){animations.forEach(a=>a.cancel());frames.forEach(cancelAnimationFrame);timers.forEach(clearTimeout);settle.forEach(fn=>fn());animations=[];frames=[];timers=[];settle=[];}
reduced.addEventListener('change',()=>cancelMotion());
export async function toggleSound(){if(enabled){enabled=false;return false;}audioContext??=new AudioContext();await audioContext.resume();enabled=true;tone(0);return true;}
function tone(step){if(!enabled||!audioContext||document.hidden)return;const now=audioContext.currentTime;[0,.09].forEach((d,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='sine';osc.frequency.value=[261.63,329.63,392,440,523.25,587.33,659.25][step%7]*(i?1.5:1);gain.gain.setValueAtTime(0,now+d);gain.gain.linearRampToValueAtTime(.035,now+d+.015);gain.gain.exponentialRampToValueAtTime(.001,now+d+.24);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+d);osc.stop(now+d+.26);osc.onended=()=>{osc.disconnect();gain.disconnect();};});}
document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('ambient-paused',document.hidden);if(document.hidden)cancelMotion();});
export function playScene(root,step,{direction=1,instant=false}={}){
 cancelMotion();if(reduced.matches||instant)return;
 tone(step);
 const add=(el,keyframes,duration=420,delay=0)=>{if(el)animations.push(el.animate(keyframes,{duration,delay,easing:ease,fill:'backwards'}));};
 add(root,[{opacity:0,transform:`translateX(${direction*24}px)`},{opacity:1,transform:'translateX(0)'}],240);
 if(step===1){
  for(const [selector,delay] of [['.eyebrow',0],['.reveal-intro',60],['.total-token',140],['.reveal-price-label',350],['.reveal-price',430],['.cost-punchline',950],['.highlight-symbol',1100],['.highlight-actions',1250],['.reveal-basis',1250]]){
   add(root.querySelector(selector),[{opacity:0,transform:'translateY(20px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],selector==='.reveal-price'?650:460,delay);
  }
  add(root.querySelector('.reveal-price strong'),[{transform:'scale(.92)'},{transform:'scale(1.055)',offset:.65},{transform:'scale(1)'}],680,430);
 }else if(root.querySelector('.cosmic-scene')){
  for(const [i,selector] of ['.eyebrow','.cosmic-premise','h2','.cosmic-age','.cosmic-comparison','.lead'].entries())add(root.querySelector(selector),[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],520,i*100);
  add(root.querySelector('.cosmic-planet'),[{opacity:0,transform:'scale(.68) rotate(-18deg)'},{opacity:1,transform:'scale(1) rotate(0)'}],1100,120);
  add(root.querySelector('.cosmic-orbit-one'),[{opacity:0,transform:'rotate(-48deg) scale(.75)'},{opacity:1,transform:'rotate(-32deg) scale(1)'}],1100,240);
  add(root.querySelector('.cosmic-orbit-two'),[{opacity:0,transform:'rotate(12deg) scale(.8)'},{opacity:1,transform:'rotate(35deg) scale(1)'}],1100,320);
  add(root.querySelector('.cosmic-star'),[{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1)'}],500,750);
  for(const selector of ['.cosmic-name','.cosmic-identity'])add(root.querySelector(selector),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],520,500);
 }else{
  const entries=[...root.querySelectorAll('.eyebrow,h2,.lead,.cost-line,.rhythm-stats,.source-top,.source-percent,.persona-rule,.opening-art,.peak-date,.peak-stat,.persona-art,.share-preview,.share-config')].filter(el=>!el.parentElement.closest('.share-config'));
  entries.forEach((el,i)=>add(el,[{opacity:0,transform:'translateY(17px)'},{opacity:1,transform:'translateY(0)'}],440,Math.min(i*65,500)));
  root.querySelectorAll('.rank-track i,.month-bar i').forEach((el,i)=>add(el,[{transform:'scaleY(.06)',opacity:.2},{transform:'scaleY(1)',opacity:1}],600,220+i*35));
  root.querySelectorAll('.ranking li').forEach((el,i)=>add(el,[{opacity:0,transform:'translateX(20px)'},{opacity:1,transform:'translateX(0)'}],430,220+i*90));
  add(root.querySelector('.persona-stamp'),[{opacity:0,transform:'rotate(-12deg) scale(.88)'},{opacity:1,transform:'rotate(3deg) scale(1.04)',offset:.7},{opacity:1,transform:'rotate(0) scale(1)'}],750,300);
 }
 // Short count-up preserves the final DOM value and never blocks navigation.
 root.querySelectorAll('[data-ticker]').forEach(el=>{const final=el.textContent,n=Number(el.dataset.ticker);settle.push(()=>{el.textContent=final;});const begin=performance.now()+430;const tick=t=>{if(!el.isConnected)return;const p=Math.min(1,Math.max(0,(t-begin)/750));el.textContent=p===1?final:'$'+(n*(1-(1-p)**3)).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});if(p<1)frames.push(requestAnimationFrame(tick));};timers.push(setTimeout(()=>frames.push(requestAnimationFrame(tick)),430));});
}
