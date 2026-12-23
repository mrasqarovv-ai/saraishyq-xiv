import {Mesh} from './engine.js?v=river4';
const pi=Math.PI;
export function traveller(coat='#126367',shawl='#b93823',hero=true){
 const b=new Mesh(),legs=[],arms=[],trim=hero?'#fbc46c':'#edc79b',boot='#442728',hair='#39262a',skin='#d7955b';
 const band=(y,r,h,c)=>b.cyl(0,y,0,r,r-.003,h,c,14);
 b.cyl(0,.742,0,.32,.212,.38,coat,14);band(.577,.322,.05,trim);band(.536,.326,.028,coat);
 b.cyl(0,1.1,0,.216,.266,.397,coat,14);b.ell(0,1.284,0,.283,.10,.233,coat,12);
 band(.95,.239,.126,boot);band(.955,.242,.016,trim);
 b.cyl(0,1.401,0,.098,.114,.18,skin,10);
 b.ell(0,1.577,-.026,.172,.223,.182,skin,14);
 b.ell(0,1.608,.027,.192,.215,.173,hair,12);
 b.ell(0,1.542,-.201,.033,.04,.032,skin,8);
 for(let k of [-1,1]){
   b.ell(k*.175,1.558,-.022,.026,.051,.03,skin,8);b.ell(k*.066,1.59,-.194,.019,.01,.012,hair,8);
   const m=new Mesh(),a=new Mesh();
   m.cyl(0,.42,0,.084,.105,.48,'#493835',9);
   m.cyl(0,.216,.005,.079,.095,.347,boot,10);m.cyl(0,.37,0,.096,.096,.028,'#ae7549',9);
   m.ell(0,.081,-.069,.094,.085,.159,boot,10);legs.push(m.freeze());
   a.cyl(0,-.206,0,.087,.11,.408,coat,10);a.ell(0,-.025,0,.115,.106,.115,coat,10);
   a.cyl(0,-.436,-.031,.082,.088,.20,coat,9);a.cyl(0,-.544,-.036,.087,.088,.052,trim,9);
   a.ell(0,-.62,-.056,.062,.085,.065,skin,8);arms.push(a.freeze());
 }
 band(1.726,.208,.131,hero?'#503333':shawl);
 b.cyl(0,1.861,0,.193,hero?.041:.127,.174,hero?coat:shawl,14);band(1.789,.199,.024,trim);
 b.ell(0,1.952,0,.043,.034,.043,trim,8);
 band(1.354,.25,.123,shawl);band(1.317,.265,.019,trim);
 if(hero){
   for(let j=0;j<14;j++){
     let p=(t,y,r)=>[Math.cos(t*pi/7)*r,y,Math.sin(t*pi/7)*r];
     b.quad(p(j,.689,.345-.066),p(j-.37,.64,.308),p(j,.609,.319),p(j+.37,.64,.308),trim);
   }
   for(let j=0;j<14;j++)b.box(.165-.031*j,1.29-.028*j,.211,.06,.052,.066,'#784931');
   b.box(-.193,.84,.223,.278,.246,.132,'#643929',.22);b.box(-.192,.909,.288,.282,.129,.045,'#ac673a',.22);
   b.box(-.19,.85,.322,.045,.046,.016,trim);
   b.quad([.04,1.365,.249],[.195,1.353,.174],[.231,.79,.305],[.073,.71,.351],shawl);
   b.quad([.073,.74,.35],[.235,.81,.31],[.232,.862,.306],[.073,.79,.339],trim);
 }
 return {body:b.freeze(),legs,arms}
}
export function walkFigure(view,m,x,y,z,a,stride=0,step=0){
 let s=Math.sin(a),c=Math.cos(a),bob=Math.abs(stride)*.043+step;
 view.draw(m.body,x,y+bob,z,a);
 for(let i=0;i<2;i++){
   const k=i?1:-1,tx=.127*k,tz=stride*.207*k;
   view.draw(m.legs[i],x+c*tx+s*tz,y+.061*Math.max(0,k*stride),z-s*tx+c*tz,a);
   view.draw(m.arms[i],x+c*.276*k-s*tz*.68,y+1.278+bob,z-s*.276*k-c*tz*.68,a)
 }
}
