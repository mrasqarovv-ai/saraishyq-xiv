// Layered clouds, the sun disc and a band of illuminated haze track the camera.
export function skyTexture(canvas){
 let w=900,h=440;
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d'),img=c.createImageData(w,h);
 const seed=new Float32Array(65536);let st=43;
 for(let i=0;i<seed.length;i++)seed[i]=((st=Math.imul(st,1664525)+1013904223>>>0)/4294967296);
 const mix=(x,y,a)=>x+(y-x)*a;
 function n(x,y){let i=x|0,j=y|0,u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 const a=(i+256*j)&65535;
 return mix(mix(seed[a],seed[(a+1)&65535],u),mix(seed[(a+256)&65535],seed[(a+257)&65535],u),v)}
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   let t=y/h,v=0,k=.53;
   for(let q=1;q<60;q*=2){v+=k*n(q*(x*.008+2),q*(y*.037+1+t*t*12));k*=.51}
   let r=Math.max(0,Math.min(1,(v-.423)*4.9)),l=Math.max(0,(v-.55)*2);
   img.data[i]=243-206*l;img.data[i+1]=139+55*t-155*l;img.data[i+2]=100+34*t-58*l;img.data[i+3]=r*(135-65*t)*Math.min(1,(1-t)*8);
 }
 c.putImageData(img,0,0);
}
export class Soundscape{
 constructor(){this.on=false}
 toggle(on){
   this.on=on;
   try{
    if(on&&!this.ac){
      const a=this.ac=new (window.AudioContext||window.webkitAudioContext)();
      const gain=this.g=a.createGain();gain.gain.value=0;gain.connect(a.destination);
      const b=a.createBuffer(1,a.sampleRate*4,a.sampleRate),d=b.getChannelData(0);
      for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
      let layer=(f,type,depth,freq)=>{
        let s=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain(),lfo=a.createOscillator(),m=a.createGain();
        lfo.frequency.value=freq;m.gain.value=depth*.39;g.gain.value=depth;filter.type=type;filter.frequency.value=f;
        lfo.connect(m).connect(g.gain);lfo.start();s.buffer=b;s.loop=true;
        s.connect(filter).connect(g).connect(gain);s.start();
        return g;
      };
      this.river=layer(1280,'bandpass',.012,.3);layer(386,'lowpass',.072,.145);
    }
    if(this.ac){if(on)this.ac.resume();this.g.gain.setTargetAtTime(on?.84:0,this.ac.currentTime,.035)}
   }catch{this.on=false}
   return this.on
 }
 note(f=330,t=.35,volume=.05,delay=0){
   if(!this.on||!this.ac)return;
   let a=this.ac,start=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+t);
   o.connect(g).connect(this.g);o.start(start);o.stop(start+t+.02);
 }
 chime(good=true){(good?[293.66,440,587.33]:[294,246.94]).forEach((f,i)=>this.note(f,.42,.059,i*.115))}
 update(x,walk,t){
   if(!this.on||!this.ac)return;
   this.river.gain.setTargetAtTime(x<-33?.096:.016,this.ac.currentTime,.46);
   if(walk&&(!this.step||t>this.step)){this.step=t+.32;this.note(x< -39?123:89,.11,.079)}
   if(!this.next||t>this.next){
     this.next=t+7;[220,330,370,294,220].forEach((f,i)=>{this.note(f,1,.026,i*.41);this.note(f*2,.55,.008,i*.41)})
   }
 }
}
