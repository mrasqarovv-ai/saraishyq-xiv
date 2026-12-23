/*
 * SARAIŞYQ / steppe city, hand-built geometry for the museum expedition.
 * Coordinates in metres in a condensed study district; roofs and decoration
 * are interpretative, not an elevation survey. The visual section of the
 * house, bath and pottery kiln is intentionally open to the visitor.
 */
export function buildScene(b) {
  const C={earth:'#C9A577',soil:'#BD9566',clay:'#BC7952',brick:'#AB6746',rose:'#C68A61',buff:'#D8AF7E',cream:'#EBD3A8',white:'#EFE0C3',mortar:'#AA7A56',dark:'#533D32',wood:'#79503A',wood2:'#98694B',teal:'#427D79',teal2:'#75AAA2',blue:'#37626D',indigo:'#435C70',oxide:'#A64F3C',berry:'#8D3E39',gold:'#D6A247',green:'#889965',olive:'#A5A36E'};
  const TAU=Math.PI*2,PI=Math.PI;
  let seed=164398213; function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const choice=a=>a[Math.floor(rnd()*a.length)];
  const box=(x,y,z,w,h,d,col,ang=0)=>b.box(x,y,z,w,h,d,col,ang);
  const cyl=(x,y,z,r1,r2,h,col,n=8)=>b.cyl(x,y,z,r1,r2,h,col,n);
  const tri=(a,c,d,col)=>b.tri(a,c,d,col);
  const quad=(a,c,d,e,col)=>{tri(a,c,d,col);tri(a,d,e,col);};
  const rect=(x,z,w,d,y,col)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col);
  const wall=(x1,z1,x2,z2,h,t,col,base=0)=>b.wall(x1,z1,x2,z2,h,t,col,base);
  const block=(x1,z1,x2,z2)=>b.block(Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2));
  const plate=(x,z,w,d,h,col,base=0)=>box(x,base+h/2,z,w,h,d,col);
  const ellipse=(x,z,rx,rz,y,col,n=12)=>{
    for(let j=0;j<n;j++){const a=TAU*j/n,k=TAU*(j+1)/n;tri([x,y,z],[x+Math.cos(k)*rx,y,z+Math.sin(k)*rz],[x+Math.cos(a)*rx,y,z+Math.sin(a)*rz],col);}
  };
  // Prismatic beam between arbitrary XYZ endpoints (colour shade is in renderer).
  function beam(a,c,r,col,n=5){
    const d=c.map((v,i)=>v-a[i]),L=Math.hypot(...d)||1,v=d.map(x=>x/L);
    let u=Math.abs(v[1])<.85?[v[2],0,-v[0]]:[0,v[2],-v[1]],m=Math.hypot(...u);u=u.map(x=>x/m);
    const t=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
    const ring=(p,j)=>p.map((q,i)=>q+r*(u[i]*Math.cos(j*TAU/n)+t[i]*Math.sin(j*TAU/n)));
    for(let j=0;j<n;j++){const aa=ring(a,j),cc=ring(c,j),dd=ring(c,j+1),ee=ring(a,j+1);quad(aa,ee,dd,cc,col);}
  }
  function bricksFace(x,z,w,h,base,count,colors,vert=false){
    for(let i=0;i<count;i++){let j=rnd()*(w-.5)-w/2+.25;let k=base+.11+Math.floor(rnd()*Math.max(1,(h-.2)/.28))*.28;let bw=.24+rnd()*.48,bh=.115+rnd()*.065;
      if(vert)box(x,k,z+j,.025,bh,bw,choice(colors));else box(x+j,k,z,bw,bh,.025,choice(colors));
    }
  }
  function plankDoor(x,y,z,w=1,h=2){
    box(x,y+h/2,z,w,h,.03,C.dark);
    for(let j=0;j<4;j++)box(x-w*.375+j*w/4,y+h/2,z+.024,w*.235,h*.975,.02,j%2?C.wood:C.wood2);
    for(let k of [.22,.77])box(x,y+h*k,z+.04,w*.97,.07,.03,C.dark);
  }
  function slot(x,y,z,w,h){
    box(x,y,z,w+.15,h+.12,.055,C.cream);
    box(x,y+.015,z+.035,w,h,.04,C.dark);box(x,y,z+.060,.055,h,.024,C.wood);
  }
  function flagWall(x,y,z,w=1,h=1.4,col=C.oxide){
    // A woven panel with repeated rhombs, not text.
    quad([x-w/2,y+h/2,z],[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],col);
    for(let i=-1;i<=1;i++){const yy=y+i*h*.27;quad([x,yy+.13*h,z+.012],[x-.22*w,yy,z+.012],[x,yy-.13*h,z+.012],[x+.22*w,yy,z+.012],C.cream);}
  }
  function rug(x,z,w,d,y,color=C.berry){
    rect(x,z,w,d,y,C.cream);rect(x,z,w-.12,d-.13,y+.006,color);
    for(let j=-1;j<=1;j++) {let zz=z+j*d*.28,s=w*.25;quad([x,y+.014,zz+s*.78],[x+s,y+.014,zz],[x,y+.014,zz-s*.78],[x-s,y+.014,zz],C.cream);quad([x,y+.018,zz+s*.4],[x+s*.51,y+.018,zz],[x,y+.018,zz-s*.4],[x-s*.51,y+.018,zz],C.indigo);}
  }
  function vessel(x,z,size=1,col=C.clay,base=0,type=0) {
    // Vary the silhouette: large storage jar, small pourer or low open bowl.
    let profile= type===2?[[0,.17],[.13,.27],[.34,.36],[.38,.37]]:
      type===1?[[0,.14],[.12,.2],[.34,.24],[.44,.14],[.58,.10],[.61,.135]]:
      [[0,.18],[.14,.26],[.46,.34],[.69,.31],[.84,.17],[.94,.17],[.99,.21]];
    for(let i=1;i<profile.length;i++){let [lo,r0]=profile[i-1],[hi,r1]=profile[i];cyl(x,base+(hi+lo)*size/2,z,r0*size,r1*size,(hi-lo)*size,col,9);}
    let [h,r]=profile[profile.length-1];ellipse(x,z,r*size*.76,r*size*.76,base+h*size+.003,'#67483E',9);
    if(type!==1&&size>.8){let yy=type===2?.245:.56;let rad=type===2?.327:.334;cyl(x,base+yy*size,z,rad*size,(rad-.001)*size,.041*size,type===2?C.gold:C.cream,9);}
    if(type===1&&size>.55){beam([x+.13*size,base+size*.5,z],[x+.32*size,base+size*.41,z],.035*size,col);beam([x+.32*size,base+size*.41,z],[x+.2*size,base+size*.26,z],.035*size,col);}
  }
  function jarPile(x,z,n,spacing,base=0){
    for(let i=0;i<n;i++)vessel(x+(i%3)*spacing,z+Math.floor(i/3)*spacing,.58+rnd()*.57,choice([C.clay,C.brick,C.buff,C.teal,C.rose]),base,i%3);
  }
  function crates(x,z,w=1,h=.65,d=.78,base=0){
    box(x,base+h/2,z,w,h,d,C.wood2);
    for(let f of [-1,1]){box(x-w*.37,base+h/2,z+f*d*.51,.075,h,.025,C.wood);box(x+w*.37,base+h/2,z+f*d*.51,.075,h,.025,C.wood);}
    for(let j=0;j<3;j++)box(x,base+h*(j+.5)/3,z+d*.507,w*.99,.016,.02,C.wood);
  }
  function clothRoof(x,z,w,d,y,col1,col2){
    const mark2_16=b.v.length;const N=6;let v=(dx,dz)=>y-.19*(1-Math.abs(dx)*2/w)+.28*(.5-dz/d)+.08*Math.cos(dx*1.3);
    for(let j=0;j<N;j++){let l=-w/2+w*j/N,r=-w/2+w*(j+1)/N,k=j%2?col1:col2;
      for(let m=0;m<2;m++){let a=-d/2+d*m/2,e=a+d/2;quad([x+l,v(l,e),z+e],[x+r,v(r,e),z+e],[x+r,v(r,a),z+a],[x+l,v(l,a),z+a],k);}
      let za=z+d/2;quad([x+l,v(l,d/2),za],[x+l,v(l,d/2)-.16,za+.05],[x+r,v(r,d/2)-.145,za+.05],[x+r,v(r,d/2),za],k);
    }
b.breeze(mark2_16,2);
    for(let dx of [-w*.48,w*.48])for(let dz of [-d*.48,d*.48]){let yy=v(dx,dz)+.11;beam([x+dx,.03,z+dz],[x+dx,yy,z+dz],.055,C.wood,5);}
  }
  function stall(x,z,scheme=0) {
    rect(x-.36,z-.28,4.29,3.32,.016,'#B5916B');const colors=[[C.teal,C.teal2],[C.oxide,'#DEB38B'],[C.indigo,'#B0BAB1'],['#BF882E','#DDBD78']][scheme%4];
    clothRoof(x,z,4.2,3.25,2.50,...colors);
    box(x,.74,z+.34,3.34,.14,1.00,C.wood2);
    for(let dx of [-1.46,1.46])for(let dz of [-.36,.36])box(x+dx,.38,z+.34+dz,.10,.74,.1,C.wood);
    if(scheme%3===0){jarPile(x-1.13,z+.25,4,.62,.82);vessel(x+1.23,z+.25,.78,C.teal,.82,2);}
    if(scheme%3===1){for(let j=0;j<4;j++){let xx=x-1.1+j*.73;box(xx,.96,z+.36,.58,.27,.82,[C.berry,C.teal,C.gold,C.indigo][j]);box(xx,1.10,z+.36,.14,.04,.82,C.cream);}}
    if(scheme%3===2){for(let j=0;j<3;j++) {let xx=x-.98+j*.92;crates(xx,z+.40,.75,.29,.7,.81);for(let k=0;k<3;k++) b.ell(xx+(k-1)*.19,1.10,z+.36,.13,.16,.15,choice([C.olive,C.gold,C.rose]),6);}}
    for(let j of [-1,1]){crates(x+j*1.14,z-1.01,.7,.49,.6);}
  }
  // Dry land and the straight reference reach of the Zhaiyq. The alluvial
  // relief is intentionally flat: no generic sand dunes or mountain skyline.
  function groundGrid(x1,x2,z1,z2,step,y,tint){for(let z=z1;z<z2;z+=step)for(let x=x1;x<x2;x+=step){let w=Math.min(step,x2-x),d=Math.min(step,z2-z);rect(x+w/2,z+d/2,w,d,y,tint);}}
  groundGrid(-39,180,-165,165,12,-.045,C.earth);groundGrid(-160,-66,-165,165,12,-.055,'#C9AD85');groundGrid(-66,-39,-165,165,7,-.26,'#64A6A5');
  for(let side of [-1,1])for(let k=-17;k<=17;k++){
    const z=k*4.3,j=rnd()*.39;
    if(side===1){quad([-39,-.04,z+2.18],[-38.8,-.04,z-2.18],[-40-j,-.33,z-2.18],[-40.1-j,-.33,z+2.18],choice(['#AA936E','#C3A780','#B99E78']));}
    else {quad([-66,-.05,z-2.18],[-66,-.05,z+2.18],[-65.2+j,-.31,z+2.18],[-65.2+j,-.31,z-2.18],choice(['#AF9E7D','#BDAD88']));}
  }
  for(let i=0;i<48;i++){
    let x=-65+rnd()*25,z=-104+rnd()*201,w=.18+rnd()*2;
    tri([x-w,-.235,z],[x+w,-.235,z+.017],[x+w*.5,-.235,z-.047-rnd()*.085],choice(['#8DBCB5','#76AEA9','#A1C7BA','#579A99']));
  }
  // Dusty sediment / path wear, little grasses and woody salt-tolerant shrubs.
  for(let i=0;i<320;i++){let x=-36+rnd()*106,z=-59+rnd()*108;if(x>-36&&x<30&&z>-29&&z<27&&rnd()>.35)continue;
    let r=.14+rnd()*.82;tri([x-r,.001,z-.16*r],[x+.8*r,.001,z+r*.24],[x+r,.001,z-.35*r],choice(['#BE986A','#D4B584','#D8B98D','#BC9B70']));}
  const mark1_21=b.v.length;for(let i=0;i<95;i++){let x=(i%2)?-66.9-rnd()*1.8:-38.45+rnd()*1.4,z=-65+rnd()*132;if(Math.abs(z-23)<3)continue;
    for(let j=0;j<4;j++){const xx=x+(rnd()-.5)*.5,zz=z+(rnd()-.5)*.5,h=.27+rnd()*.69;tri([xx-.054,.01,zz],[xx+.08,.01,zz],[xx+(rnd()-.5)*.3,h,zz+.1],choice(['#75895E','#98A273','#B4AF74','#78946A']));}
  }
