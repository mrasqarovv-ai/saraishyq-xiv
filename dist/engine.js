// Small offline 3D renderer; both paths use the same world triangles, projection and depth.
const TAU=Math.PI*2;
// Late light from the upstream. Both renderers share colours and the same
// depth field of occluders; WebGL needs no floating-point texture extension.
export const SUN=[.20,.165,-.966];
const SX=SUN[0]/SUN[1],SZ=SUN[2]/SUN[1],AX=-84,AZ=-69,AW=146,AD=140,SW=1024,SH=1024,CEIL=17,FOG=[.98,.687,.471];
const clamp01=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
function putCaster(heights,a,b,c){
 let x0=((a[0]-a[1]*SX)-AX)*SW/AW,z0=((a[2]-a[1]*SZ)-AZ)*SH/AD;
 let x1=((b[0]-b[1]*SX)-AX)*SW/AW,z1=((b[2]-b[1]*SZ)-AZ)*SH/AD;
 let x2=((c[0]-c[1]*SX)-AX)*SW/AW,z2=((c[2]-c[1]*SZ)-AZ)*SH/AD;
 const den=(z1-z2)*(x0-x2)+(x2-x1)*(z0-z2);if(Math.abs(den)<1e-5)return;
 const xl=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xr=Math.min(SW-1,Math.floor(Math.max(x0,x1,x2)-.5)),zl=Math.max(0,Math.ceil(Math.min(z0,z1,z2)-.5)),zr=Math.min(SH-1,Math.floor(Math.max(z0,z1,z2)-.5));if(xr<xl||zr<zl)return;
 const dx=(z1-z2)/den,dz=(x2-x1)/den,ex=(z2-z0)/den,ez=(x0-x2)/den,dy=a[1]-c[1],ey=b[1]-c[1];
 let ya=dx*(xl+.5-x2)+dz*(zl+.5-z2),yb=ex*(xl+.5-x2)+ez*(zl+.5-z2);
 for(let z=zl;z<=zr;z++,ya+=dz,yb+=ez){
   let t=ya,u=yb,idx=z*SW+xl;
   for(let x=xl;x<=xr;x++,t+=dx,u+=ex,idx++){
     if(t<-.000001||u<-.000001||t+u>1.000001)continue;
     let h=c[1]+t*dy+u*ey;if(h>heights[idx])heights[idx]=h;
   }
 }
}
function baking(mesh){
 const a=mesh.arr,heights=new Float32Array(SW*SH);
 for(let i=0;i<a.length;i+=18)if(Math.max(a[i+1],a[i+7],a[i+13])>.29)putCaster(heights,a.subarray(i,i+3),a.subarray(i+6,i+9),a.subarray(i+12,i+15));
 return Uint8Array.from(heights,h=>Math.min(255,Math.floor(h/CEIL*255)));
}
const vert=`attribute vec3 pos;attribute vec3 color;uniform mat4 camera;uniform vec3 offset;uniform vec2 rot;
varying vec3 pigment;varying vec3 scene;varying float depth;
void main(){scene=vec3(pos.x*rot.x+pos.z*rot.y,pos.y,-pos.x*rot.y+pos.z*rot.x)+offset;gl_Position=camera*vec4(scene,1.);depth=gl_Position.w;pigment=color;}`;
const frag=`precision highp float;uniform vec3 eye;uniform float lightMode;uniform sampler2D shades;uniform float phase;uniform float hasShades;
varying vec3 pigment;varying vec3 scene;varying float depth;
float shadowAt(vec2 a){return step(scene.y+.20,texture2D(shades,a).r*${CEIL.toFixed(1)});}
void main(){
 vec2 uv=(scene.xz-scene.y*vec2(${SX.toFixed(5)},${SZ.toFixed(5)})-vec2(${AX.toFixed(1)},${AZ.toFixed(1)}))/vec2(${AW.toFixed(1)},${AD.toFixed(1)});
 float sh=0.0;if(hasShades>0.0&&uv.x>.003&&uv.x<.997&&uv.y>.003&&uv.y<.997){
   vec2 m=vec2(.00061);uv.x+=sin(phase*1.8+scene.z*.48)*.00065*smoothstep(2.0,3.0,texture2D(shades,uv).r*17.0);
   sh=.25*(shadowAt(uv+m)+shadowAt(uv-m)+shadowAt(uv+vec2(m.x,-m.y))+shadowAt(uv+vec2(-m.x,m.y)));
 }
 sh*=1.-.75*smoothstep(20.,55.,depth);
 vec3 c=pigment*(1.0-sh*vec3(.43,.34,.18));c+=sh*vec3(.0,.016,.042);
 vec3 dir=normalize(scene-eye);
 float az=dot(normalize(dir.xz),normalize(vec2(.20,-.966)));
 float glare=pow(max(0.,az),10.);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 if(scene.x>-66.0&&scene.x<-39.0&&scene.y<-.194&&scene.y>-.30){
   float wave=.68*sin(scene.x*8.91+sin(scene.z*8.4+phase*2.1)+sin(scene.x*5.5+phase))+sin(scene.z*7.1+scene.x*1.5+phase*2.0+sin(scene.x*2.-phase))+sin(scene.z*19.2+scene.x*2.4-phase*3.1+.7*sin(scene.z*4.3+scene.x*6.5+phase));
   float sunglint=pow(max(0.,az),180.)*smoothstep(-.98,.8,wave)*(1.-smoothstep(.0,.55,abs(dir.y+.17)));
   float bank=smoothstep(0.,4.8+wave,min(scene.x+66.,-39.-scene.x));
   c=mix(vec3(.10,.245,.271),mix(vec3(.21,.39,.485),vec3(.985,.60,.36),.87*glare*(1.-abs(dir.y))+.13*wave),bank);
   c+=vec3(1.,.75,.39)*sunglint+vec3(.042,.052,.055)*wave;c*=1.0-.36*sh;
 }else{
   if(lightMode<.5){
    if(scene.y<.05){c+=.022*sin(scene.x*6.+sin(scene.z*11.))*sin(scene.z*4.2+sin(scene.x*8.))+grain*.035;}
    else if(scene.y<9. && pigment.r>pigment.b*1.15 && pigment.r>.48){
      vec2 st=vec2((scene.x+scene.z)*2.48,scene.y*7.2);
      st.x+=.5*mod(floor(st.y),2.);
      vec2 gaps=abs(fract(st)-.5);
      float edge=smoothstep(.427,.499,max(gaps.x,gaps.y));
      c*=(1.-.091*edge*(1.-smoothstep(8.,24.,depth)));
    }
   }
   float fire=1./(1.+dot(scene-vec3(-22.35,.57,20.36),scene-vec3(-22.35,.57,20.36))*1.4);
   float bath=1.-smoothstep(3.,5.2,length(scene.xz-vec2(-30.3,-8.6)));
   float room=1.-smoothstep(2.,5.5,length(scene.xz-vec2(10.,-13.8)));
   c*=mix(vec3(1.),vec3(.72,1.04,1.20),bath);
   c+=vec3(.29,.092,.008)*exp(-length(scene-vec3(-15.3,.4,2.55))*1.65);
   if(pigment.r>.79 && pigment.b<.42)c+=vec3(.24,.09,.025);
   c+=vec3(.69,.236,.018)*fire*(.94+.06*sin(phase*6.)) + room*vec3(.14,.071,.018);
 }
 float dust=(1.0-smoothstep(0.0,14.0,scene.y))*.20;
 float air=smoothstep(6.,125.,depth)*.95+dust*smoothstep(9.,65.,depth);
 vec3 fog=mix(vec3(.828,.572,.50),vec3(1.,.775,.46),glare);
 c=mix(c,fog,min(.99,air))+.032*grain;
 c+=vec3(.18,.069,.008)*glare*smoothstep(5.,34.,depth);
 gl_FragColor=vec4(c,1.0);
}`;
const palette=new Map();
function rgb(s){if(Array.isArray(s))return s;if(typeof s==='number')s=s.toString(16).padStart(6,'0');s=String(s||'#ba956b').replace(/^#/,'');if(s.length===3)s=s.split('').map(c=>c+c).join('');if(!palette.has(s))palette.set(s,[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255));return palette.get(s)}
export class Mesh{
 constructor(){this.v=[];this.coll=[];this.parts=[];this.count=0;this.flows=[]}
 tri(a,b,c,color){let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;const light=Math.pow(Math.max(0,nx*SUN[0]+ny*(SUN[1]+.09)+nz*SUN[2]),.72),hemi=.52+.48*Math.max(0,ny),cl=rgb(color);
 const col=[cl[0]*(.54+.32*hemi+.46*light)+.018+.076*light,cl[1]*(.54+.305*hemi+.29*light)+.024+.041*light,cl[2]*(.60+.23*hemi+.10*light)+.055-.025*light].map(clamp01);for(const p of [a,b,c])this.v.push(p[0],p[1],p[2],...col);this.count++}
 quad(a,b,c,d,s){this.tri(a,b,c,s);this.tri(a,c,d,s)}
 box(x,y,z,w,h,d,c,yaw=0){const pts=[],co=Math.cos(yaw),si=Math.sin(yaw);for(const yy of [-h/2,h/2])for(const zz of [-d/2,d/2])for(const xx of [-w/2,w/2])pts.push([x+xx*co+zz*si,y+yy,z-xx*si+zz*co]);for(const f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])this.quad(...f.slice().reverse().map(i=>pts[i]),c)}
 cyl(x,y,z,rb,rt,h,c,n=12){n=Math.max(3,Math.min(48,n|0));const bot=[],top=[];for(let j=0;j<n;j++){const a=j*TAU/n;bot.push([x+rb*Math.cos(a),y-h/2,z+rb*Math.sin(a)]);top.push([x+rt*Math.cos(a),y+h/2,z+rt*Math.sin(a)])}for(let j=0;j<n;j++){let k=(j+1)%n;this.quad(bot[k],bot[j],top[j],top[k],c);if(rt>0)this.tri([x,y+h/2,z],top[k],top[j],c);if(rb>0)this.tri([x,y-h/2,z],bot[j],bot[k],c)}}
 ell(x,y,z,rx,ry,rz,c,n=12){n=Math.max(5,Math.min(36,n|0));let prev=null;const lat=Math.max(3,Math.floor(n/2));for(let i=0;i<=lat;i++){const p=Math.PI*i/lat,ring=[];for(let j=0;j<n;j++){let a=j*TAU/n;ring.push([x+rx*Math.sin(p)*Math.cos(a),y+ry*Math.cos(p),z+rz*Math.sin(p)*Math.sin(a)])}if(prev)for(let j=0;j<n;j++){const k=(j+1)%n;if(i<lat)this.tri(prev[j],ring[k],ring[j],c);if(i>1)this.tri(prev[j],prev[k],ring[k],c)}prev=ring}}
 wall(x1,z1,x2,z2,h,t,c,base=0){this.box((x1+x2)/2,base+h/2,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),h,t,c,-Math.atan2(z2-z1,x2-x1))}
 shadow(x,z,rx,rz,o=.15){const col=o>.23?'#ab815c':o>.12?'#bd936a':'#c59e71';for(let i=0;i<12;i++){const a=i*TAU/12,b=(i+1)*TAU/12;this.tri([x,.026,z],[x+rx*Math.cos(a),.026,z+rz*Math.sin(a)],[x+rx*Math.cos(b),.026,z+rz*Math.sin(b)],col)}}
 block(x1,z1,x2,z2){this.coll.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)])}
 splitWind(){
   const waving=new Mesh(),still=new Mesh();let i=0;
   for(const [start,end,kind] of this.flows.slice().sort((a,b)=>a[0]-b[0])){
    for(;i<start;i++)still.v.push(this.arr[i]);
    const n=waving.v.length;
    for(;i<end;i++)waving.v.push(this.arr[i]);
    waving.breeze(n,kind)
   }
   for(;i<this.arr.length;i++)still.v.push(this.arr[i]);
   this.arr=still.freeze().arr;this.flows=[];return waving.freeze()
 }
 breeze(start,kind){this.flows.push([start,this.v.length,kind])}
 wind(time){
   if(!this.flows.length)return;
   if(!this.rest)this.rest=this.arr.slice();
   for(const [start,end,kind] of this.flows)for(let j=start;j<end;j+=6){
    let x=this.rest[j],y=this.rest[j+1],z=this.rest[j+2],w=Math.sin(time*1.73+z*.43+x*.7);
    if(kind===1){this.arr[j]=x+.105*y*w;this.arr[j+2]=z+.046*y*w}
    if(kind===2){this.arr[j+1]=y+.066*Math.sin(time*2.3+x*1.65+z*.24);this.arr[j+2]=z+.056*w}
    if(kind===3){this.arr[j]=x+Math.max(0,y-1.9)*.048*w}
   }
   this.dynamic=true
 }
 freeze(){this.arr=new Float32Array(this.v);this.v=null;return this}
}
const norm=a=>{let l=Math.hypot(...a)||1;return a.map(k=>k/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export class View{
 constructor(canvas){this.c=canvas;this.aspect=1;this.renderTime=0;this.gl=null;try{this.gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false,powerPreference:'low-power'})}catch{}if(this.gl){this.setupGL()}else{this.ctx=canvas.getContext('2d',{alpha:true});if(!this.ctx)throw Error('No 3D canvas');}this.mode=this.gl?'WebGL':'Canvas 3D';}
 setupGL(){const gl=this.gl;let pg=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(pg,s)}
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));gl.useProgram(pg);this.pg=pg;this.ap=gl.getAttribLocation(pg,'pos');this.ac=gl.getAttribLocation(pg,'color');
 for(const [k,uniform] of [['ueye','eye'],['ulite','lightMode'],['uk','camera'],['uo','offset'],['ur','rot'],['uphs','phase'],['ush','hasShades']])this[k]=gl.getUniformLocation(pg,uniform);
 gl.enableVertexAttribArray(this.ap);gl.enableVertexAttribArray(this.ac);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 gl.activeTexture(gl.TEXTURE0);let tx=this.shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([0]));
 for(const n of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,n,gl.NEAREST);
 for(const n of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,n,gl.CLAMP_TO_EDGE);
 gl.uniform1i(gl.getUniformLocation(pg,'shades'),0);gl.uniform1f(this.ush,0);
 }
 setStaticWorld(world){this.shadows=baking(world);if(this.gl){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.shTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,SW,SH,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,this.shadows);gl.uniform1f(this.ush,1)}}
 resize(){const rect=this.c.getBoundingClientRect(),r=this.gl?Math.min(devicePixelRatio||1,1.60,Math.sqrt((this.low?530000:1850000)/Math.max(1,rect.width*rect.height))):Math.min(devicePixelRatio||1,1.12,Math.sqrt((this.low?235000:rect.width>720?1020000:475000)/Math.max(1,rect.width*rect.height))),w=Math.max(2,Math.round(rect.width*r)),h=Math.max(2,Math.round(rect.height*r));if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h}this.w=w;this.h=h;this.aspect=w/h;if(this.gl)this.gl.viewport(0,0,w,h)}
 begin(eye,target,fov=54,time=0){this.resize();const f=norm(target.map((v,i)=>v-eye[i])),right=norm(cross(f,[0,1,0])),up=cross(right,f),scale=1/Math.tan(fov*Math.PI/360);Object.assign(this,{eye,f,right,up,scale,time});this.pending=[];if(this.gl){let n=.25,fa=200,u=scale/this.aspect,v=scale,A=(fa+n)/(fa-n),B=-2*fa*n/(fa-n);const m=[];for(let i=0;i<3;i++)m.push(right[i]*u,up[i]*v,f[i]*A,f[i]);m.push(-dot(right,eye)*u,-dot(up,eye)*v,B-dot(f,eye)*A,-dot(f,eye));const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(this.ueye,eye);gl.uniform1f(this.ulite,this.low?1:0);gl.uniform1f(this.ush,this.low?0:1);gl.uniform1f(this.uphs,time%500);gl.uniformMatrix4fv(this.uk,false,new Float32Array(m));}else{if(!this.image||this.image.width!==this.w||this.image.height!==this.h){this.image=this.ctx.createImageData(this.w,this.h);this.zbuf=new Float32Array(this.w*this.h);this.rgba=new Uint32Array(this.image.data.buffer);this.little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1}this.zbuf.fill(0);this.rgba.fill(0)}}
 project(x,y,z){const t=[x-this.eye[0],y-this.eye[1],z-this.eye[2]],d=dot(t,this.f);if(d<=.22)return null;return [(dot(t,this.right)*this.scale/this.aspect/d*.5+.5)*this.w,(.5-dot(t,this.up)*this.scale/d*.5)*this.h,d]}
 draw(mesh,x=0,y=0,z=0,angle=0){if(!mesh.arr)mesh.freeze();const gl=this.gl,co=Math.cos(angle),si=Math.sin(angle);if(gl){if(!mesh.buf){mesh.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);gl.bufferData(gl.ARRAY_BUFFER,mesh.arr,gl.STATIC_DRAW)}else{gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);if(mesh.dynamic){gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.arr);mesh.dynamic=false}}gl.vertexAttribPointer(this.ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.ac,3,gl.FLOAT,false,24,12);gl.uniform3f(this.uo,x,y,z);gl.uniform2f(this.ur,co,si);gl.drawArrays(gl.TRIANGLES,0,mesh.arr.length/6);return}
 const a=mesh.arr,eye=this.eye,r=this.right,up=this.up,f=this.f,xf=this.aspect/this.scale,yf=1/this.scale;
 for(let i=0;i<a.length;i+=18){
 let px=a[i]*co+a[i+2]*si+x-eye[0],py=a[i+1]+y-eye[1],pz=-a[i]*si+a[i+2]*co+z-eye[2];
 let d0=f[0]*px+f[1]*py+f[2]*pz,dx=px*r[0]+pz*r[2],dy=px*up[0]+py*up[1]+pz*up[2];
 if(d0<.25||d0>128||Math.abs(dx)>d0*xf||Math.abs(dy)>d0*yf){
   let reject=d0<.25?1:d0>128?2:dx>d0*xf?3:dx< -d0*xf?4:dy>d0*yf?5:6;
   for(let h=i+6;h<i+18;h+=6){
     let X=a[h]*co+a[h+2]*si+x-eye[0],Y=a[h+1]+y-eye[1],Z=-a[h]*si+a[h+2]*co+z-eye[2],D=f[0]*X+f[1]*Y+f[2]*Z;
     if(reject==1?D>=.25:reject==2?D<=128:reject==3?X*r[0]+Z*r[2]<=D*xf:reject==4?X*r[0]+Z*r[2]>=-D*xf:reject==5?X*up[0]+Y*up[1]+Z*up[2]<=D*yf:X*up[0]+Y*up[1]+Z*up[2]>=-D*yf){reject=0;break}
   }
   if(reject)continue;
 }
 if(d0>22){let L=Math.abs(a[i]-a[i+6])+Math.abs(a[i+1]-a[i+7])+Math.abs(a[i+2]-a[i+8])+Math.abs(a[i]-a[i+12])+Math.abs(a[i+1]-a[i+13])+Math.abs(a[i+2]-a[i+14]);if(L<d0*(this.low?.012:.0055))continue}
 const pts=[];for(let k=0;k<18;k+=6){let xx=a[i+k]*co+a[i+k+2]*si+x,zz=-a[i+k]*si+a[i+k+2]*co+z;const t=[xx-this.eye[0],a[i+k+1]+y-this.eye[1],zz-this.eye[2]];pts.push([dot(t,this.right),dot(t,this.up),dot(t,this.f)])}if(pts.every(p=>p[2]<.25)||pts.every(p=>p[2]>148))continue;let poly=[];for(let j=0;j<3;j++){let A=pts[j],B=pts[(j+1)%3],ai=A[2]>=.25,bi=B[2]>=.25;if(ai)poly.push(A);if(ai!==bi){let v=(.25-A[2])/(B[2]-A[2]);poly.push([A[0]+v*(B[0]-A[0]),A[1]+v*(B[1]-A[1]),.25])}}if(poly.length<3)continue;const projected=poly.map(p=>[(p[0]*this.scale/this.aspect/p[2]*.5+.5)*this.w,(.5-p[1]*this.scale/p[2]*.5)*this.h,1/p[2]]);if([0,1].some(k=>projected.every(p=>p[k]<-5)||projected.every(p=>p[k]>(k?this.h:this.w)+5)))continue;let depth=poly.reduce((s,p)=>s+p[2],0)/poly.length,h=(a[i+1]+a[i+7]+a[i+13])/3+y,q=clamp01((depth-6)/117),dust=.17*clamp01(1-h/14)*clamp01((depth-16)/45),fog=Math.min(.94,q*q*(3-2*q)*.96+dust);let rgb=[a[i+3],a[i+4],a[i+5]].map((s,j)=>Math.round(lerp(s,FOG[j],fog)*255));const [rr,gg,bb]=rgb,col=this.little?((255<<24)|(bb<<16)|(gg<<8)|rr)>>>0:((rr<<24)|(gg<<16)|(bb<<8)|255)>>>0;
 for(let j=1;j+1<projected.length;j++)this.raster(projected[0],projected[j],projected[j+1],col);}}
 // Reciprocal-depth rasterizer for devices without WebGL. Large ground and
 // floor triangles cannot cover a nearer person, even across their diagonals.
 raster(a,b,c,col){let x0=a[0],y0=a[1],z0=a[2],x1=b[0],y1=b[1],z1=b[2],x2=c[0],y2=c[1],z2=c[2];
 let den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(den)<1e-6)return;
 let xmin=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xmax=Math.min(this.w-1,Math.floor(Math.max(x0,x1,x2)-.5)),ymin=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),ymax=Math.min(this.h-1,Math.floor(Math.max(y0,y1,y2)-.5));if(xmin>xmax||ymin>ymax)return;
 let dx0=(y1-y2)/den,dy0=(x2-x1)/den,dx1=(y2-y0)/den,dy1=(x0-x2)/den,rx=xmin+.5-x2,ry=ymin+.5-y2,v0=dx0*rx+dy0*ry,v1=dx1*rx+dy1*ry;
 let dz0=z0-z2,dz1=z1-z2,zz=this.zbuf,p=this.rgba,w=this.w;
 for(let yy=ymin;yy<=ymax;yy++,v0+=dy0,v1+=dy1){let s0=v0,s1=v1,idx=yy*w+xmin;for(let xx=xmin;xx<=xmax;xx++,idx++,s0+=dx0,s1+=dx1){if(s0<-.000001||s1<-.000001||s0+s1>1.000001)continue;let q=z2+dz0*s0+dz1*s1;if(q>=zz[idx]){zz[idx]=q;p[idx]=col;}}}}
 soften(){
 const {w,h,eye,f,right,up,scale,aspect,shadows,zbuf,image}=this,pix=image.data,d=CEIL/255;
 // Evaluate reduced-resolution receiving shadows against the same depth field.
 const xp=new Float32Array(w);for(let x=0;x<w;x++)xp[x]=((x+.5)*2/w-1)*aspect/scale;
 const offx=eye[0]-SX*eye[1],offz=eye[2]-SZ*eye[1],l=[f[0]-SX*f[1],right[0]-SX*right[1],up[0]-SX*up[1]],m=[f[2]-SZ*f[1],right[2]-SZ*right[1],up[2]-SZ*up[1]];
 const wy=eye[1],wx0=eye[0],wz0=eye[2],tm=this.time;
 const sun=new Float32Array(w);for(let i=0;i<w;i++){let X=f[0]+xp[i]*right[0],Z=f[2]+xp[i]*right[2];sun[i]=Math.pow(Math.max(0,(X*.203-Z*.979)/Math.hypot(X,Z)),12)}
 for(let y=0,idx=0;y<h;y++){const a=(1-(y+.5)*2/h)/scale,lz=l[0]+l[2]*a,mz=m[0]+m[2]*a,yz=f[1]+up[1]*a;
 for(let x=0;x<w;x++,idx++){
 const z=zbuf[idx];if(z<.006||z===0)continue;const inv=1/z,u=xp[x];
 const bx=((offx+(lz+l[1]*u)*inv)-AX)*SW/AW-.5,bz=((offz+(mz+m[1]*u)*inv)-AZ)*SH/AD-.5;
 if(bx<0||bz<0||bx>=SW-1||bz>=SH-1)continue;
 const sway=shadows[(bz|0)*SW+(bx|0)]>40?.56*Math.sin(this.time*1.73+(bz*.08)):0;const i=(bx+sway)|0,j=bz|0,fx=bx+sway-i,fz=bz-j,hi=eye[1]+(yz+right[1]*u)*inv+.215,k=j*SW+i;
 let s=this.low?0:lerp(lerp(+(shadows[k]*d>hi),+(shadows[k+1]*d>hi),fx),lerp(+(shadows[k+SW]*d>hi),+(shadows[k+SW+1]*d>hi),fx),fz);
 const p=idx*4;
 let wx=wx0+(f[0]+u*right[0]+up[0]*a)*inv,wz=wz0+(f[2]+u*right[2]+up[2]*a)*inv;
 if(hi<.019&&hi>-.085&&wx>-66&&wx< -39){
   const wave=.68*Math.sin(wx*8.91+Math.sin(wz*8.4+tm*2.1)+Math.sin(wx*5.5+tm))+Math.sin(wz*7.1+wx*1.5+tm*2+Math.sin(wx*2-tm))+Math.sin(wz*19.2+wx*2.4-tm*3.1+.7*Math.sin(wz*4.3+wx*6.5+tm));
   const gl=sun[x],q=Math.max(0,Math.min(1,Math.min(wx+66,-39-wx)/(4.8+wave))),t=Math.min(1,gl*(1-Math.abs(yz))+.12*wave),l=255*Math.pow(gl,14)*Math.max(0,(wave+.18))*(1-Math.min(1,Math.abs(yz+.17)*2.2)),b=Math.max(0,(inv-26)*.010);
   pix[p]=lerp(30+q*(22+193*t)+l+wave*8,255,Math.min(1,b));
   pix[p+1]=lerp(52+q*(48+53*t)+l*.80+wave*12,180,Math.min(1,b));
   pix[p+2]=lerp(61+q*(65-35*t)+l*.53+wave*14,112,Math.min(1,b))
 }else{
   let a1=sun[x]*Math.min(1,inv*.026),k=(((Math.imul(idx,64127)^(idx*3+(idx>>2)))&255)/255-.5)*7;
   if(!this.low&&inv<24&&hi>.39&&pix[p]>pix[p+2]*1.23&&pix[p]>110){
     let by=(hi-.215)*7.2,tx=(wx+wz)*2.48+((by|0)%2)*.5;
     if(Math.abs(by-Math.round(by))<.056||Math.abs(tx-Math.round(tx))<.03)k-=11*(1-inv/24);
   }
   if(wx>-17&&wx< -13&&wz>1&&wz<4){const h=1/(1+((wx+15.3)**2+(hi-.62)**2+(wz-2.56)**2)*3.1);pix[p]+=h*76;pix[p+1]+=h*24}
   if(wx< -25.5&&wx>-35.5&&wz<-5&&wz>-16){pix[p]*=.77;pix[p+1]*=1.04;pix[p+2]*=1.22}
   if(wx>6&&wx<14&&wz<-8&&wz>-19){pix[p]+=30;pix[p+1]+=15}
   if(wx< -19&&wx>-26&&wz>17&&wz<24){let h=1.4/(1.2+((wx+22.35)**2+(wz-20.36)**2+(hi-.8)**2)*1.6);pix[p]+=150*h;pix[p+1]+=59*h}
   pix[p]+=a1*41+k;pix[p+1]+=a1*19+k;pix[p+2]+=k;
 }
 s*=1-.75*clamp01((inv-20)/35);if(s>0){pix[p]*=1-.43*s;pix[p+1]=pix[p+1]*(1-.34*s)+4*s;pix[p+2]=pix[p+2]*(1-.18*s)+10*s}
 }}
 }
 finish(){if(!this.gl){if(this.shadows)this.soften();this.ctx.putImageData(this.image,0,0)}}

}
