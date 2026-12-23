import {Mesh,View,SUN} from './engine.js?v=river4';
import {buildScene} from './scene.js?v=river4';
import {spots,archive,plan} from './cards.js?v=river4';
import {evidence,details} from './evidence.js?v=river4';
import {icon,emblem} from './icons.js?v=river4';
import {traveller,walkFigure} from './traveller.js?v=river4';
import {skyTexture,Soundscape} from './air.js?v=river4';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const C=$('#city'),D=$('#modal'),hud=$('#hud'),mk=$('#markers'),pi=Math.PI,TAU=2*pi;
const SKEY='saraishyq-traces-1370-v1';let saved={};try{saved=JSON.parse(localStorage.getItem(SKEY)||'{}')||{}}catch{}
let lang=saved.lang==='ru'?'ru':'kk', started=false, mode='',openID=null, bookTab='journal',mapSel=null,fail=false;
const byId=id=>spots.find(s=>s.id===id), collected=new Set((Array.isArray(saved.collected)?saved.collected:[]).filter(x=>byId(x))), done=()=>collected.size===spots.length;
const L=(kk,ru)=>lang==='ru'?ru:kk,t=s=>s[lang], v2=s=>s[lang].name;
let targetID=byId(saved.target)?.id||spots.find(s=>!collected.has(s.id))?.id||spots[0].id;
let x=Number.isFinite(saved.x)?saved.x:10,z=Number.isFinite(saved.z)?saved.z:22,face=Number.isFinite(saved.face)?saved.face:0,yaw=Number.isFinite(saved.yaw)?saved.yaw:0,tall=!!saved.tall, sound=saved.sound===true,ac=null;
let cam=null,aim=null,path=[],autoTo=null,near=null,frame=0,ts=0,elapsed=0,walk=0,walking=false,lastRender=0,lastStore=0,toastEnd=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,f)=>a+(b-a)*f, mix=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f));
const audio=new Soundscape();
let low=saved.low===true,pitch=Number.isFinite(saved.pitch)?clamp(saved.pitch,-.7,2.5):.24;
let selected=Array.isArray(saved.selected)?[...new Set(saved.selected.filter(id=>collected.has(id)))].slice(0,2):[];
let words=typeof saved.words==='string'?saved.words.slice(0,1200):'',completed=!!(saved.completed&&done()&&selected.length===2&&words),stored=true;
let reading=null,found=false,manualLook=false;
const foundIds=new Set([...(Array.isArray(saved.foundIds)?saved.foundIds:[]),...collected]);
function save(){
 const data={...saved,entered:started||!!saved.entered,collected:[...collected],x,z,face,yaw,lang,tall,sound,target:targetID,pitch,low,selected,words,completed,foundIds:[...foundIds]};
 try{localStorage.setItem(SKEY,JSON.stringify(data));stored=true}catch{if(stored)toast(L('Бұл браузерде прогресс сақталмады.','Не удалось сохранить прогресс в браузере.'));stored=false}
}
const ENT=s=>s.replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const chime=(good=true)=>audio.chime(good);
function toast(m){$('#toast').textContent=m;$('#toast').hidden=false;toastEnd=performance.now()+2200}
const world=new Mesh();let view,wind, initError='';try{buildScene(world);world.freeze();view=new View(C);view.setStaticWorld(world);wind=world.splitWind()}catch(e){initError=String(e);console.error(e)}
function terrain(a,b){if(a>-19.32&&a<-10.6&&b>.5&&b<7.6)return .17;if(a>=0&&a<=20&&b>=-26.5&&b<=-1.5)return 2.04;if(a>8.8&&a<11.2&&b>=-1.5&&b<=.15)return 2.04*clamp((.15-b)/1.65,0,1);if(a>=-66&&a<=-39&&Math.abs(b-23)<2.6)return .35;return 0}
function isOpen(a,b,r=.27){if(a< -82||a>37||b< -33||b>37)return false;if(a< -39&&a> -66 && Math.abs(b-23)>1.36)return false;return !world.coll.some(q=>a>q[0]-r&&a<q[2]+r&&b>q[1]-r&&b<q[3]+r)}
if(!isOpen(x,z)){
 let safe=null;for(let rad=.38;rad<6&&!safe;rad+=.38)for(let k=0;k<16;k++){let X=x+rad*Math.cos(k*pi/8),Z=z+rad*Math.sin(k*pi/8);if(isOpen(X,Z)){safe=[X,Z];break}}
 ;[x,z]=safe||[10,22]
}
const hero=traveller(),folk=[traveller('#9d4f39','#edd4a1',false),traveller('#255564','#daba75',false),traveller('#6b3f4b','#db9c54',false)];
const birds=new Mesh(),waves=new Mesh(),shadow=new Mesh();

