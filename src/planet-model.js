// Analytic 3D sphere: rotating object-space terrain, fixed world-space light.
// The card illustrations are artist concepts; these procedural surfaces are too.
const vertex=`attribute vec2 position;varying vec2 uv;void main(){uv=position;gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision highp float;
varying vec2 uv;
uniform float angle,seed,kind;
uniform vec3 darkColor,midColor,lightColor;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float terrain(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec3(7.1,2.7,4.3);a*=.5;}return v;}
void main(){
 vec2 q=uv/0.77;float r=length(q);
 if(r>1.){float glow=exp(-(r-1.)*26.)*.2;gl_FragColor=vec4(vec3(.55,.77,.68),glow);return;}
 vec3 normal=vec3(q,sqrt(1.-dot(q,q)));
 float tilt=.28;vec3 p=vec3(cos(tilt)*normal.x-sin(tilt)*normal.y,sin(tilt)*normal.x+cos(tilt)*normal.y,normal.z);
 p=vec3(cos(angle)*p.x+sin(angle)*p.z,p.y,-sin(angle)*p.x+cos(angle)*p.z);
 vec3 offset=vec3(seed,seed*.3,seed*.7);
 float n=terrain(p*4.+offset),fine=terrain(p*18.+offset);
 vec3 albedo;
 if(kind<.5){float band=.5+.5*sin(p.y*26.+n*8.);float cloud=band*.3+n*.7;albedo=mix(darkColor,midColor,.38+cloud*.62);albedo=mix(albedo,lightColor,smoothstep(.42,.8,fine+band*.14)*.48);}
 else if(kind<1.5){albedo=mix(darkColor,midColor,smoothstep(.25,.65,n));albedo=mix(albedo,lightColor,smoothstep(.52,.8,fine)*.65);}
 else if(kind<2.5){float land=smoothstep(.45,.49,n);albedo=mix(darkColor,midColor,land);float cloud=smoothstep(.57,.72,terrain(p*7.+offset+5.));float ice=smoothstep(.8,.97,abs(p.y));albedo=mix(albedo,lightColor,max(cloud*.85,ice));}
 else{float cloud=.5+.5*sin(p.y*13.+n*9.);albedo=mix(midColor,lightColor,cloud*.65+fine*.3);}
 vec3 light=normalize(vec3(-.65,.55,1.));float diffuse=max(dot(normal,light),0.);
 float rim=pow(1.-normal.z,3.);float spec=pow(max(dot(reflect(-light,normal),vec3(0,0,1)),0.),36.)*.15;
 vec3 color=albedo*(.08+diffuse*.92)+lightColor*spec+vec3(.55,.78,.65)*rim*diffuse*.5;
 gl_FragColor=vec4(color,1.-smoothstep(.994,1.,r));
}`;

export function mountPlanet(canvas,planet){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
 if(!gl){canvas.hidden=true;return ()=>{};}
 const shaders=[];let program,buffer,frame=0,previous=0,angle=.6,disposed=false,visible=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 function compile(type,source){const shader=gl.createShader(type);shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader;}
 try{
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  ['darkColor','midColor','lightColor'].forEach((name,i)=>gl.uniform3fv(gl.getUniformLocation(program,name),rgb(planet.colors[i])));
  gl.uniform1f(gl.getUniformLocation(program,'seed'),planet.years%97);gl.uniform1f(gl.getUniformLocation(program,'kind'),planet.surface);
 }catch(error){console.error('Planet renderer:',error);release();canvas.hidden=true;return ()=>{};}
 const rotation=gl.getUniformLocation(program,'angle');
 function draw(){gl.uniform1f(rotation,angle);gl.drawArrays(gl.TRIANGLES,0,6);canvas.parentElement.dataset.renderer='webgl';}
 function tick(now){frame=0;if(previous&&now-previous<1000/30){frame=requestAnimationFrame(tick);return;}if(previous)angle+=(now-previous)*Math.PI*2/48000;previous=now;draw();frame=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(frame);frame=0;previous=0;if(disposed)return;draw();if(!document.hidden&&visible&&!reduced.matches)frame=requestAnimationFrame(tick);}
 function resize(){const size=Math.max(1,Math.min(720,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))));if(canvas.width!==size||canvas.height!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size);}sync();}
 function release(){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);shaders.forEach(shader=>gl.deleteShader(shader));}
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);canvas.removeEventListener('webglcontextlost',lost);release();gl.getExtension('WEBGL_lose_context')?.loseContext();}
 function lost(){dispose();canvas.hidden=true;delete canvas.parentElement.dataset.renderer;}
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});intersection.observe(canvas);
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);canvas.addEventListener('webglcontextlost',lost);resize();
 return dispose;
}