b.breeze(mark1_21,1);
  // Brick and beaten-earth geometry of the street and the south plaza.
  rect(-4.30,-5,3.76,45,.018,'#AA7656');rect(10,9,20.1,15,.015,'#CEAC82');
  const paving=['#B98663','#BF8967','#BE916F','#CC9D78','#BD8660','#C79673'];
  for(let row=0;row<50;row++){let z=-27.1+row*.89;
    for(let col=0;col<4;col++){let x=-5.72+col*.91+.21*((row%2)?1:0);rect(x,z,.84,.815,.028,choice(paving));}
  }
  // Foundation rail, slightly varied brick indices on sunlit faces. Platform
  // measured 20 E-W × 25 N-S; 2 m high known from excavation. Earlier walls
  // and reconstructed upper volumes not represented as certain elevations.
  plate(10,-14,20,25,1.86,'#A96F50');
  plate(10,-14,20.1,25.1,.13,'#CCA178',1.86);
  plate(10,-14,19.9,24.9,.06,'#DBC19B',1.98);
  bricksFace(10,-1.487,19.6,1.70,.07,66,['#BA865F','#AA7354','#C18E68']);
  bricksFace(-.014,-14,24.5,1.6,.08,46,['#B17E5C','#A56C4E'],true);
  // The north and side wings keep their roof, front and atrium let the visitor
  // read the building's plan in a three-quarter view.
  const wing=(x,z,w,d,h)=>{
    plate(x,z,w,d,h,C.rose,2.02);plate(x,z,w+.18,d+.18,.17,'#C99A71',2+h);
    plate(x,z,w-.16,d-.16,.10,'#C79B73',2.17+h);
    for(let i=-1;i<=1;i++){let xx=x+i*w*.30;slot(xx,2+h*.56,z+d/2+.027,.47,.68);}
    bricksFace(x,z+d/2+.024,w,h,2.18,10,['#BD805A','#D2A178','#B77957']);
  };
  wing(3.30,-14,5.9,23.2,3.10);wing(16.92,-14,5.45,23.2,3.22);wing(10.04,-22.30,7.65,6.6,3.78);
  // Remind the viewer of long rows and the central 8 by 7 m hall. Annex
  // partitions are schematic, open to observation, not supposed exact rooms.
  rect(10,-13.5,7.8,7.0,2.057,'#C9AC84');
  for(let z of [-18.6,-8.4]){wall(6.35,z,8.25,z,1.45,.34,C.buff,2.04);wall(11.74,z,14.05,z,1.45,.34,C.buff,2.04);}
  for(let xx of [6.7,13.45])for(let zz of [-17.6,-10.2]){cyl(xx,2.94,zz,.23,.20,1.8,C.cream,8);cyl(xx,3.93,zz,.31,.34,.20,C.buff,8);}
  rug(10,-13.4,2.05,4.15,2.064,C.oxide);
  wall(.25,-1.87,6.4,-1.87,2.75,.46,C.rose,2.02);wall(13.55,-1.87,19.72,-1.87,2.75,.46,C.rose,2.02);
  for(let x of [2,4.66,15.53,18.04]){slot(x,3.83,-1.60,.52,.69);}
  // Built arch, not a dark decal: two polygonal vault faces and intrados.
  function gateway(x,y,z,r,springH,top,d,outer,col){
    let yl=y+springH,rr=r+.36,zw=z+d/2,zb=z-d/2;
    box(x-(outer+r)/2,y+springH/2,z,outer-r,springH,d,col);
    box(x+(outer+r)/2,y+springH/2,z,outer-r,springH,d,col);
    const f=(j,R,Z)=>[x+R*Math.cos(PI*j/16),yl+R*Math.sin(PI*j/16),Z];
    for(let j=0;j<16;j++){let u=f(j,r,zw),v=f(j+1,r,zw),u0=f(j,r,zb),v0=f(j+1,r,zb);
      quad([v[0],y+top,zw],v,u,[u[0],y+top,zw],col);
      quad([u0[0],y+top,zb],u0,v0,[v0[0],y+top,zb],C.buff);
      quad(u,v,v0,u0,C.mortar);
      let aa=f(j,r,zw+.028),bb=f(j+1,r,zw+.028),cc=f(j+1,rr,zw+.028),dd=f(j,rr,zw+.028);
      quad(aa,dd,cc,bb,j%3===1?'#DBB18A':C.white);
    }
    for(let sign of [-1,1]){box(x+sign*(r+outer)/2,y+(top+springH)/2,z,outer-r,top-springH,d,col);
      box(x+sign*(r+.16),y+springH/2,zw+.024,.32,springH,.045,C.white);}
    box(x,y+top+.04,z,outer*2+.20,.14,d+.16,C.white);
    box(x,y+top-.16,zw+.033,outer*2,.12,.06,'#C1916A');
  }
  const portalZ=-2.35;
  gateway(10,2.02,portalZ,1.13,1.95,3.61,1.60,2.05,C.cream);
  for(let x of [7.68,12.32]){cyl(x,3.86,portalZ,.47,.39,3.67,C.buff,10);
    for(let h of [2.38,4.47,5.39,5.64])cyl(x,h,portalZ,.48,.46,.10,C.white,10);
    cyl(x,5.75,portalZ,.46,.32,.18,'#CFAB82',10);}
  // Three belts of carved plaster on stem, one diamond frieze along lintel.
  for(let j=0;j<12;j++){let xx=8.18+j*.334,yy=5.31,zz=portalZ+.85,s=.09;quad([xx,yy+s,zz],[xx-s,yy,zz],[xx,yy-s,zz],[xx+s,yy,zz],'#A78165');}
  // South entry steps start just west/east of the stop; front station is on
  // ground beyond the staircase. Interior is a protected visual cutaway.
  for(let j=0;j<7;j++){let z=-.025-j*.31,h=(j+1)*.278;plate(10,z,2.25,.35,h, j%2?C.rose:C.buff);}
  // Platform is enterable from the south staircase and arch. Narrow sides
  // are closed instead of permitting an invisible climb up the foundation.
  block(-.12,-26.55,.37,-1.48);block(19.62,-26.55,20.1,-1.48);block(0,-26.57,20,-25.47);
  block(.17,-25.62,6.26,-2.4);block(14.19,-25.62,19.84,-2.4);
  block(6.21,-25.61,13.87,-18.98);
  block(0,-3.15,9.0,-1.48);block(11.0,-3.15,20,-1.48);
  for(let zz of [-18.60,-8.4]){block(6.28,zz-.17,8.25,zz+.17);block(11.74,zz-.17,14.12,zz+.17);}
  // Never block the central x=10 approach down the middle gallery.
  plankDoor(10.05,2.06,-18.977,1.28,2.22);
  for(let x of [7.37,12.64])flagWall(x,4.21,-18.962,.92,1.16,x<10?C.oxide:C.teal);
  for(let zz of [-16.52,-11.48]){wall(6.57,zz,6.57,zz+1.86,.48,.55,'#CDAB83',2.04);block(6.3,zz-.02,6.86,zz+1.87);}
  vessel(13.20,-17.20,1.05,C.teal,2.04);vessel(13.0,-16.34,.73,C.buff,2.04,1);
  rect(10.0,-5.35,1.91,4.63,2.065,'#DCBF96');
  // Safe fairground east of interpretive route.
  stall(23,6.9,0);stall(23.2,13.1,1);stall(15.4,22.6,2);
  // Adobe homes recede from the lived-in paved lane; variation in roof beam
  // ends, pale plaster, grain jars, textiles, reed mats. No invented city wall.
  function adobe(x,z,w,d,h,tint,collides=true,detail=1){
    plate(x,z,w,d,h,tint);plate(x,z,w+.16,d+.16,.14,C.wood2,h-.08);
    plate(x,z,w+.25,d+.25,.20,'#CDA77F',h+.045);
    if(detail){plankDoor(x-w*.21,.012,z+d/2+.026,.9,1.66);slot(x+w*.22,1.72,z+d/2+.042,.54,.6);
      for(let i=0;i<Math.ceil(w/1.5);i++)box(x-w*.43+i*1.38,h+.005,z+d/2+.11,.14,.13,.31,C.wood);
      bricksFace(x,z+d/2+.016,w,h-.2,.1,Math.round(w*1.25),['#B4805E','#D1A37D','#C4976E']);}
    if(collides){block(x-w/2,z-d/2,x+w/2,z+d/2);quad([x-w/2-.15,.009,z+d/2+.02],[x+w/2-.15,.009,z+d/2+.02],[x+w/2-1.48,.009,z+d/2-.34],[x-w/2-1.35,.009,z+d/2-.36],'#AD865F');quad([x-w/2,.009,z+d/2],[x-w/2-1.35,.009,z+d/2-.36],[x-w/2-1.35,.009,z-d/2-.45],[x-w/2,.009,z-d/2],'#AB865F');}
  }
  let houses=[
    [26,-18,5.2,8.2,3.0,'#C9956D'],[25.5,-8.7,5.6,6,2.8,'#BF8F68'],
    [34,-18,6,8,3.7,'#D2AA7F'],[34,-9,6.4,6.8,3.1,'#BD8964'],
    [33,2.3,6,8.2,2.9,'#C69C73'],[32,13,6.7,7,3.4,'#C19471'],
    [23.5,-34.8,7,6,3.3,'#CDA782'],[13.6,-35,6.7,5.6,3,'#BA8B69'],
    [3,-36.8,7.5,6.9,3.6,'#CC9B74'],[-12.9,-26.8,6.1,6.9,3.0,'#CA9C75'],
    [-12.3,-16.8,7,5.7,2.8,'#B78764'],[-21,-26.6,5.2,6.2,3.4,'#CFAB80'],
    [-30.2,-29.1,4.9,5.7,2.9,'#BB926E'],[-19.8,34,5.1,6.4,2.35,'#C4916B'],
    [20.7,35,7.0,6.7,2.9,'#BE906C'],[31.5,36.2,7.3,5.9,3.12,'#CB9B73']
  ];for(let h of houses)adobe(...h,true,1);
  // Cutaway household: contiguous L-shaped heated sleeping benches. Warm red
  // channel under the edge is revealed only at the teaching cut.
  const hx=-15,hz=4;
  plate(hx,hz,8.8,7.25,.15,'#CAA77D');
  wall(-19.1,.58,-10.85,.58,2.7,.36,C.buff,.15);wall(-19.14,.6,-19.14,7.32,2.30,.36,'#D4A978',.15);
  wall(-10.88,.6,-10.88,7.35,1.1,.32,C.buff,.15);wall(-19.1,7.38,-17.08,7.38,.63,.32,C.buff,.15);
  block(-19.33,.45,-10.68,.83);block(-19.32,.75,-18.94,7.57);block(-11.05,.78,-10.7,7.53);
  plate(-14.94,1.67,7.83,1.48,.56,'#AE7858',.16);plate(-17.92,4.23,1.77,4,.58,'#AF7654',.16);
  plate(-14.94,1.71,7.88,1.5,.11,'#DFC29A',.71);plate(-17.92,4.21,1.79,4.02,.11,'#DFC29A',.71);
  for(let xx=-17.2;xx<=-11.3;xx+=.95)box(xx,.425,2.425,.54,.28,.04,'#3e2828');
  for(let zz=2.89;zz<6;zz+=.72)box(-17.023,.425,zz,.025,.21,.38,'#724637');
  rug(-15.5,1.67,2.12,1.0,.826,C.teal);rug(-17.9,4.55,1.2,2.38,.827,C.berry);
  box(-13,2.06,.795,1.0,.63,.055,'#6B503B');flagWall(-16.8,1.90,.79,.98,1.18,C.oxide);
  cyl(-12.18,.55,5.60,.64,.44,.8,C.rose,10);ellipse(-12.18,5.60,.33,.33,.956,'#584135');
  vessel(-11.68,2.65,.86,C.buff,.15);vessel(-11.70,3.5,.59,C.teal,.15,1);
  block(-18.99,.8,-11.02,2.43);block(-18.95,2.42,-17.06,6.28);block(-12.84,4.94,-11.52,6.27);
  // A row of projecting rafters over the intact strip, leaving view into sufa.
  for(let j=0;j<5;j++){let xx=-18.87+j*1.94;beam([xx,2.74,.49],[xx,2.5,2.78],.085,C.wood);}
  // River-bank bath: modeled fired-brick chambers, lime-plaster lining, floor
  // removed on the visitor side to reveal the closely spaced flue channels.
  const bath='#B67853',plaster='#D0AE88';plate(-30.7,-11.60,9.1,9.4,.17,bath);
  wall(-35.0,-15.95,-26.42,-15.95,2.84,.38,bath,.17);
  wall(-35.0,-15.90,-35.0,-7.08,2.48,.42,bath,.17);
  wall(-26.43,-15.98,-26.43,-8.48,1.63,.35,bath,.17);
  wall(-34.9,-11.85,-32.7,-11.85,1.82,.30,plaster,.17);wall(-31.37,-11.85,-26.6,-11.85,1.82,.30,plaster,.17);
  wall(-30.05,-15.83,-30.05,-11.93,2.46,.35,plaster,.17);
  block(-35.27,-16.18,-26.19,-15.74);block(-35.21,-15.9,-34.79,-6.89);block(-26.62,-15.9,-26.24,-8.3);
  rect(-30.58,-9.27,7.76,3.55,.183,'#694F42');
  for(let j=0;j<7;j++){
    let xx=-33.98+j*1.07;
    plate(xx,-9.28,.48,3.32,.59,bath,.18);
    for(let k=0;k<4;k++)box(xx,.43,-10.62+k*.83,.49,.026,.072,'#D0A47F');
  }
  plate(-32.54,-9.26,3.56,3.51,.125,plaster,.77);rect(-32.54,-9.26,3.38,3.35,.902,'#DCC19C');
  for(let j=0;j<4;j++)box(-33.78+j*.80,.909,-9.26,.027,.012,3.31,'#BA9674');
  for(let j=0;j<4;j++)box(-32.56,.910,-10.48+j*.81,3.29,.012,.025,'#BA9674');
  block(-34.44,-11.11,-26.91,-7.41);
  // Furnace behind the chambers and a small basin: no added full modern dome.
  
  cyl(-32.88,.54,-14.10,.74,.72,.74,plaster,10);ellipse(-32.88,-14.1,.51,.51,.916,'#72A09B');
  bricksFace(-30.7,-15.735,8.3,2.40,.26,27,['#C58B62','#A96A4A','#CA9573']);
  box(-28.1,.53,-7.0,1.14,.42,.035,'#4C3C35');box(-28.1,.30,-6.84,.75,.11,.4,'#855441');
  // Workshop: hand-thrown wares, open chamber and low arched stoke-hole.
  const kx=-22.35,kz=19.60;
  ellipse(kx,kz,2.72,2.15,.019,'#B68C62');
  // Rotate a partial lathed profile; wedge faces close both teaching edges.
  function cutDome(x,z,profile,col,from=-3*PI/2+.63,to=PI/2-.67,n=18){
    for(let i=0;i<profile.length-1;i++){let [y,r]=profile[i],[yy,rr]=profile[i+1];
      for(let j=0;j<n;j++){
        const a=from+(to-from)*j/n,e=from+(to-from)*(j+1)/n;const p=(t,level,rad)=>[x+Math.cos(t)*rad,level,z+Math.sin(t)*rad];const q1=p(a,y,r),q2=p(e,y,r),q3=p(e,yy,rr),q4=p(a,yy,rr);
        quad(q1,q4,q3,q2,col);
        if(j===0||j===n-1){let t=j===0?a:e;quad([x,y,z],p(t,y,r),p(t,yy,rr),[x,yy,z],C.rose);}
      }
    }
  }
  cutDome(kx,kz,[[.02,1.44],[.83,1.50],[1.41,1.38],[1.99,.97],[2.28,.35]],'#AB6348');
  cyl(kx,.19,kz,1.2,1.1,.20,'#ff832d',14);cyl(kx,.97,kz,1.30,1.30,.13,'#8D503B',12);for(let j=0;j<5;j++){let a=TAU*j/5;ellipse(kx+Math.cos(a)*.75,kz+Math.sin(a)*.75,.10,.10,1.037,'#543B34',7);}
  for(let j=0;j<3;j++)vessel(kx-.49+j*.36,kz+.46,.5,C.rose,1.047,0);
  block(kx-1.31,kz-1.32,kx+1.32,kz+1.33);
  clothRoof(-25.9,16.3,4.5,2.6,2.33,'#BF9869','#D1B289');
  box(-25.96,.66,16.52,3.58,.17,.97,C.wood2);for(let dx of [-1.39,1.39])for(let dz of [-.3,.3])box(-25.96+dx,.32,16.52+dz,.10,.65,.10,C.wood);
  jarPile(-27.21,16.62,4,.67,.75);jarPile(-24.98,18.78,4,.71,0);vessel(-24.66,20.89,1.32,C.berry);vessel(-24.04,21.19,.88,C.buff,0,1);
  for(let i=0;i<7;i++)beam([kx-2.4+(i%3)*.21,.14+Math.floor(i/3)*.135,kz-1.45],[kx-2.31+(i%3)*.21,.12+Math.floor(i/3)*.135,kz-.42],.081,C.wood);
  // Boats face the current. Curved hulls with visible gunwales and thwarts;
  // at the crossing the decking spans them transversely as in the account.
  function boat(x,z,L=5.8,W=1.68,base=-.25,hull=C.wood2) {
    let sections=[[-.5,.02,.61],[-.38,.63,.49],[-.19,1,.42],[.19,1,.42],[.38,.67,.50],[.5,.02,.67]];
    const vert=(at,side,frac,hh)=>[x+side*at[1]*W*.5*frac,base+hh,z+at[0]*L];
    for(let i=0;i<sections.length-1;i++){let a=sections[i],e=sections[i+1];
      for(let s of [-1,1]){
        let aa=vert(a,s,1,a[2]),ee=vert(e,s,1,e[2]),lo=vert(a,s,.48,.03),ll=vert(e,s,.48,.03);
        if(s>0)quad(aa,ee,ll,lo,hull);else quad(ee,aa,lo,ll,hull);
        beam(aa,ee,.050,'#C59A6C',4);
      }
      quad(vert(a,-1,.50,.14),vert(e,-1,.50,.14),vert(e,1,.50,.14),vert(a,1,.50,.14),C.dark);
    }
    for(let j of [-1,0,1])box(x,base+.39,z+j*L*.20,W*(j===0?.91:.80),.11,.15,'#B08B62');
  }
  for(let i=0;i<6;i++)boat(-41.0-i*4.62,23.03,7.15,1.57,-.29,i%2?C.wood2:C.wood);
  box(-52.48,.185,23.0,27.8,.23,3.42,C.wood);
  const woodB=['#B18A62','#B89165','#A77D57','#C29A6E','#B58C62'];
  for(let k=0;k<55;k++){let xx=-66.28+k*.509;box(xx,.347,23,.482,.12,3.58,choice(woodB));}
  for(let j=0;j<=6;j++){
    let xx=-66.15+j*4.6;
    for(let zz of [21.28,24.72]){cyl(xx,.76,zz,.079,.064,.77,C.wood,6);if(j<6){
      beam([xx,1.04,zz],[xx+2.3,.85,zz],.036,'#917957',4);beam([xx+2.3,.85,zz],[xx+4.6,1.04,zz],.036,'#917957',4);}}
  }
  boat(-41.9,12.7,5.4,1.65,-.28,C.oxide);boat(-44.2,11.05,4.7,1.32,-.28,C.wood2);
  for(let zz of [9.8,14.95])cyl(-38.97,.40,zz,.16,.12,.89,C.wood,8);
  crates(-37.02,12.45,.92,.55,.72);crates(-36.44,13.33,.88,.61,.82);
  // Trees use slender tapering trunks, multiple asymmetric willow crowns, and
  // limited foliage colours. Grasses and river reeds already cover near bank.
  function tree(x,z,scale=1,form=0){
    let s=scale,wood='#806847';ellipse(x-.65*s,z-.28*s,1.56*s,.92*s,.014,'#B28F66',10);
    cyl(x,1.18*s,z,.23*s,.13*s,2.36*s,wood,6);
    let bend=rnd()*.55;beam([x,1.42*s,z],[x+.68*s,2.38*s,z+.36*s],.094*s,wood);
    beam([x-.025,1.50*s,z],[x-.67*s,2.36*s,z-.17*s],.09*s,wood);
    const mark3_14=b.v.length;let lush=form?['#799365','#7E9967','#92A572']:['#809366','#95A26E','#A2AC7E'];
    for(let j=0;j<3;j++){let a=TAU*j/3+bend,r=.62*s,rx=(form?.72:1.02)*s;b.ell(x+Math.cos(a)*r,(2.87+(j%2)*.14)*s,z+Math.sin(a)*r,rx,(form?1.68:1.12)*s,rx*.87,lush[j],7);}
    if(form)b.ell(x,4.12*s,z,.53*s,1.22*s,.61*s,lush[1],6);b.breeze(mark3_14,3);

  }
  for(let t of [[-36.36,-20,1.2,1],[-36.24,1.17,1.05,1],[-34.2,5.0,.88,0],[-34.9,17.6,.80,1],[-34.2,32.7,1.0,0],[26.3,25,1.02,0],[25.9,1.2,.88,0],[.85,15.3,.77,0],[-7.9,-27,.9,1],[2.7,-32.4,.8,0],[-22.7,-7.49,.8,0],[-70.6,18.6,1.1,1],[-73.4,29.1,1.2,0]])tree(...t);
  for(let i=0;i<17;i++){let x=choice([-1,1]),z=-81+rnd()*134;
    if(x<0)tree(-74-rnd()*15,z,.64+rnd()*.48,i%3?0:1);else tree(43+rnd()*19,z,.62+rnd()*.49,0);}
  for(let i=0;i<22;i++){let x=i<14?-32+rnd()*83:43+rnd()*19,z=i<14?-48-rnd()*13:-49+rnd()*86;adobe(x,z,3.2+rnd()*4,3+rnd()*4,1.7+rnd()*1.33,choice(['#C0A081','#CFAE8B','#B69070']),false,0);}
  // Compact baggage camel; domesticated caravan animals are illustrative.
  function camel(x,z,sgn=1){
    ellipse(x-.47,z-.25,1.57,.58,.013,'#B68D62',10);let s=.91,body='#B18A57',light='#CEA675';const X=a=>x+a*sgn*s,Z=a=>z+a*s;
    for(let a of [-.58,.56])for(let d of [-.29,.29]){
      let an=a+.05*(d>0?1:-1);beam([X(a),1.42*s,Z(d)],[X(an+.08),.67*s,Z(d+.025)],.095*s,body);beam([X(an+.08),.67*s,Z(d+.025)],[X(an-.035),.12*s,Z(d+.035)],.08*s,body);
      box(X(an+.035),.075*s,Z(d+.035),.24*s,.12*s,.16*s,'#806343');
    }
    b.ell(x,1.49*s,z,1.00*s,.52*s,.46*s,body,8);
    b.ell(X(-.41),1.88*s,z,.31*s,.41*s,.32*s,body,7);b.ell(X(.27),1.88*s,z,.32*s,.39*s,.32*s,body,7);
    beam([X(.55),1.53*s,z],[X(.98),1.9*s,Z(.025)],.24*s,body,7);beam([X(.98),1.9*s,Z(.025)],[X(1.21),2.69*s,Z(.04)],.147*s,body,7);
    b.ell(X(1.37),2.70*s,Z(.03),.30*s,.17*s,.15*s,light,7);box(X(1.43),2.72*s,Z(.164),.042*s,.038*s,.019*s,'#554235');
    beam([X(-.88),1.54*s,z],[X(-1.09),.78*s,Z(.09)],.043*s,body,4);
    for(let d of [-.405,.405]){box(X(-.12),1.56*s,Z(d),.72*s,.62*s,.25*s,C.oxide);box(X(-.13),1.56*s,Z(d*1.24),.17*s,.60*s,.03*s,C.cream);}
  }
  camel(18.0,15.6,-1);camel(20.7,18.5,-1);crates(17.4,17.4,.89,.70,.72);vessel(18.38,16.72,.86,C.buff);
  // Cinematic interpretive set dressing. Timber eaves, textile colours,
  // boat cargo, marsh vegetation and minor roofs are illustrative, not new
  // excavated features. No change to the 1370s footprints or collision map.
  const brass='#CE9D54',antique='#E5C493',slate='#6F8081',deepwood='#73513C';
  // Projecting timber and irregular fired-brick courses on existing volumes:
  // they break the skyline in the approach shot without adding towers.
  for(const [x,w,z,y] of [[3.30,5.88,-2.21,5.02],[16.92,5.44,-2.21,5.15],[10.04,7.62,-18.97,5.71]]){
    box(x,y+.045,z,w+.2,.11,.34,'#BA916F');
    for(let j=0;j<9;j++){
      const xx=x-w*.46+j*w*.115, ext=.31+((j*11)%7)*.027;
      box(xx,y-.043,z+ext*.39,.085,.115,ext+.21,j%3?deepwood:'#9B7255');
      if(j%2===0){box(xx,y-.27,z+.037,.064,.39,.10,'#A37858');box(xx,y-.06,z+.15,.085,.07,.21,'#9A704F');}
    }
  }
  for(const sx of [-1,1]){
    const xx=10+sx*1.34, zz=portalZ+.847;
    for(let k=0;k<7;k++){
      const y=2.58+k*.343;
      quad([xx,y+.078,zz],[xx-.069,y,zz],[xx,y-.078,zz],[xx+.069,y,zz],k%2?'#BD9E7B':'#CBAC88');
    }
    beam([10+sx*1.95,3.62,zz],[10+sx*1.95,3.67,zz+.25],.037,deepwood,5);
    cyl(10+sx*1.95,3.53,zz+.24,.085,.058,.126,brass,7);
    cyl(10+sx*1.95,3.593,zz+.24,.057,.041,.027,antique,7);
  }
  for(const [x,z,y,ox] of [[25.5,-8.7,2.8,1.6],[-12.9,-26.8,3.0,.9],[-12.3,-16.8,2.8,-1.25],[-21,-26.6,3.4,1.32],[34,-9,3.1,-.9],[13.6,-35,3,-1.45]]){
    box(x+ox,y+.37,z-.89,.59,.47,.54,'#A77A59');
    box(x+ox,y+.62,z-.89,.67,.08,.63,'#BE986F');
    rect(x+ox,z-.89,.39,.35,y+.664,'#866650');
    beam([x+ox-.94,y+.22,z+.88],[x+ox+.72,y+.22,z+.88],.069,'#9A7657',5);
  }
  // Bolt of woven fabric visible under the market canopies. The hems curve
  // between nails and have simple woven bands rather than heraldic flags.
  function hanging(x,z,w,y,h,tone,edge){
    const mark2_17=b.v.length;let N=8; const f=(u,v)=>[x+(u-.5)*w,y-h*v-.082*Math.sin(PI*u),z+.122*Math.sin(u*PI*3.1+v*1.7)*v];
    for(let u=0;u<N;u++)for(let v=0;v<5;v++){
      const t=u/N,r=(u+1)/N,b=v/5,k=(v+1)/5;
      quad(f(t,b),f(t,k),f(r,k),f(r,b),v===0||v===4?edge:tone);
    }
b.breeze(mark2_17,2);
    beam([x-w*.54,y+.025,z],[x+w*.54,y+.025,z],.037,deepwood,5);
  }
  hanging(15.22,21.03,2.8,2.45,.42,'#587776','#CDAB76');
  hanging(23.52,11.56,2.49,2.43,.42,'#A9644E','#E0C18D');
  hanging(-25.86,14.98,3.02,2.26,.38,'#B58B56','#E3BE8E');
  hanging(13.13,-18.952,.67,4.31,.91,C.teal,antique);
  // Small, low-contrast wares at the porches of the extant teaching showpieces.
  // Not at the stop coordinates nor on the west street / bridge path.
  for(const [x,z,col] of [[18.2,7.71,C.teal],[18.85,7.52,C.rose],[-24.18,17.48,C.buff],[-23.56,17.9,C.teal2],[-15.81,2.57,C.rose],[13.65,-17.61,C.teal]]){
    vessel(x,z,.53+(Math.abs(x)%1)*.32,col,x===13.65?2.04:x===-15.81?.16:0,x<0?2:1);
  }
  // Darker middle-distance willow crowns and a visual bank edge: irregular
  // silhouettes frame the city instead of a uniform row of repeated houses.
  tree(-34.5,-32.51,1.43,1);tree(-37.06,-22.4,.90,0);tree(-34.22,.45,1.28,1);
  tree(-71.48,-19.5,1.38,1);tree(-74.58,-25.94,1.45,1);tree(-76.06,-19.90,.94,0);
  tree(-6.39,30.52,1.23,0);tree(-4.03,30.97,.88,1);
  // Reed vanes, flat-water seams and a second quiet vessel away from the bridge.
  // No claim is made about this little wharf or roofline in the historical record.
  let bankSeed=87324;const bankRandom=()=>((bankSeed=Math.imul(bankSeed,1664525)+1013904223>>>0)/4294967296);
  const mark1_42=b.v.length;for(let i=0;i<42;i++){
    const z=-31+bankRandom()*74;if(Math.abs(z-23)<3.95)continue;
    const x=-39.6+bankRandom()*1.36;
    for(let k=0;k<5;k++){
      const xx=x+(bankRandom()-.5)*.65,zz=z+(bankRandom()-.5)*.68,h=.46+bankRandom()*.8,
      tint=['#97A071','#777C59','#ADAA72','#8C9367'][Math.floor(bankRandom()*4)];
      tri([xx-.04,-.03,zz],[xx+.045,-.03,zz],[xx-.12,h,zz+.17],tint);
      if(k%3===0)tri([xx-.12,h,zz+.17],[xx-.16,h+.115,zz+.19],[xx-.08,h+.09,zz+.21],'#9B7E59');
    }
  }