for(let j=0;j<16;j++){let a=j*TAU/16,b=(j+1)*TAU/16;shadow.tri([0,.04,0],[.45*Math.cos(a),.04,.28*Math.sin(a)],[.45*Math.cos(b),.04,.28*Math.sin(b)],'#69493c')}
for(const [dx,dy,dz] of [[0,0,0],[.6,.15,.8],[-.65,-.07,.72]]){birds.tri([dx,dy,dz],[dx-.6,dy+.23,dz+.15],[dx-.1,dy+.05,dz+.23],'#5a6460');birds.tri([dx,dy,dz],[dx+.63,dy+.19,dz+.13],[dx+.08,dy+.03,dz+.23],'#5c6762')}
for(let i=0;i<40;i++){const u=(i*19.7)%23-63.5,v=(i*7.37)%80-34,h=-.21+Math.sin(i)*.006;waves.tri([u,h,v],[u+1.4,h,v+.07],[u+.92,h,v+.12],i%3?'#83bbb1':'#b1d0ba')}
function modal(k,title,html){$('#kicker').textContent=k;$('#mtitle').textContent=title;$('#content').innerHTML=html;D.scrollTop=0;if(!D.open){D.showModal();keys.clear();touches.clear();taps.clear();$$('#pad button').forEach(e=>e.classList.remove('active'))}}
function closeModal(){if(D.open)D.close();mode='';openID=null;fail=false;leaveFocus()}
$('#close').onclick=closeModal;D.addEventListener('close',()=>{if(D.open||mode==='look'&&reading)return;mode='';openID=null;fail=false;leaveFocus()});D.addEventListener('click',e=>{if(e.target===D){const r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
for(const m of [shadow,birds,waves])m.freeze();
const pinMap=new Map();
for(const [i,s] of spots.entries()){
 const b=document.createElement('button');b.hidden=true;b.className='pin';b.innerHTML='<b><i>'+(i+1)+'</i></b>';
 b.onclick=()=>{if(near===s)inspect(s);else openMap(s.id)};
 mk.append(b);pinMap.set(s.id,b);
}
const el=(id)=>document.getElementById(id),txt=(id,value)=>el(id).textContent=value;
const label=(id,title,shape)=>{const e=el(id);e.title=title;e.setAttribute('aria-label',title);if(shape)e.innerHTML=icon(shape)};
const isClose=(s,d)=>d<=evidence[s.id].radius&&(s.id!=='bath'||z<=-4.44);
const clues=s=>evidence[s.id][lang],proof=s=>s.id==='bridge'?L('Жазба дерек','Письменный источник'):L('Қазба дерегі','Данные раскопок');
skyTexture(el('clouds'));
el('emblem').innerHTML=el('trim').innerHTML=emblem;
$$('#pad button').forEach(b=>b.innerHTML=icon('move'));
$('#mapBtn span').innerHTML=icon('map');$('#bookBtn span').innerHTML=icon('book');
function translate(){
 document.documentElement.lang=lang;document.title=L('Сарайшық: Жайық бойындағы қала','Сарайшык: Город на Жайыке');
 txt('brandline',L('Дала шежіресі','Степная летопись'));txt('introTag',L('XIV ғасырдың соңы','Конец XIV века'));
 txt('title',L('Сарайшық','Сарайшык'));txt('subtitle',L('Жайық бойындағы қала','Город на Жайыке'));
 el('start').innerHTML=icon('play')+(saved.entered?L('Жалғастыру','Продолжить'):L('Ойнау','Играть'));
 el('readFirst').innerHTML=icon('book')+L('Қала туралы','О городе');
 el('skip').innerHTML=L('Өткізіп жіберу','Пропустить')+icon('skip');
 txt('resume',saved.entered?L('Күнделік · ','Дневник · ')+collected.size+' / 6':'');
 txt('postcard',L('Көркем реконструкция · 6 аялдама','Реконструкция · 6 остановок'));
 label('lang',L('Тілді ауыстыру','Сменить язык'));txt('lang',L('RU','ҚАЗ'));
 label('sound',L('Дыбыс','Звук'),sound?'sound':'mute');el('sound').setAttribute('aria-pressed',String(sound));
 label('help',L('Басқару және баптаулар','Управление и настройки'),'settings');
 label('full',L('Толық экран','Полный экран'),'screen');el('full').hidden=!document.fullscreenEnabled;
 label('leave',L('Серуенге оралу','Вернуться к прогулке'),'close');label('close',L('Жабу','Закрыть'),'close');
 label('spotlight',L('Белгіні табу','Найти признак'),'search');label('other',L('Бөлшекті қарау','Рассмотреть деталь'),'search');txt('ask',L('Сұраққа өту','К вопросу'));
 txt('mLabel',L('Карта','Карта'));txt('jLabel',L('Күнделік','Дневник'));label('mapBtn',L('Карта','Карта'));
 txt('moveHelp',L('WASD · Сүйреп бұр · E — зерттеу','WASD · Обзор мышью · E — осмотр'));
 for(const [i,n] of ['Алға','Солға','Артқа','Оңға'].entries())$$('#pad button')[i].setAttribute('aria-label',L(n,['Вперёд','Влево','Назад','Вправо'][i]));
 for(let s of spots)pinMap.get(s.id).setAttribute('aria-label',v2(s));updateInfo()
}
function updateInfo(){
 const s=byId(targetID)||spots[0],d=Math.hypot(x-s.x,z-s.z);
 near=spots.find(o=>isClose(o,Math.hypot(x-o.x,z-o.z)))||null;
 txt('count',collected.size+'/6');label('bookBtn',L('Күнделік ','Дневник ')+collected.size+'/6');
 let isFinal=done()&&!completed&&!autoTo;
 txt('missionLabel',isFinal?L('Алты дәлел жиналды','Шесть свидетельств'):completed&&!autoTo?L('Еркін серуен','Прогулка'):autoTo?L('Жолдасың','В пути'):L('Зерттеу бағыты','Маршрут'));
 txt('mission',isFinal?L('Қорытынды жаз','Написать вывод'):completed&&!autoTo?L('Қаланы арала','Исследуй город'):v2(s));
 txt('distance',isFinal?L('Екі дәлелді таңда','Выбери два факта'):completed&&!autoTo?L('Картадан орын таңда','Выбери место на карте'):near===s?L('Нысанға жеттің','Ты на месте'):Math.round(d)+L(' м · ойын аралығы',' м · в игре'));
 const rose=el('rose'),ang=Math.atan2(x-s.x,z-s.z)-yaw;
 rose.innerHTML=icon(isFinal?'book':completed&&!autoTo?'map':near===s?'search':'compass');rose.classList.toggle('arrived',near===s);
 if(!done()&&near!==s)rose.firstElementChild.style.transform='rotate('+(-ang)+'rad)';
 el('prox').hidden=!near||!!autoTo;
 if(near){txt('proxName',v2(near));el('interact').innerHTML=icon('search')+L('Зерттеу','Осмотреть');label('interact',L('Зерттеу','Осмотреть'))}
 for(const [i,o] of spots.entries()){
  let b=pinMap.get(o.id);b.classList.toggle('selected',o===s);b.querySelector('i').textContent=collected.has(o.id)?'✓':i+1;
 }
}
function leaveFocus(){
 if(!reading)return;
 reading=null;found=false;el('examine').hidden=true;hud.hidden=false;el('tools').hidden=false;cam=null;aim=null;clearInput();updateInfo()
}
function inspect(s){
 if(!s||!started||s!==near||reading||D.open)return;
 cancelTravel();clearInput();reading=s;found=foundIds.has(s.id);hud.hidden=el('tools').hidden=true;
 el('examine').hidden=false;el('toast').hidden=true;txt('place',v2(s));mode='look';showObservation()
}
function showObservation(){
 const s=reading;
 txt('phase',found?proof(s):L('Белгіні ізде','Найди признак'));
 el('other').hidden=el('spotlight').hidden=found;
 el('other').classList.remove('missed');el('ask').hidden=!found;
 txt('questionTip',clues(s)[found?1:0]);txt('ask',collected.has(s.id)?L('Дәлелді оқу','Прочитать запись'):L('Сұраққа өту','К вопросу'))
}
el('leave').onclick=leaveFocus;
function discover(){if(!reading||found)return;found=true;foundIds.add(reading.id);audio.note(523,.25);save();showObservation()}
el('spotlight').onclick=discover;
el('other').onclick=()=>{
 if(found||!reading)return;
 txt('questionTip',details[reading.id][lang==='kk'?1:2]);el('other').classList.add('missed');audio.note(247,.22)
};
el('ask').onclick=quiz;
function quiz(){
 if(!reading||!found||D.open)return;
 const s=reading,q=t(s);mode='spot';
 function result(){
  modal(L('Күнделік · ','Дневник · ')+collected.size+' / 6',v2(s),'<div class="feedback good">'+q.why+'</div>'+record(s)+'<div class="actions"><button class="primary" id="continue">'+(done()&&!completed?L('Қорытынды жазу','Написать вывод'):L('Аралауды жалғастыру','Продолжить прогулку'))+'</button></div>');
  el('continue').onclick=done()&&!completed?()=>{leaveFocus();finishCard()}:closeModal
 }
 if(collected.has(s.id))return result();
 modal(proof(s),v2(s),'<p>'+clues(s)[1]+'</p><h3>'+q.question+'</h3><div class="list">'+q.options.map((a,i)=>'<button class="answer"><b>'+String.fromCharCode(65+i)+'</b>'+a+'</button>').join('')+'</div><p id="fb" role="status" class="feedback bad"></p><button class="flat" id="review">'+L('Қайта қарау','Посмотреть ещё раз')+'</button>');
 el('review').onclick=()=>{D.close();mode='look'};
 $$('.answer').forEach((b,i)=>b.onclick=()=>{
   if(i!==s.correct){
    b.classList.add('wrong');b.disabled=true;txt('fb',clues(s)[2]+' '+L('Қайта көр.','Попробуй ещё раз.'));chime(false);el('fb').scrollIntoView({block:'nearest'});return
   }
   if(collected.has(s.id))return;
   collected.add(s.id);targetID=spots.find(o=>!collected.has(o.id))?.id||s.id;chime();save();updateInfo();result()
 })
}
function record(s){
 return '<span class="label">'+proof(s)+'</span><p>'+t(s).fact+'</p><span class="label art">'+L('Көркем реконструкция','Художественная реконструкция')+'</span><small>'+t(s).limit+'</small><div><a class="sources" href="'+s.source+'" target="_blank" rel="noopener noreferrer">'+L('Дереккөз','Источник')+'</a>'+(s.id==='guest'?'<a class="sources" target="_blank" rel="noopener noreferrer" href="'+plan+'">'+L('Жоспар, 7-сурет','План, рис. 7')+'</a>':'')+'</div>'
}
function finishCard(){
 if(!done())return;
 mode='finish';
 const k=L('Күнделік · 6 / 6','Дневник · 6 / 6');
 if(completed){
  modal(k,L('Зерттеу аяқталды','Исследование завершено'),'<p>'+L('Сенің екі дәлелің','Твои два свидетельства')+'</p>'+selected.map(id=>'<div class="entry">'+clues(byId(id))[3]+'</div>').join('')+'<h3>'+L('Менің қорытындым','Мой вывод')+'</h3><p class="answertext">'+ENT(words)+'</p><div class="actions"><button id="free" class="primary">'+L('Еркін аралау','Гулять свободно')+'</button><button class="flat" id="edit">'+L('Өңдеу','Изменить')+'</button></div>');
  el('free').onclick=closeModal;el('edit').onclick=()=>{completed=false;save();updateInfo();finishCard()};return;
 }
 modal(k,L('Сарайшықта өмір қандай болды?','Как жили в Сарайшыке?'),'<p>'+L('Екі дәлел таңда. Олар сауда, қолөнер немесе күнделікті тіршілік туралы не айтады? Әр дәлелге сүйеніп, өз ойыңды жаз.','Выбери два свидетельства. Что они говорят о торговле, ремесле или быте? Объясни своими словами, как каждый факт помогает сделать вывод.')+'</p><div class="kstat" id="nproof"></div><div class="list">'+spots.map((s,i)=>'<button class="select" data-id="'+s.id+'"><b class="rnum">'+(i+1)+'</b>'+clues(s)[3]+'</button>').join('')+'</div><div id="samples"></div><h3><label for="words">'+L('Менің қорытындым','Мой вывод')+'</label></h3><textarea id="words" maxlength="1200" rows="4" placeholder="'+L('Бірінші дәлелден … байқадым. Екінші дәлел … екенін көрсетеді.','Первый факт говорит о … . Второй помогает понять … .')+'"></textarea><div class="feedback bad" role="status" id="check"></div><button class="primary" id="finish">'+L('Күнделікке сақтау','Записать в дневник')+'</button>');
 function refresh(){txt('check','');
  txt('nproof',L('Таңдалған дәлелдер · ','Выбрано · ')+selected.length+' / 2');
  $$('.select').forEach((b,i)=>{let on=selected.includes(b.dataset.id);b.disabled=selected.length===2&&!on;b.setAttribute('aria-pressed',String(on));b.firstChild.textContent=on?'✓':i+1});
  el('samples').innerHTML=selected.map(id=>'<div class="entry"><b>'+v2(byId(id))+'</b><p>'+t(byId(id)).fact+'</p></div>').join('');
 }
 refresh();$$('.select').forEach(b=>b.onclick=()=>{let id=b.dataset.id;selected=selected.includes(id)?selected.filter(q=>q!==id):selected.concat(id).slice(0,2);save();refresh()});
 el('words').value=words;el('words').oninput=e=>{words=e.target.value;txt('check','');save()};
 el('finish').onclick=()=>{
  if(selected.length!==2||words.trim().split(/\s+/).filter(q=>/\p{L}/u.test(q)).length<6){
   txt('check',selected.length!==2?L('Екі түрлі дәлел таңда.','Выбери два разных факта.'):L('Екі дәлелге сүйеніп, кемінде алты сөзбен түсіндір.','Объясни оба факта хотя бы шестью словами.'));el('check').scrollIntoView({block:'nearest'});return
  }
  completed=true;save();chime();updateInfo();finishCard()
 }
}
function openBook(tab='journal'){
 mode='book';bookTab=tab;const history=tab==='history';
 let h='<div class="tabs"><button id="tabjournal" class="'+(!history?'on':'')+'">'+L('Дәлелдер','Находки')+'</button><button id="tabhistory" class="'+(history?'on':'')+'">'+L('Қала шежіресі','История города')+'</button></div>';
 if(history)h+='<div class="limit">'+L('XIV ғасырдың соңындағы Сарайшықтың бір бөлігі көркем түрде қалпына келтірілді. Ғимараттардың арасы қысқартылды. Кейіпкерлер, кешкі жарық пен сақталмаған шатырлар ойдан құрастырылды.','Художественная реконструкция части Сарайшыка конца XIV века. Расстояния сокращены, облик людей и крыш условен.')+'</div><a class="full-link" target="_blank" rel="noopener" href="./sources.html'+(lang==='ru'?'?lang=ru':'')+'">'+L('Зерттеулер мен сызбалар','Исследования и планы')+'</a>'+archive.map(v=>'<div class="entry"><strong>'+ENT(t(v).title)+'</strong><p>'+ENT(t(v).body)+'</p><a class="sources" target="_blank" rel="noopener noreferrer" href="'+v.source+'">'+L('Дереккөз','Источник')+'</a></div>').join('');
 else h+='<div class="kstat"><b>'+collected.size+' / 6</b> · '+L('Әр аялдамада белгі тауып, сұраққа жауап бер.','Найди признак и ответь на вопрос в каждом месте.')+'</div>'+(done()?'<button id="endbook" class="primary">'+L('Менің қорытындым','Мой вывод')+'</button>':'')+spots.map((s,i)=>{const q=t(s),yes=collected.has(s.id);return '<div class="entry"><span class="rnum">'+(yes?'✓':i+1)+'</span><strong>'+ENT(q.name)+'</strong>'+(yes?record(s):'<p>'+ENT(foundIds.has(s.id)?clues(s)[1]:q.lead)+'</p>')+'</div>'}).join('');
 modal(L('Сарайшық · XIV ғасыр','Сарайшык · XIV век'),L('Зерттеу күнделігі','Дневник исследования'),h);
 el('tabjournal').onclick=()=>openBook('journal');el('tabhistory').onclick=()=>openBook('history');
 if(el('endbook'))el('endbook').onclick=finishCard;
}
function mapSVG(sel){let X=a=>9+(a+83)*3.015,Z=b=>8+(b+32)*2.03;return '<svg class="map-schematic" role="img" aria-label="'+L('Шартты бағдар сызбасы','Условная схема маршрута')+'" viewBox="0 0 380 150" preserveAspectRatio="xMidYMid meet"><path d="M5 0 H142V150H60V0" fill="#7bada2"/><g fill="#bc9d70" opacity=".65"><rect x="'+X(0)+'" y="'+Z(-26.5)+'" width="60" height="51"/><rect x="'+X(-19)+'" y="'+Z(1)+'" width="26" height="14"/><rect x="'+X(-35)+'" y="'+Z(-16)+'" width="27" height="25"/><rect x="'+X(-25)+'" y="'+Z(17)+'" width="18" height="12"/></g><path d="M'+X(-4)+' '+Z(-28)+'V'+Z(27)+'" stroke="#b57d53" stroke-width="6"/><path d="M59 '+Z(23)+'h83" stroke="#805e40" stroke-width="4"/>'+spots.map((s,i)=>'<g><circle cx="'+X(s.x)+'" cy="'+Z(s.z)+'" r="7.5" stroke="#ffffff" stroke-width="1.5" fill="'+(s.id===sel?'#af642d':collected.has(s.id)?'#729268':'#365e4c')+'"/><text text-anchor="middle" x="'+X(s.x)+'" y="'+(Z(s.z)+3.5)+'" fill="white" font-size="10" font-family="system-ui">'+(i+1)+'</text></g>').join('')+'<path d="M'+X(x)+' '+(Z(z)-6)+'l5 9 -5 -2 -5 2z" stroke="#fff" stroke-width="1.3" fill="#ce7956"/></svg>'}
function openMap(sel=targetID){mode='map';mapSel=sel;let h=mapSVG(sel)+'<small class="muted">'+L('Шартты бағыт. Нысандардың арасы қысқартылған.','Схема прогулки. Расстояния между объектами сокращены.')+'</small><div class="list">'+spots.map((s,i)=>'<div class="route"><b><span class="rnum">'+(collected.has(s.id)?'✓':i+1)+'</span>'+ENT(v2(s))+'</b><button class="navTo" data-go="'+s.id+'">'+L('Жаяу бару','Идти сюда')+'</button></div>').join('')+'</div>';modal(L('ЖАЙЫҚ · XIV ҒАСЫР','ЖАЙЫК · XIV ВЕК'),L('Бағдар картасы','Карта маршрута'),h);$$('[data-go]').forEach(b=>b.onclick=()=>beginRoute(b.dataset.go))}
function help(){
 mode='help';
 const status=v=>v?L('Қосулы','Вкл.'):L('Өшірулі','Выкл.');
 modal(L('Басқару','Управление'),L('Ойын баптаулары','Настройки игры'),
 '<div class="settings"><button class="flat" aria-pressed="'+low+'" id="lite">'+L('Жеңіл режим','Лёгкий режим')+'<b>'+status(low)+'</b></button><button class="flat" aria-pressed="'+tall+'" id="viewBtn">'+L('Жоғарыдан қарау','Вид сверху')+'<b>'+status(tall)+'</b></button></div>'+
 '<p>'+L('WASD, бағыт пернелері немесе экран батырмалары арқылы жүр. Айналаға қарау үшін көріністі тышқанмен не саусақпен сүйре.','Ходи с помощью WASD, стрелок или экранных кнопок. Для обзора перетаскивай сцену мышью или пальцем.')+'</p><p>'+L('Картадан (M) «Жаяу бару» таңда. Жолда тоқтау үшін кез келген бағытты бас. Жақындағанда E немесе «Зерттеу» батырмасын басып, екі белгінің ішінен керегін тап.','Выбери «Идти сюда» на карте (M). Любая клавиша движения остановит маршрут. Вблизи места нажми E или «Осмотреть», затем найди нужную из двух отметок.')+'</p><p>'+L('Күнделік (J) осы браузерде сақталады. Алты дәлел жинап, екеуін қорытындыда қолдан. Жеңіл режим көлеңке мен ұсақ бөлшектерді азайтады.','Дневник (J) хранится в этом браузере. Собери шесть фактов и используй два для вывода. Лёгкий режим упрощает детализацию и тени.')+'</p>'+
 (started?'<div class="actions"><button class="flat" id="resetAsk">'+L('Басынан бастау','Начать заново')+'</button></div>':''));
 el('lite').onclick=()=>{low=!low;save();help()};
 el('viewBtn').onclick=()=>{tall=!tall;cam=null;save();help()};
 if(started)el('resetAsk').onclick=()=>{
  modal(L('Растау','Подтверждение'),L('Күнделікті тазартайын ба?','Очистить дневник?'),'<p>'+L('Осы браузердегі алты аялдаманың жазбалары мен қорытындың өшеді.','Записи об остановках и вывод в этом браузере будут удалены.')+'</p><div class="actions"><button class="flat" id="stay">'+L('Жоқ','Нет')+'</button><button class="primary" id="again">'+L('Иә, басынан бастау','Да, начать заново')+'</button></div>');
  el('stay').onclick=closeModal;
  el('again').onclick=()=>{collected.clear();foundIds.clear();selected=[];words='';completed=false;x=10;z=22;face=yaw=0;pitch=.24;path=[];autoTo=null;targetID=spots[0].id;cam=aim=null;save();closeModal();updateInfo()}
 }
}
function start(){
 if(initError){el('error').hidden=false;txt('error',L('3D көрінісін ашу үшін браузерді жаңартып көр.','Обнови браузер, чтобы загрузить 3D.'));return}
 started=true;saved.entered=true;el('welcome').hidden=true;hud.hidden=false;cam=aim=null;
 if(sound){sound=audio.toggle(true);chime()}
 save();updateInfo();
 if(!collected.size)toast(L('Алты дәлел тап. Картаны ашып, бағыт таңда.','Найди шесть свидетельств. Выбери маршрут на карте.'))
}
el('start').onclick=el('skip').onclick=start;
el('readFirst').onclick=()=>openBook('history');el('lang').onclick=()=>{lang=lang==='kk'?'ru':'kk';translate();save()};
el('mapBtn').onclick=()=>openMap();el('bookBtn').onclick=()=>openBook();el('help').onclick=help;
el('sound').onclick=()=>{sound=audio.toggle(!sound);translate();save();if(sound)chime()};
el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast(L('Толық экран қолжетімсіз','Полный экран недоступен'))}};
el('interact').onclick=()=>inspect(near);
el('assignment').onclick=()=>{if(autoTo)cancelTravel();else if(done()&&!completed)finishCard();else openMap()};
const keys=new Set(),touches=new Set(),taps=new Set();
const km={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
window.addEventListener('keydown',e=>{if(D.open)return;if(!started){if(e.code==='Escape')start();return}
 if(reading){if(e.code==='Escape')leaveFocus();if(km[e.code]&&!found){(document.activeElement===el('spotlight')?el('other'):el('spotlight')).focus();return}if(e.code==='KeyE'&&!e.repeat)found?quiz():document.activeElement===el('other')?el('other').click():discover();return}
 if(km[e.code]){e.preventDefault();keys.add(km[e.code]);taps.add(km[e.code]);cancelTravel()}else if(e.code==='KeyE'&&!e.repeat)near?inspect(near):toast(L('Белгіге жақында.','Подойди ближе.'));else if(e.code==='KeyM'&&!e.repeat)openMap();else if(e.code==='KeyJ'&&!e.repeat)openBook('journal');else if(e.code==='KeyQ'){yaw-=.14}else if(e.code==='KeyR'){yaw+=.14}});
window.addEventListener('keyup',e=>{if(km[e.code]){keys.delete(km[e.code]);e.preventDefault()}});
function clearInput(){keys.clear();touches.clear();taps.clear();$$('#pad button').forEach(b=>b.classList.remove('active'));grab=null}
for(const b of $$('#pad button')){function off(){touches.delete(b.dataset.move);b.classList.remove('active')}b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.add(b.dataset.move);taps.add(b.dataset.move);b.classList.add('active');cancelTravel()};b.onpointerup=off;b.onpointercancel=off;b.onlostpointercapture=off}
let grab=null;C.onpointerdown=e=>{if(!started||D.open||reading)return;grab=[e.clientX,yaw,e.clientY,pitch,e.pointerId];manualLook=true;C.setPointerCapture(e.pointerId)};C.onpointermove=e=>{if(grab&&e.pointerId===grab[4]){yaw=grab[1]+(e.clientX-grab[0])*.008;pitch=clamp(grab[3]-(e.clientY-grab[2])*.007,-.8,2.5);}};C.onpointerup=C.onpointercancel=()=>{grab=null};
window.addEventListener('blur',()=>{clearInput();save()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();save()}});window.addEventListener('pagehide',save);
function cancelTravel(){if(path.length||autoTo){path=[];autoTo=null;updateInfo()}}
function destPath(a,b){const start=[Math.round(x),Math.round(z)],goal=[Math.round(a),Math.round(b)],key=(x,z)=>(z+40)*144+x+90,sk=key(...start),gk=key(...goal);let open=[[0,start[0],start[1],sk]],visited=new Set(),parent=new Map(),costs=new Map([[sk,0]]),directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]],N=0;
while(open.length&&N++<8200){let idx=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[idx][0])idx=i;let [,ax,az,k]=open.splice(idx,1)[0];if(visited.has(k))continue;if(k===gk){const out=[[a,b]];let now=k;while(now!==sk&&parent.has(now)){out.push([(now%144)-90,Math.floor(now/144)-40]);now=parent.get(now)}out.reverse();return out}visited.add(k);for(const [dx,dz] of directions){const nx=ax+dx,nz=az+dz,nk=key(nx,nz);if(visited.has(nk)||!isOpen(nx,nz,.39)||!isOpen(ax+dx*.5,az+dz*.5,.36))continue;if(dx&&dz&&(!isOpen(ax+dx,az,.34)||!isOpen(ax,az+dz,.34)))continue;const g=(costs.get(k)||0)+(dx&&dz?1.415:1);if(g>=(costs.get(nk)??1e9))continue;const hx=Math.abs(goal[0]-nx),hz=Math.abs(goal[1]-nz);costs.set(nk,g);parent.set(nk,k);open.push([g+Math.max(hx,hz)+.414*Math.min(hx,hz),nx,nz,nk]);}}return []}
function beginRoute(id){const s=byId(id);if(!s)return;closeModal();targetID=id;updateInfo();if(near===s){inspect(s);return}path=destPath(s.x,s.z);if(!path.length){toast(L('Жолға жақындап, қайта таңдап көр.','Подойди ближе к улице и выбери маршрут снова.'));return}manualLook=false;autoTo=id;toast(L('Бағыт басталды: ','Начало маршрута: ')+v2(s));save();updateInfo()}
function advance(dt){walking=false;if(!started||D.open||reading)return;let tx=0,tz=0;const held=k=>keys.has(k)||touches.has(k)||taps.has(k),side=(held('r')?1:0)-(held('l')?1:0),ahead=(held('u')?1:0)-(held('d')?1:0);
if(taps.size){if(!touches.size&&!keys.size)dt=Math.max(.07,dt);taps.clear()}if(side||ahead){const l=Math.hypot(side,ahead);tx=(side*Math.cos(yaw)-ahead*Math.sin(yaw))/l;tz=(-side*Math.sin(yaw)-ahead*Math.cos(yaw))/l;const steps=Math.max(1,Math.ceil(dt*30)),v=4.9*dt/steps;for(let j=0;j<steps;j++){if(isOpen(x+tx*v,z))x+=tx*v;if(isOpen(x,z+tz*v))z+=tz*v;}walking=true;face=Math.atan2(-tx,-tz)}
else if(path.length){let budget=7.5*dt;while(path.length&&budget>0){let [a,b]=path[0],dx=a-x,dz=b-z,d=Math.hypot(dx,dz);if(d<.025){path.shift();continue}let step=Math.min(budget,d),nx=x+dx/d*step,nz=z+dz/d*step;if(!isOpen(nx,nz,.22)){path=[];autoTo=null;toast(L('Осы жерден әрі өзің жүр.','Пройди оставшийся путь вручную.'));break}x=nx;z=nz;face=Math.atan2(-dx,-dz);budget-=step;walking=true;if(step>=d-.0001)path.shift()}if(walking&&!manualLook)yaw+=Math.atan2(Math.sin(face-yaw),Math.cos(face-yaw))*(1-Math.exp(-dt*4.4));
 if(!path.length&&autoTo){const end=byId(autoTo);autoTo=null;updateInfo();if(end&&near?.id===end.id){if(!manualLook){face=yaw=end.id==='bridge'?pi/2:0;pitch=.24}cam=null;save();toast(L('Келдің. Нысанды зертте.','Вы на месте. Осмотрите объект.'));chime(true)}}}
if(walking)walk+=dt*10.3;if(elapsed-lastStore>1.1){lastStore=elapsed;save()}}
const sky=el('sky'),red=matchMedia('(prefers-reduced-motion:reduce)').matches;
let firstTime=null;
function paintSky(){
 const project=(dx,dy,dz)=>view.project(cam[0]+dx*700,cam[1]+dy*700,cam[2]+dz*700);
 const hor=project(view.f[0],0,view.f[2]),sun=project(...SUN);
 sky.style.setProperty('--hor',clamp(hor?hor[1]/view.h*100:0,0,100)+'%');
 sky.style.setProperty('--sx',(sun?clamp(sun[0]/view.w*100,-80,170):-80)+'%');
 sky.style.setProperty('--sy',(sun?clamp(sun[1]/view.h*100,-60,130):-60)+'%');
}
const npcs=[[5,10,1.5],[2,16,-.6],[14,5,1.3],[-18,15,.4],[-35,18,1.9],[-8,-9,-.4],[6.25,1,1.8],[12,11,.3],[13.4,16,-.7],[3.6,8,1],[-10,14.6,2],[-31.5,17,-1],[-12,23,.6],[-25,26.5,1.5],[10.8,7.5,2.3],[-53,23,1.5],[-3.5,7,1],[-5.5,2,2.4],[-19,-2,.9],[-34.2,9,2.3]];
function showPeople(t){
 for(let j=0;j<npcs.length;j++){
  let [a,b,angle]=npcs[j],stride=0;
  if(j%3===1||j===15){
   let speed=.36*t+j;
   if(j===15){a+=Math.sin(speed)*5;angle=Math.cos(speed)>0?-pi/2:pi/2}
   else {b+=Math.sin(speed)*2;angle=Math.cos(speed)>0?pi:0}
   stride=Math.sin(t*6+j)*.57
  }
  if(Math.hypot(a-cam[0],b-cam[2])>(low?22:52)||started&&Math.hypot(x-a,z-b)<.57)continue;
  let g=terrain(a,b);view.draw(shadow,a,g+(g===.35?.07:0),b);
  walkFigure(view,folk[j%3],a,g,b,angle,stride,.009*Math.sin(t*2+j))
 }
}
function follow(portrait,dt){
 let gy=terrain(x,z),rx=Math.sin(yaw),rz=Math.cos(yaw),reach=tall?11:portrait?5.4:4.72;
 let inner=x>6&&x<14&&z<-.75&&z>-19||x>-19.7&&x<-10.52&&z>0&&z<7.69||x>-35.5&&x<-26&&z<-3.3&&z>-16.2||x>-25.5&&x<-19.3&&z>17&&z<23.26;
 if(inner)reach=3.14;
 let limit=reach;
 for(let d=.12;d<reach;d+=.13){
   let ax=x+rx*d,az=z+rz*d;
   if(world.coll.some(q=>ax>=q[0]-.10&&ax<q[2]+.10&&az>=q[1]-.10&&az<=q[3]+.10)){
      limit=Math.max(.46,d-.15);break
   }
 }
 const cross=(a,b)=>Math.min(z,z+rz*limit)<a&&Math.max(z,z+rz*limit)>b;
 let height=inner?2.19:2.34+pitch,head=inner?1.16:1.30;
 if(tall&&!inner)height=10.7;
 if((x>8&&x<12&&cross(-1.6,-3.17))||(x>-16.7&&x<-13&&cross(7.62,7.2))||(x>-32.5&&x<-29&&cross(-3.37,-3.94)))height=2.04;
 height=lerp(1.67,height,Math.min(1,limit/reach));
 if(inner)height+=clamp(pitch*.45,-.47,.36);
 let eye=[x+rx*limit,gy+height,z+rz*limit];
 if(x>8&&x<12&&eye[2]<-1.55&&eye[2]>-3.22)eye[1]=Math.max(3.82,eye[1]);
 const aimAt=[x-rx*.91,gy+head+(1-Math.min(1,limit/3))*.37,z-rz*.91];
 // Prevent the follow camera from showing the other side of a wall inside a room.
 const smooth=red||!cam||inner||limit<reach-.06?1:1-Math.exp(-12*dt);
 cam=cam?mix(cam,eye,smooth):eye;aim=aim?mix(aim,aimAt,smooth):aimAt;
 return tall?59:inner?66:portrait?61:56
}
function renderPins(portrait){
 const positions=[],padBottom=innerHeight<520?78:portrait?157:110;
 for(const s of spots.slice().sort((a,b)=>Number(b.id===targetID)-Number(a.id===targetID))){
  const p=pinMap.get(s.id),dist=Math.hypot(x-s.x,z-s.z),target=s.id===targetID;
  const proj=view.project(s.x,terrain(s.x,s.z)+(dist<5?1.6:2.6),s.z);
  let ok=!!proj&&dist<(target?65:21)&&s!==near&&(!collected.has(s.id)||!!autoTo&&target)&&!reading;
  if(ok){
   const px=proj[0]/view.w*innerWidth,py=proj[1]/view.h*innerHeight;
   ok=px>30&&px<innerWidth-30&&py>(portrait?209:innerHeight<520?116:148)&&py<innerHeight-padBottom&&positions.every(q=>Math.hypot(q[0]-px,q[1]-py)>60);
   if(ok){p.style.left=px+'px';p.style.top=py+'px';positions.push([px,py])}
  }
  p.hidden=!ok
 }
}
let focusT=0,lastRead=null;
function draw(now){
 frame=requestAnimationFrame(draw);
 if(!view||document.hidden)return;
 if(firstTime===null)firstTime=now;
 const dt=ts?Math.min(.2,(now-ts)/1000):0;ts=now;
 if(!D.open){elapsed+=dt;advance(dt)}
 if(now-lastRender<(D.open?500:view.gl?low?32:16:64))return;
 const renderDt=Math.min(.24,(now-lastRender)/1000);lastRender=now;
 if(toastEnd&&now>toastEnd){el('toast').hidden=true;toastEnd=0}
 const portrait=innerWidth<innerHeight,t=red?0:elapsed;
 let fov;
 if(!started){
  const q=red?1:clamp((now-firstTime)/7900,0,1),g=q*q*(3-2*q);
  el('skip').hidden=q>=1;
  cam=mix([-59.8,2.55,55.5],[-54,4.03,37.15],g);
  cam[0]+=.41*Math.sin(t*.19);cam[1]+=.12*Math.sin(t*.36);
  aim=mix([-50,1.4,29],[portrait?-46.55:-48.3,portrait?-.2:1.75,16.7],g);
  fov=portrait?64:52;
 }else if(reading){
   let m=evidence[reading.id];
   if(reading!==lastRead)focusT=0;
   focusT=red?1:clamp(focusT+renderDt*2.4,0,1);
   const a=focusT*focusT*(3-2*focusT);
   cam=m.eye.map((v,i)=>v+(v-m.at[i])*.12*(1-a));aim=mix(m.at,details[reading.id][0],.47);
   aim[1]-=.062*Math.hypot(...cam.map((v,i)=>v-aim[i]));
   fov=(portrait?71:53)+(1-a)*6;
 }else fov=follow(portrait,renderDt);
 lastRead=reading;view.low=low;view.begin(cam,aim,fov,t);paintSky();
 if(!red&&(!low||frame%3===0))wind.wind(t);
 view.draw(world);view.draw(wind);
 if(!low)view.draw(waves,0,0,.16*Math.sin(t*.88));
 if(!reading){
  showPeople(t);
  if(!low)for(let j=0;j<3;j++)view.draw(birds,-45+j*7+Math.sin(t*.12+j)*9,7.1+j*.94+Math.sin(t*.91+j)*.4,-5+Math.cos(t*.08)*7-6*j,.8+t*.13);
 }
 if(started&&!reading){
  let gy=terrain(x,z);if(gy===.35)gy=.409;
  view.draw(shadow,x,gy,z);
  if(Math.hypot(cam[0]-x,cam[2]-z)>.83)walkFigure(view,hero,x,gy,z,face,walking?Math.sin(walk):0,walking?0:.01*Math.sin(t*2.5));
  renderPins(portrait);
  if(!draw.ui||now-draw.ui>125){draw.ui=now;updateInfo()}
 }
 if(reading&&!found){
  for(const [id,point] of [['spotlight',evidence[reading.id].at],['other',details[reading.id][0]]]){
  const proj=view.project(...point);
  if(proj){el(id).style.left=clamp(proj[0]/view.w*innerWidth,36,innerWidth-36)+'px';el(id).style.top=clamp(proj[1]/view.h*innerHeight,76,innerHeight-112)+'px'}}
 }
 view.finish();audio.update(started?x:-52,walking&&!reading&&!D.open,elapsed)
}
window.addEventListener('resize',()=>{cam=aim=null});
translate();if(!view){el('error').hidden=false;txt('error',L('3D көрінісін жүктеу мүмкін болмады.','Ошибка загрузки 3D.'))}else requestAnimationFrame(draw);
