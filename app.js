const requestedSlug=new URLSearchParams(location.search).get('game');
const $=s=>document.querySelector(s), root=new URL('.',location.href);
function fail(m){$('#error').hidden=false;$('#error').textContent=m;$('#status').textContent='FAYL TAPILMADI'}
fetch(new URL('games.json',root)).then(r=>{if(!r.ok)throw Error('games.json tapılmadı');return r.json()}).then(async games=>{
 const slug=requestedSlug||Object.keys(games)[0];
 const g=games[slug];if(!g)throw Error(`Oyun açarı tapılmadı: ${slug}. Linki parametrsiz aç və ya ?game=Insector%20X%20(U) yaz.`);
 $('#game-title').textContent=g.title;$('#game-description').textContent=g.description||'Sega Mega Drive / Genesis oyunu';document.title=g.title+' — SEGA Browser Arcade';
 const romUrl=new URL(g.rom,root);
 const romCheck=await fetch(romUrl,{method:'HEAD'});
 if(!romCheck.ok)throw Error(`ROM faylı tapılmadı (${romCheck.status}): ${romUrl.pathname}`);
 window.EJS_player='#game';window.EJS_core='segaMD';window.EJS_gameUrl=romUrl.href;window.EJS_gameName=g.title;window.EJS_gameID=g.id;window.EJS_language='en-US';window.EJS_pathtodata='https://cdn.emulatorjs.org/stable/data/';window.EJS_color='#ff334f';window.EJS_backgroundColor='#03050a';window.EJS_startOnLoaded=true;
 window.EJS_VirtualGamepadSettings=[
  {type:'button',text:'A',id:'genesis-a',location:'right',right:110,top:58,bold:true,fontSize:38,input_value:0},
  {type:'button',text:'B',id:'genesis-b',location:'right',right:58,top:30,bold:true,fontSize:38,input_value:8},
  {type:'button',text:'C',id:'genesis-c',location:'right',right:6,top:58,bold:true,fontSize:38,input_value:9},
  {type:'button',text:'START',id:'genesis-start',location:'center',left:-24,top:0,fontSize:12,block:true,input_value:3}
 ];
 window.EJS_defaultControls={0:{4:{value:'up arrow'},5:{value:'down arrow'},6:{value:'left arrow'},7:{value:'right arrow'}},1:{},2:{},3:{}};
 const stickZone=document.createElement('div');stickZone.className='dynamic-stick-zone';stickZone.setAttribute('aria-label','İstiqamət joystick-i');
 const stickBase=document.createElement('div');stickBase.className='dynamic-stick-base';
 const stickKnob=document.createElement('div');stickKnob.className='dynamic-stick-knob';stickBase.append(stickKnob);stickZone.append(stickBase);
 const gameRoot=$('#game');
 const keepStickMounted=new MutationObserver(()=>{if(!stickZone.isConnected)gameRoot.append(stickZone);});
 keepStickMounted.observe(gameRoot,{childList:true});
 gameRoot.append(stickZone);
 let activePointer=null, origin=null, pressed=new Set();
 const keyMap={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
 function sendKey(type,name){const key=keyMap[name];document.dispatchEvent(new KeyboardEvent(type,{key,code:key,bubbles:true,cancelable:true}));}
 function setKeys(next){for(const name of pressed)if(!next.has(name))sendKey('keyup',name);for(const name of next)if(!pressed.has(name))sendKey('keydown',name);pressed=next;}
 function stopStick(){if(activePointer===null)return;setKeys(new Set());activePointer=null;origin=null;stickBase.classList.remove('visible');}
 stickZone.addEventListener('pointerdown',e=>{if(activePointer!==null)return;activePointer=e.pointerId;const r=stickZone.getBoundingClientRect();origin={x:e.clientX-r.left,y:e.clientY-r.top};stickBase.style.left=`${origin.x}px`;stickBase.style.top=`${origin.y}px`;stickBase.classList.add('visible');stickKnob.style.transform='translate(0,0)';stickZone.setPointerCapture(e.pointerId);e.preventDefault();});
 stickZone.addEventListener('pointermove',e=>{if(e.pointerId!==activePointer||!origin)return;const r=stickZone.getBoundingClientRect(),dx=e.clientX-r.left-origin.x,dy=e.clientY-r.top-origin.y,limit=55,len=Math.hypot(dx,dy),scale=len>limit?limit/len:1;stickKnob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;const next=new Set(),dead=15;if(dx>dead)next.add('right');if(dx< -dead)next.add('left');if(dy>dead)next.add('down');if(dy< -dead)next.add('up');setKeys(next);e.preventDefault();});
 stickZone.addEventListener('pointerup',stopStick);stickZone.addEventListener('pointercancel',stopStick);stickZone.addEventListener('lostpointercapture',stopStick);
 $('#status').textContent='EMULATOR YÜKLƏNİR';const s=document.createElement('script');s.src='https://cdn.emulatorjs.org/stable/data/loader.js';s.onerror=()=>fail('EmulatorJS CDN-ə qoşulmadı. İnterneti yoxla və səhifəni yenilə.');document.body.appendChild(s);
}).catch(e=>fail(e.message+' ROM yolunu və oyun adını yoxla.'));
