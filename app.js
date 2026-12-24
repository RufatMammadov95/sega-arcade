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
  {type:'button',text:'↑',id:'genesis-up',location:'left',left:74,top:18,bold:true,fontSize:36,input_value:4},
  {type:'button',text:'←',id:'genesis-left',location:'left',left:20,top:72,bold:true,fontSize:36,input_value:6},
  {type:'button',text:'→',id:'genesis-right',location:'left',left:128,top:72,bold:true,fontSize:36,input_value:7},
  {type:'button',text:'↓',id:'genesis-down',location:'left',left:74,top:126,bold:true,fontSize:36,input_value:5},
  {type:'button',text:'A',id:'genesis-a',location:'right',right:110,top:58,bold:true,fontSize:38,input_value:0},
  {type:'button',text:'B',id:'genesis-b',location:'right',right:58,top:30,bold:true,fontSize:38,input_value:8},
  {type:'button',text:'C',id:'genesis-c',location:'right',right:6,top:58,bold:true,fontSize:38,input_value:9},
  {type:'button',text:'START',id:'genesis-start',location:'center',left:-24,top:0,fontSize:12,block:true,input_value:3}
 ];
 $('#status').textContent='EMULATOR YÜKLƏNİR';const s=document.createElement('script');s.src='https://cdn.emulatorjs.org/stable/data/loader.js';s.onerror=()=>fail('EmulatorJS CDN-ə qoşulmadı. İnterneti yoxla və səhifəni yenilə.');document.body.appendChild(s);
}).catch(e=>fail(e.message+' ROM yolunu və oyun adını yoxla.'));
