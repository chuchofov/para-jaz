(() => {
  const $ = (id) => document.getElementById(id);
  const intro = $("intro"), movie = $("movie"), ending = $("ending");
  const song = $("song"), progress = $("progress"), clock = $("clock");
  const startButton = $("startButton"), againButton = $("againButton");
  const line = $("line"), kicker = $("kicker"), subline = $("subline");
  const sceneNumber = $("sceneNumber"), sceneHint = $("sceneHint");
  const soundState = $("soundState");
  const scenes = [
    {title:"Tus ojos reflejan tu brillo", kicker:"desde que apareciste...", sub:"Hay miradas que hacen que todo se sienta un poquito más bonito.", hint:"a veces, una mirada lo ilumina todo"},
    {title:"Tu sonrisa enamora", kicker:"y entonces sonríes...", sub:"Como si de pronto el mundo encontrara sus colores favoritos.", hint:"tu sonrisa tiene algo especial"},
    {title:"Me encanta tu cabello rosado", kicker:"un plan sencillo, pero perfecto", sub:"Helado, antojitos y risas. De esos momentos que dan ganas de repetir.", hint:"helado, cositas ricas y tú"},
    {title:"Valoro cada poquito", kicker:"hay cosas que se dicen en silencio", sub:"Sé que a veces cuesta expresarlo. No tienes que hacerlo perfecto; valoro cada poquito que nace de ti.", hint:"sin presión, a tu manera"},
    {title:"Qué bonito coincidir contigo", kicker:"bajo el mismo cielo", sub:"Caminamos entre estrellas, sin saber qué pasará después. Y está bien: me gusta este momento contigo.", hint:"sin saber el final, disfrutando el camino"}
  ];
  let startedAt = 0, raf = 0, lyricIndex = 0, active = false;
  const duration = 60;
  const lyrics = Array.isArray(window.LETRAS) ? [...window.LETRAS].sort((a,b)=>a.tiempo-b.tiempo) : [];

  function showScene(index) {
    const s = scenes[index];
    sceneNumber.textContent = String(index + 1).padStart(2,"0") + " / 05";
    kicker.textContent = s.kicker; line.textContent = s.title;
    subline.textContent = s.sub; sceneHint.textContent = s.hint;
    const art = $("art");
    art.style.opacity = ".25"; art.style.transform = "translateY(8px) scale(.97)";
    requestAnimationFrame(() => setTimeout(() => { art.style.opacity="1"; art.style.transform="translateY(0) scale(1)"; }, 100));
  }
  function formatTime(seconds) {
    const n = Math.max(0, Math.floor(seconds));
    return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  }
  function petals(amount=5) {
    const layer=$("petals");
    for(let i=0;i<amount;i++){
      const p=document.createElement("span"); p.className="petal";
      p.textContent=Math.random()>.35?"✿":"♡";
      p.style.setProperty("--x",Math.random()*100+"vw");
      p.style.setProperty("--size",(10+Math.random()*12)+"px");
      p.style.setProperty("--dur",(7+Math.random()*6)+"s");
      p.style.setProperty("--drift",(-45+Math.random()*90)+"px");
      layer.appendChild(p); setTimeout(()=>p.remove(),14000);
    }
  }
  function showLyrics(seconds) {
    while(lyricIndex<lyrics.length && Number(lyrics[lyricIndex].tiempo)<=seconds){
      const item=lyrics[lyricIndex++];
      // Lyrics stay in the reserved line area, separate from the scene title.
      let el=$("lyricLine");
      if(!el){el=document.createElement("p");el.id="lyricLine";el.className="lyric-line";$("scene").appendChild(el);}
      el.textContent=item.texto || "";
      el.dataset.effect=item.efecto || "fade";
      el.classList.remove("lyric-in"); void el.offsetWidth; el.classList.add("lyric-in");
    }
  }
  function finish() {
    active=false; cancelAnimationFrame(raf);
    movie.classList.add("hidden"); ending.classList.remove("hidden");
    song.pause(); song.currentTime=Math.min(song.duration||60,60); song.volume=1;
    petals(22);
  }
  function tick(now) {
    if(!active)return;
    const elapsed=Math.min(60,(now-startedAt)/1000);
    const sceneIndex=Math.min(4,Math.floor(elapsed/12));
    if(Number(sceneNumber.textContent.slice(0,2))!==sceneIndex+1) showScene(sceneIndex);
    progress.style.width=(elapsed/60*100)+"%";
    clock.textContent=formatTime(elapsed)+" / 01:00";
    showLyrics(elapsed);
    // Fade the music smoothly during the final three seconds.
    if(song && !song.paused) song.volume=elapsed>=57?Math.max(0,1-(elapsed-57)/3):1;
    if(elapsed>=60){finish();return;}
    raf=requestAnimationFrame(tick);
  }
  async function start() {
    cancelAnimationFrame(raf); active=true; lyricIndex=0;
    intro.classList.add("hidden"); ending.classList.add("hidden"); movie.classList.remove("hidden");
    const old=$("lyricLine"); if(old)old.remove();
    showScene(0); progress.style.width="0%"; clock.textContent="00:00 / 01:00";
    song.pause(); song.currentTime=0; song.volume=1;
    try { await song.play(); soundState.textContent="sonando"; }
    catch(e){ soundState.textContent="toca para activar el audio"; }
    startedAt=performance.now(); petals(9); raf=requestAnimationFrame(tick);
  }
  startButton.addEventListener("click",start);
  againButton.addEventListener("click",start);

  // ?sync: tap anywhere to record lyric timestamps; export a ready-to-paste lyrics.js.
  if(new URLSearchParams(location.search).has("sync")){
    document.body.classList.add("sync-mode");
    const panel=document.createElement("div"); panel.className="sync-panel";
    panel.innerHTML='<b>Modo sincronización</b><span id="syncTime">00:00.000</span><button type="button" id="syncStart">Iniciar reloj</button><button type="button" id="syncExport">Descargar lyrics.js</button><small>Toca la pantalla en cada entrada de letra. Los tiempos quedan guardados aquí.</small>';
    document.body.appendChild(panel);
    let syncStart=0, syncRunning=false, marks=[];
    const syncTime=$("syncTime");
    $("syncStart").addEventListener("click",()=>{syncStart=performance.now();syncRunning=true;marks=[];syncTime.textContent="00:00.000";});
    document.addEventListener("pointerdown",(event)=>{
      if(panel.contains(event.target))return;
      if(!syncRunning)return;
      const t=(performance.now()-syncStart)/1000;
      marks.push({tiempo:Number(t.toFixed(3)),texto:"ESCRIBE TU LETRA",efecto:"fade"});
      syncTime.textContent=formatTime(t)+"."+String(Math.floor((t%1)*1000)).padStart(3,"0");
      if(navigator.vibrate)navigator.vibrate(12);
    });
    setInterval(()=>{if(syncRunning){const t=(performance.now()-syncStart)/1000;syncTime.textContent=formatTime(t)+"."+String(Math.floor((t%1)*1000)).padStart(3,"0");}},50);
    $("syncExport").addEventListener("click",()=>{
      const content='// Reemplaza ESCRIBE TU LETRA por tus líneas.\nwindow.LETRAS = '+JSON.stringify(marks,null,2)+';\n';
      const blob=new Blob([content],{type:"text/javascript"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="lyrics.js";a.click();URL.revokeObjectURL(url);
    });
  }
})();