b.breeze(mark1_42,1);
  for(let j=0;j<35;j++){
    const x=-63+bankRandom()*23,z=-43+bankRandom()*91;if(Math.abs(z-23)<3.15)continue;
    const l=.6+bankRandom()*2.2;
    tri([x,-.221,z],[x+l,-.221,z+.028],[x+l*.70,-.221,z-.026],j%7===0?'#A4BBB0':'#83A8A3');
  }
  boat(-42.02,-5.88,5.30,1.53,-.28,'#896347');
  box(-42.16,.09,-5.38,.74,.34,.55,'#9A795A',.04);
  b.ell(-41.80,.10,-6.39,.24,.25,.39,'#C2A17C',7);
  beam([-42.74,.19,-5.15],[-41.37,.13,-7.93],.044,'#B39267',5);
  cyl(-39.04,.32,-7.29,.086,.067,.72,deepwood,6);
  beam([-41.90,.31,-7.63],[-40.23,.046,-7.43],.026,'#A78E6E',4);
  beam([-40.23,.046,-7.43],[-39.04,.59,-7.29],.026,'#A78E6E',4);
  // Long, low cast shadow swatches. Kept flush with existing town terrain.
  for(const [x,z,l,w] of [[-34.5,-32.51,5.21,.51],[-34.22,.45,4.01,.42],[-6.39,30.52,3.77,.32],[-4.03,30.97,2.76,.23]]){
    quad([x-.36,.007,z-w],[x+.30,.007,z+w*.58],[x-l,.007,z-w*.64-1.25],[x-l-.64,.007,z-w*.73-1.33],'#B58F6B');
  }
  // A few distant silhouettes across the river, not labelled monuments.
  for(let i=0;i<6;i++)adobe(-88-rnd()*26,-30+rnd()*54,3.5+rnd()*2,4+rnd()*2,1.9+rnd()*1.16,choice(['#C8AE8A','#C2A27D']),false,0);
  // The original footprints remain fixed. Upper finishes, awnings and distant
  // skyline are interpretive. Small cutaways let the player see the flues.
  const ink='#233d4d',tile='#298580',rust='#ad452e';
  function frieze(x,y,z,w,H,tc=tile){
    const n=Math.ceil(w/.39),a=w/n;
    box(x,y,z,w,H,.05,tc);
    for(let j=0;j<n;j++){
      let xx=x-w/2+a*(j+.5);
      for(let m of [1,.55])quad([xx,y+.47*H*m,z+.035/m],[xx-.48*a*m,y,z+.035/m],[xx,y-.47*H*m,z+.035/m],[xx+.48*a*m,y,z+.035/m],m===1?C.cream:tc);
    }
  }
  function dome(x,y,z,r,tone){
    const pt=(j,a)=>[x+r*Math.cos(a)*Math.cos(j*TAU/20),y+r*.83*Math.sin(a),z+r*Math.cos(a)*Math.sin(j*TAU/20)];
    cyl(x,y-.18,z,r*1.03,r*1.02,.4,C.cream,20);
    for(let i=0;i<6;i++)for(let j=0;j<20;j++){
      const a=i*PI/12,e=a+PI/12;
      quad(pt(j,a),pt(j,e),pt(j+1,e),pt(j+1,a),j%4?tone:'#58a099');
    }
    cyl(x,y+r*.83+.12,z,.14,.025,.42,brass,8)
  }
  function lamp(x,y,z){
    cyl(x,y,z,.114,.11,.29,'#ffca68',8);
    for(let j of [-1,1])cyl(x,y+j*.18,z,j<0?.045:.15,j<0?.15:.045,.11,brass,8);
    for(let side of [-1,1])box(x+side*.1,y,z+.045,.021,.3,.022,deepwood);
  }
  for(let side of [-1,1]){
    let X=10+side*3.37;
    for(let Z of [-6,-10,-14,-18]){
      cyl(X,3.74,Z,.155,.13,3.42,C.wood,10);
      cyl(X,2.24,Z,.265,.23,.4,C.cream,8);
      cyl(X,5.19,Z,.18,.32,.36,C.cream,8);
      beam([X,4.73,Z],[X-side*.85,5.51,Z],.095,C.wood);
      lamp(X-side*.24,4.18,Z);
    }
    box(X-side*.2,5.56,-12,.28,.3,14,C.wood);
    for(let j=0;j<3;j++){
      let Z=-10-j*3.35;
      box(X,2.27,Z,1.25,.37,2.8,C.rose);
      rug(X-side*.12,Z,1.04,2.74,2.47,j%2?C.teal:C.berry);
      box(X,2.60,Z-.95,.9,.25,.37,j%2?C.cream:C.wood2);
    }
    block(X-.68,-18.62,X+.68,-8.7);
    for(let zz of [-16,-12]){
      box(10,5.49,zz,7.7,.22,.26,C.wood);
      hanging(10,zz,5.9,5.42,.61,C.berry,brass)
    }
    for(let J=0;J<2;J++){
      let xx=10+side*(2.4+J*1.35);
      gateway(xx,2.05,-18.78,.44,1.23,2.31,.20,.67,C.cream);
      plankDoor(xx,2.07,-18.91,.83,1.62)
    }
    hanging(10+side*3.39,-1.53,1.55,4.9,2.06,C.berry,brass)
  }
  // A model of the excavated platform grid makes the evidence visible on site.
  box(10,2.31,-14.55,2.42,.49,2.81,C.wood2);
  box(10,2.595,-14.55,2.31,.1,2.72,C.cream);
  for(const X of [-1,-.41,.41,1])box(10+X,2.77,-14.55,.11,.26,2.55,C.rose);
  for(let j=0;j<5;j++)for(let side of [-1,1])box(10+.69*side,2.77,-15.76+j*.61,.6,.25,.09,C.rose);
  for(let zz of [-15.74,-14.99,-14.14])box(10,2.77,zz,.76,.26,.1,C.rose);
  block(8.78,-15.93,11.22,-13.13);
  frieze(10,5.05,-18.72,7.36,.28,ink);
  rug(10,-5.54,2.26,4.94,2.077,C.berry);
  // Keep a clear central approach and open sky over the courtyard.
  for(let j=0;j<6;j++)box(10,5.68,-9-j*1.84,7.86,.15,.19,deepwood);
  for(let X of [7.62,12.38])box(X,5.84,-13.81,2.95,.18,10.83,'#cc9963');
  for(let X of [8.52,11.48])lamp(X,3.21,-1.22);
  // Enterable house, hearth and a visible section of a flue.
  for(const X of [-19.14,-10.88])box(X,2.04,4,.34,1.88,6.82,C.buff);
  for(const X of [-17.8,-12.19]){box(X,1.55,7.4,2.68,2.8,.36,C.buff);block(X-1.34,7.2,X+1.34,7.58)}
  box(-15,2.91,7.4,4,.32,.42,C.wood);
  for(let j=0;j<5;j++)box(-18.5+j*1.74,3.02,4,.17,.15,7.8,C.wood);
  box(-15,3.19,3.97,8.85,.23,7.67,C.wood2);
  rug(-15.20,4.77,2.36,2.85,.167,C.berry);
  for(const X of [-16.25,-15.3,-14.35]){
    box(X,.389,2.451,.45,.048,.019,'#ef8132');
    box(X,.419,2.46,.37,.015,.016,'#ffbe57')
  }
  for(let X of [-16.7,-14.95,-12.86])box(X,.948,1.24,1.43,.22,.55,X===-14.95?C.berry:brass);
  lamp(-12.75,1.56,1.86);
  // Bath porch extends toward the river. Higher chambers and cool plaster.
  for(let X of [-35,-26.43]){
    box(X,1.67,-9.77,.37,3.34,12.46,'#ceb998');
    block(X-.19,-15.87,X+.19,-3.54);
  }
  for(let X of [-33.9,-27.54]){
    box(X,1.66,-3.66,2.5,3.32,.41,'#c89a6a');
    block(X-1.25,-3.85,X+1.25,-3.44);
    frieze(X,2.24,-3.425,2.42,.26);
  }
  gateway(-30.75,.02,-3.6,1.43,1.97,3.64,.56,2.10,'#d59968');
  block(-32.79,-3.87,-32.18,-3.41);block(-29.32,-3.87,-28.61,-3.41);
  box(-30.71,3.69,-9.8,9.36,.27,12.92,C.cream);
  dome(-30.7,4.05,-10.6,3.72,'#357e82');
  for(const X of [-33,-28.6])dome(X,4,-5.92,1.34,'#73a9a3');
  frieze(-30.72,2.55,-11.64,8.22,.39);
  box(-30.7,2.57,-11.9,8.26,1.57,.28,'#b9cec1');
  for(const X of [-33.78,-31.39,-29,-27.44]){slot(X,1.95,-11.65,.79,.94);lamp(X,2.01,-11.53)}
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)rect(-34.03+1.11*i,-6.81+j*1.1,1.082,1.063,.036,(i+j)%2?'#759899':'#99b6aa');
  for(let j=0;j<3;j++){let xx=-30.24+j*1.07;box(xx,.203,-9.27,.51,.032,3.25,'#ce6234');box(xx,.224,-9.27,.21,.023,3.22,'#fbab58')}
  for(let j=0;j<3;j++)box(-29.51,.836,-10.65+j*.51,3.52,.13,.488,'#b2cbc5');
  // Atelier with open entrance, racks and terracotta wares.
  box(-22.52,1.68,17.29,5.91,3.36,.33,'#ae6a43');block(-25.48,17.11,-19.57,17.47);
  for(let X of [-25.40,-19.57]){
   box(X,1.25,20.10,.22,2.5,5.69,'#ad6845');block(X-.13,17.25,X+.13,22.95);
   cyl(X,1.63,22.9,.12,.12,3.26,deepwood,7);
  }
  for(let j=0;j<6;j++)box(-22.48,3.28,17.5+j,6.53,.16,.16,deepwood);
  clothRoof(-22.48,20,6.29,6.35,3.43,rust,'#d79054');
  for(let j=0;j<2;j++){
    box(-20.35,1.15+j*.79,19.62,.78,.12,3.91,C.wood);
    for(let k=0;k<5;k++)vessel(-20.4,18.16+k*.72,.67,k%3?C.rose:C.teal,1.22+j*.79,k%3)
  }
  block(-20.88,17.51,-19.7,21.56);
  for(let j=0;j<6;j++)box(kx-.48+j*.18,.34,kz+.82,.16,.11,.56,j%2?'#f69837':'#fdcc60',.29*j);
  // South market; tables, fruit, pigments, awnings & suspended patterned cloth.
  for(const [X,Z,n] of [[-9,13,1],[-9,18,0],[2.72,7,2],[2.72,11,1],[17.3,9.41,0],[17.3,4.18,1],[-20,-5,2],[-13,-8,1],[-32,13,1],[-32,8,0]]){
   stall(X,Z,n);hanging(X,Z+1.64,4,2.33,.29,[tile,rust,ink][n],C.cream);
   lamp(X-1.89,1.9,Z+1.55);
   block(X-1.72,Z-.22,X+1.72,Z+.86);
  }
  for(let [X,Z] of [[23,6.9],[23.2,13.1],[15.4,22.6],[-26,16.5]])block(X-1.72,Z-.22,X+1.72,Z+.84);
  for(let X of [-5.71,-4.84,-3.97,-3.1])for(let j=0;j<3;j++)rect(X,-2.18+j*.89,.82,.82,.04,choice(['#b4613f','#c57949','#ab5d46']));
  for(let j=0;j<3;j++){let Z=2+j*5;
    for(let X of [-7.35,-1.40])cyl(X,2.18,Z,.082,.07,4.36,C.wood,7);
    hanging(-4.36,Z,5.96,4.21,.64,j%2?tile:rust,brass);
  }
  // A low skyline and trees. These distant forms do not denote named monuments.
  for(let j=0;j<45;j++){
    let X=-35+rnd()*83,Z=-39-rnd()*29;
    const h=2.6+rnd()*3.1;adobe(X,Z,4+rnd()*4,3.7+rnd()*4,h,choice([C.rose,C.buff,C.brick]),false,0);
    if(j%9===0)dome(X,h+.62,Z,1.7+rnd()*1.25,'#507b7a');
    if(j%3==1)tree(X+1.6,Z+2.7,.92+rnd()*.88,1);
  }
  for(let [X,Z,h] of [[-23,-36,10],[-3,-52,11.2],[18,-46,9.3],[41,24,9.9]]){
   cyl(X,h*.46,Z,1.08,.77,h*.92,C.brick,14);
   for(let Y of [.34,.52,.74,.91])cyl(X,h*Y,Z,1.04,1.08,.21,brass,14);
   cyl(X,h-.21,Z,.77,.76,1.2,ink,12);
   for(let j=0;j<8;j++)cyl(X+Math.cos(j*.785)*.78,h-.21,Z+Math.sin(j*.785)*.78,.078,.078,1.12,C.cream,6);
   cyl(X,h+.72,Z,1.19,.08,1.09,tile,12);
  }
  for(const [X,Z,S] of [[-36.9,-13,1.3],[-36.6,-4,1.42],[-34,18.7,1.08],[-35.8,29,1.45],[-30,-20,1.4],[-26,1,1.47],[-22.75,10,1.19],[21,1,1.6],[6,6,1.04],[14,7.4,1.22],[19,20,1.18],[-7,-13,1.22],[-22,29,.95],[-74,18,1.7]])tree(X,Z,S,1);
  for(const [X,Z] of [[-36.5,5.8],[-25.3,26],[5.9,17.4],[-10.7,24]]){
    camel(X,Z);crates(X+.5,Z+.97);block(X-.83,Z-.31,X+.88,Z+.41)
  }
  // Timber moorings, a cargo boat and linen sail on the river approach.
  for(let [X,Z,L] of [[-42,33,6.9],[-45,2.5,6.7],[-48.1,-16,8.2],[-60.8,14,7.4],[-48.32,31.1,6.2]]){
    boat(X,Z,L,2.02,-.29,deepwood);crates(X,Z+1,.83,.62,.81,.18);
    if(Z===31.1)continue;
    cyl(X,2.37,Z,.079,.046,4.58,C.wood,7);
    beam([X-1.74,4.06,Z],[X+1.39,4.61,Z],.048,deepwood);
    const start=b.v.length;
    for(let j=0;j<9;j++){
      let f=(u,v)=>[X-1.65+u*3.01+v*.18,4.05+.55*u-v*3.12,Z+.044+.49*Math.sin(PI*v)*Math.sin(PI*(.1+u*.8))];
      for(let k=0;k<6;k++)quad(f(j/9,k/6),f(j/9,(k+1)/6),f((j+1)/9,(k+1)/6),f((j+1)/9,k/6),j===0||j===8||k===5?C.oxide:'#ffe2a5')
    }b.breeze(start,2);
    beam([X,4.6,Z],[X,.26,Z+L*.45],.016,C.cream);
  }
  for(let X of [-65.6,-39.1]){
    for(let Z of [20.95,25.05]){
      cyl(X,1.63,Z,.096,.068,3.24,deepwood,8);
      lamp(X,3.36,Z);hanging(X+.61,Z,1.19,2.93,.64,Z<22?tile:C.berry,C.gold)
    }
  }
  // Reeds and small irregular clumps at water level.
  let reeds=b.v.length;
  for(let j=0;j<158;j++){
    let X=(j%4?-39.66:-65.52)+(rnd()-.5)*1.1,Z=rnd()*80-36;
    if(Math.abs(Z-23)<2.5)continue;
    for(let k=0;k<8;k++){
      let a=X+rnd()*.6,d=Z+rnd()*.99,h=.36+rnd()*.88;
      tri([a,-.29,d],[a+.083,-.29,d+.042],[a+(rnd()-.5)*.63,h,d+.19],choice(['#968138','#697142','#867633','#b69248']))
    }
  }b.breeze(reeds,1);

  vessel(10.74,-13.58,.57,C.teal,2.65,0);
  vessel(-2.92,-1.67,.72,C.teal,.046,0);
  // Rain-worn joints of the exposed paving and the water drain on top of the bath floor.
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const X=-5.71+j*.87,Z=-2.18+k*.89;
    box(X,.047,Z,.015,.009,.81,'#98603f');box(X,.047,Z,.82,.009,.016,'#98603f')
  }
  box(-32.48,.93,-8.91,3.24,.04,.27,'#465c65');
  box(-32.48,.957,-8.91,3.19,.017,.124,'#5998a4');
  for(let y0 of [.31,.39,.47])box(-15.31,y0,2.467,.43,.043,.032,y0===.39?'#db7537':'#412928');
}
