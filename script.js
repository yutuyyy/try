/* =====================================================================
   UNTUK MALAM YANG KITA IMPIKAN
   Disneyland-at-Night Interactive Experience — Script
   ---------------------------------------------------------------------
   Everything below runs inside a single IIFE to keep the global scope
   clean. Rough map of what lives here, top to bottom:

     1.  Scroll progress bar
     2.  Magic cursor sparkle trail
     3.  Title letter-reveal (splits headings into animated <span>s)
     4.  Procedural castle / ice palace / kingdom tower window generator
     5.  Interactive rides (Ferris wheel drag-spin, pirate ship swing,
         drop tower lever, bumper cars, balloon pop)
     6.  Opening cinematic sequence + music-reactive ambience
     7.  Starfield canvas (opening screen)
     8.  Ambient particle system (snow / sparkle / petals / lanterns /
         fireflies / bubbles / fireworks) — a single canvas reused
         across every scene, switching "mode" as the user scrolls
     9.  Scroll-reveal + per-scene ambience switching (IntersectionObserver)
     10. Ending sequence (sequential fade-in closing lines)
     11. Music player controls
     12. Mouse parallax on the hero landmarks
   ===================================================================== */


(function(){
  "use strict";

  /* ============ SCROLL PROGRESS BAR ============ */
  (function scrollProgress(){
    const fill = document.getElementById('scroll-progress-fill');
    if(!fill) return;
    function update(){
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const pct = height > 0 ? (scrollTop/height)*100 : 0;
      fill.style.width = pct + '%';
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  })();

  /* ============ MAGIC CURSOR SPARKLE TRAIL ============ */
  (function magicCursor(){
    const colors = ['#8fd8ff','#ffd89b','#ff9ac4','#b98cff','#7dffcf'];
    let lastSpark = 0;
    function spawnSpark(x, y){
      const now = performance.now();
      if(now - lastSpark < 45) return;
      lastSpark = now;
      const el = document.createElement('div');
      el.className = 'magic-spark';
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.setProperty('--spark-color', colors[Math.floor(Math.random()*colors.length)]);
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 950);
    }
    let ticking = false, lastX = 0, lastY = 0;
    document.addEventListener('mousemove', (e)=>{
      lastX = e.clientX; lastY = e.clientY;
      if(!ticking){
        ticking = true;
        requestAnimationFrame(()=>{ spawnSpark(lastX, lastY); ticking = false; });
      }
    });
  })();

  /* ============ TITLE LETTER REVEAL ============ */
  (function letterizeTitles(){
    document.querySelectorAll('.scene-title').forEach(title=>{
      const text = title.textContent;
      title.setAttribute('aria-label', text);
      title.innerHTML = '';
      let delay = 0;
      [...text].forEach(ch=>{
        const span = document.createElement('span');
        span.className = 'letter';
        span.textContent = ch === ' ' ? ' ' : ch;
        span.style.transitionDelay = delay + 'ms';
        title.appendChild(span);
        delay += 18;
      });
    });
  })();

  /* ============ PROCEDURAL CASTLE WINDOWS ============ */
  (function buildCastleWindows(){
    const NS = 'http://www.w3.org/2000/svg';
    function addWindow(parent, x, y, w, h, warm){
      if(!parent) return;
      const el = document.createElementNS(NS,'rect');
      el.setAttribute('x',x); el.setAttribute('y',y);
      el.setAttribute('width',w); el.setAttribute('height',h);
      el.setAttribute('rx',1.6);
      el.setAttribute('fill', warm ? 'url(#windowGlow)' : 'url(#windowGlowBlue)');
      parent.appendChild(el);
    }
    const mainG = document.getElementById('tower-main');
    const flL = document.getElementById('tower-flank-l');
    const flR = document.getElementById('tower-flank-r');
    const secL = document.getElementById('tower-sec-l');
    const secR = document.getElementById('tower-sec-r');
    if(!mainG) return;

    let warm = true;
    for(let y=175; y<=395; y+=40){
      addWindow(mainG,186,y,10,18,warm); addWindow(mainG,224,y,10,18,!warm);
      warm = !warm;
    }
    warm = true;
    for(let y=205; y<=390; y+=45){
      addWindow(flL,109,y,9,15,warm); addWindow(flL,132,y,9,15,!warm);
      addWindow(flR,279,y,9,15,!warm); addWindow(flR,302,y,9,15,warm);
      warm = !warm;
    }
    warm = true;
    for(let y=250; y<=390; y+=45){
      addWindow(secL,55,y,9,14,warm);
      addWindow(secR,355,y,9,14,!warm);
      warm = !warm;
    }

    /* Ice Palace windows (always cool blue glow) */
    const iceMain = document.getElementById('ice-main');
    const iceFlL = document.getElementById('ice-flank-l');
    const iceFlR = document.getElementById('ice-flank-r');
    function addIceWindow(parent,x,y,w,h){
      if(!parent) return;
      const el = document.createElementNS(NS,'rect');
      el.setAttribute('x',x); el.setAttribute('y',y);
      el.setAttribute('width',w); el.setAttribute('height',h);
      el.setAttribute('rx',1.6);
      el.setAttribute('fill','url(#iceWindowGlow)');
      parent.appendChild(el);
    }
    if(iceMain){
      for(let y=175; y<=325; y+=42){
        addIceWindow(iceMain,182,y,10,17); addIceWindow(iceMain,228,y,10,17);
      }
      for(let y=205; y<=320; y+=42){
        addIceWindow(iceFlL,100,y,9,14); addIceWindow(iceFlL,119,y,9,14);
        addIceWindow(iceFlR,300,y,9,14); addIceWindow(iceFlR,319,y,9,14);
      }
    }

    /* Kingdom tower windows (warm glow) */
    const ktBody = document.getElementById('kt-body');
    function addKingdomWindow(parent,x,y,w,h){
      if(!parent) return;
      const el = document.createElementNS(NS,'rect');
      el.setAttribute('x',x); el.setAttribute('y',y);
      el.setAttribute('width',w); el.setAttribute('height',h);
      el.setAttribute('rx',1.4);
      el.setAttribute('fill','url(#kingdomWindowGlow)');
      parent.appendChild(el);
    }
    if(ktBody){
      for(let y=170; y<=270; y+=38){
        addKingdomWindow(ktBody,64,y,10,16); addKingdomWindow(ktBody,86,y,10,16);
      }
    }
  })();

  /* ============ INTERACTIVE RIDES ============ */
  (function interactiveRides(){

    /* ---- Ferris Wheel: drag to spin with momentum ---- */
    const ferrisSvg = document.getElementById('ferris-svg');
    const wheelSpin = document.getElementById('wheel-spin');
    if(ferrisSvg && wheelSpin){
      let angle = 0, velocity = 0.15, dragging = false, lastAngle = 0, lastX = 0, lastY = 0;
      function svgCenter(){
        const r = ferrisSvg.getBoundingClientRect();
        return { x: r.left + r.width/2, y: r.top + r.height*0.43, r };
      }
      function angleAt(clientX, clientY){
        const c = svgCenter();
        return Math.atan2(clientY - c.y, clientX - c.x);
      }
      function applyRotation(){
        wheelSpin.setAttribute('transform', `rotate(${angle} 180 180)`);
      }
      function pointerDown(e){
        dragging = true; velocity = 0;
        const p = (e.touches ? e.touches[0] : e);
        lastAngle = angleAt(p.clientX, p.clientY);
      }
      function pointerMove(e){
        if(!dragging) return;
        const p = (e.touches ? e.touches[0] : e);
        const a = angleAt(p.clientX, p.clientY);
        let delta = (a - lastAngle) * (180/Math.PI);
        angle += delta;
        velocity = delta;
        lastAngle = a;
        applyRotation();
      }
      function pointerUp(){ dragging = false; }
      ferrisSvg.style.cursor = 'grab';
      ferrisSvg.addEventListener('mousedown', pointerDown);
      ferrisSvg.addEventListener('touchstart', pointerDown, {passive:true});
      window.addEventListener('mousemove', pointerMove);
      window.addEventListener('touchmove', pointerMove, {passive:true});
      window.addEventListener('mouseup', pointerUp);
      window.addEventListener('touchend', pointerUp);
      const ferrisHint = document.querySelector('#ferriswheel .ride-hint');
      let hintResetTimer = null;
      function idleSpin(){
        if(!dragging){
          if(Math.abs(velocity) > 0.02){
            velocity *= 0.985; // friction/momentum decay
          } else {
            velocity += (0.06 - velocity) * 0.01; // settle into a gentle idle spin
          }
          angle += velocity;
          applyRotation();
        }
        if(ferrisHint && Math.abs(velocity) > 4){
          ferrisHint.textContent = 'Wuss, kencang sekali! 🎡✨';
          clearTimeout(hintResetTimer);
          hintResetTimer = setTimeout(()=>{ ferrisHint.textContent = '🖱️ Seret kincirnya untuk memutar'; }, 1800);
        }
        requestAnimationFrame(idleSpin);
      }
      requestAnimationFrame(idleSpin);
    }

    /* ---- Pirate Ship: push button to build swing amplitude ---- */
    const shipSwing = document.getElementById('ship-swing');
    const shipBtn = document.getElementById('ship-push-btn');
    if(shipSwing && shipBtn){
      let amp = 12, t = 0;
      function shipLoop(){
        t += 0.045;
        amp += (10 - amp) * 0.006; // decays toward a gentle baseline swing
        const angleDeg = Math.sin(t) * amp;
        shipSwing.setAttribute('transform', `rotate(${angleDeg.toFixed(2)} 150 42)`);
        requestAnimationFrame(shipLoop);
      }
      requestAnimationFrame(shipLoop);
      shipBtn.addEventListener('click', ()=>{
        amp = Math.min(amp + 10, 40);
        shipBtn.textContent = amp >= 38 ? 'WHOOSH! 🌊🌊' : 'DORONG AYUNANNYA! 🌊';
      });
    }

    /* ---- Drop Tower: pull the lever ---- */
    const dropCab = document.getElementById('drop-cab');
    const dropBtn = document.getElementById('drop-lever-btn');
    const dropScene = document.getElementById('droptower');
    if(dropCab && dropBtn){
      let dropping = false;
      dropBtn.addEventListener('click', ()=>{
        if(dropping) return;
        dropping = true;
        dropBtn.textContent = 'MENAIK... ⬆️';
        const startTime = performance.now();
        const riseMs = 1400, dropMs = 550, bounceMs = 900;
        function animateCab(now){
          const elapsed = now - startTime;
          let y = 0;
          if(elapsed < riseMs){
            const p = elapsed / riseMs;
            y = -260 * (p*p*(3-2*p)); // ease in-out rise
          } else if(elapsed < riseMs + dropMs){
            dropBtn.textContent = 'JATUUUH! 😱';
            const p = (elapsed - riseMs) / dropMs;
            y = -260 + 255 * (p*p*p); // fast fall
            if(dropScene) dropScene.classList.add('screen-shake');
          } else if(elapsed < riseMs + dropMs + bounceMs){
            const p = (elapsed - riseMs - dropMs) / bounceMs;
            const bounce = Math.sin(p*Math.PI*2.4) * (1-p) * 14;
            y = -5 + bounce;
            if(dropScene) dropScene.classList.remove('screen-shake');
          } else {
            y = 0;
            dropCab.setAttribute('transform', `translate(0,0)`);
            dropBtn.textContent = 'TARIK TUASNYA! ⚡';
            dropping = false;
            return;
          }
          dropCab.setAttribute('transform', `translate(0,${y.toFixed(1)})`);
          requestAnimationFrame(animateCab);
        }
        requestAnimationFrame(animateCab);
      });
    }

    /* ---- Bumper Cars: tap to jolt ---- */
    document.querySelectorAll('.bumper-car').forEach(car=>{
      car.addEventListener('click', ()=>{
        car.classList.remove('bump');
        void car.offsetWidth;
        car.classList.add('bump');
        spawnFloatEmoji(car, ['💥','😄','🎉'][Math.floor(Math.random()*3)]);
      });
    });

    /* ---- Balloon Market: tap to release, with a little burst + respawn ---- */
    function spawnFloatEmoji(target, emoji){
      const rect = target.getBoundingClientRect();
      const el = document.createElement('div');
      el.textContent = emoji;
      el.style.cssText = `position:fixed; left:${rect.left + rect.width/2}px; top:${rect.top}px;
        font-size:1.4rem; pointer-events:none; z-index:500; transform:translate(-50%,-50%);
        animation:floatAwayFade 1.4s ease forwards;`;
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 1450);
    }
    document.querySelectorAll('.pop-balloon').forEach(balloon=>{
      balloon.addEventListener('click', ()=>{
        if(balloon.classList.contains('popped')) return;
        balloon.classList.add('popped');
        spawnFloatEmoji(balloon, '✨');
        setTimeout(()=>{ balloon.classList.remove('popped'); }, 2600);
      });
    });

  })();

  /* ============ OPENING SEQUENCE ============ */
  const openingLines = [
    "Tonight&hellip; I have only one wish.",
    "To take your hand, just for a while.",
    "And walk somewhere the streetlights turn into stars.",
    "I want to bring you somewhere magical.",
    "A place I built with nothing but patience and love.",
    "Welcome."
  ];
  const openLineEl = document.getElementById('open-line-1');
  const beginBtn = document.getElementById('begin-btn');
  const openingEl = document.getElementById('opening');
  const audio = document.getElementById('bg-audio');
  let lineIndex = 0;

  function playLine(i){
    if(i >= openingLines.length) return;
    openLineEl.innerHTML = openingLines[i];
    openLineEl.classList.remove('show');
    void openLineEl.offsetWidth; // restart animation
    openLineEl.classList.add('show');
    if(i < openingLines.length - 1){
      setTimeout(()=>playLine(i+1), 3400);
    }
  }
  setTimeout(()=>playLine(0), 900);

  beginBtn.addEventListener('click', function(){
    audio.volume = 0.7;
    audio.play().catch(()=>{ /* browser blocked; user already interacted so retry silently ok */ });
    openingEl.classList.add('hide');
    document.body.style.overflow = 'auto';
    initMusicSync(); // start audio-reactive glow now that we have a user gesture
  });

  document.body.style.overflow = 'hidden';
  setTimeout(()=>{ /* safety: allow scroll if button never used within 20s of load, still requires interaction for audio */ }, 0);


  /* ============ MUSIC-REACTIVE AMBIENCE ============ */
  // Analyses the background music in real time and exposes the current
  // amplitude as a CSS custom property (--beat, 0..1) on <html>, so
  // CSS alone can make landmarks glow brighter in time with the music.
  // Wrapped in try/catch: some browsers/autoplay policies may block
  // AudioContext, and the experience should degrade gracefully without it.
  let musicSyncStarted = false;
  function initMusicSync(){
    if(musicSyncStarted) return;
    musicSyncStarted = true;
    try{
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if(!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const root = document.documentElement;
      function tick(){
        analyser.getByteFrequencyData(data);
        // Average the lower-mid frequency band, where most musical
        // "pulse" energy tends to sit, and normalize to 0..1.
        let sum = 0;
        for(let i=0;i<data.length;i++) sum += data[i];
        const level = Math.min(1, (sum/data.length)/160);
        root.style.setProperty('--beat', level.toFixed(3));
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }catch(err){
      // Audio analysis is a nice-to-have; silently continue without it.
    }
  }

  /* ============ OPENING STARFIELD ============ */
  const starCanvas = document.getElementById('opening-stars');
  const sctx = starCanvas.getContext('2d');
  function sizeStar(){ starCanvas.width = innerWidth; starCanvas.height = innerHeight; }
  sizeStar();
  const stars = Array.from({length:140}, ()=>({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight*0.8,
    r:Math.random()*1.4+0.3, tw:Math.random()*Math.PI*2, sp:Math.random()*0.02+0.005
  }));
  function drawStars(t){
    sctx.clearRect(0,0,starCanvas.width,starCanvas.height);
    stars.forEach(s=>{
      const alpha = 0.4 + Math.sin(t*s.sp + s.tw) * 0.4;
      sctx.beginPath();
      sctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      sctx.fillStyle = `rgba(255,255,255,${Math.max(0,alpha)})`;
      sctx.fill();
    });
    requestAnimationFrame(drawStars);
  }
  requestAnimationFrame(drawStars);
  window.addEventListener('resize', sizeStar);

  /* ============ AMBIENT FX CANVAS ============ */
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  let currentMode = 'sparkle';
  const modeOrder = ['sparkle','snow','petal','lantern','firefly','bubble','firework','snow-soft'];

  let particles = [];
  const MAX_PARTICLES = 190;

  function spawn(mode){
    const w = canvas.width, h = canvas.height;
    switch(mode){
      case 'snow':
      case 'snow-soft':
        return { type:'snow', x:Math.random()*w, y:-10, r:Math.random()*Math.random()*4.5+0.8, vy:Math.random()*0.6+0.3, vx:Math.random()*0.4-0.2, sway:Math.random()*Math.PI*2 };
      case 'petal':
        return { type:'petal', x:Math.random()*w, y:-10, r:Math.random()*4+3, vy:Math.random()*0.5+0.3, vx:Math.random()*0.6-0.3, rot:Math.random()*360, vr:Math.random()*2-1, hue: Math.random()>0.5 ? '255,182,201' : '255,224,180' };
      case 'lantern':
        return { type:'lantern', x:Math.random()*w, y:h+20, r:Math.random()*6+8, vy:-(Math.random()*0.35+0.15), vx:Math.random()*0.3-0.15, glow:Math.random()*0.5+0.5, sway:Math.random()*Math.PI*2 };
      case 'firefly':
        return { type:'firefly', x:Math.random()*w, y:h*0.4+Math.random()*h*0.6, r:Math.random()*1.6+1.2, tw:Math.random()*Math.PI*2, sp:Math.random()*0.04+0.02, ang:Math.random()*Math.PI*2, spd:Math.random()*0.4+0.2 };
      case 'bubble':
        return { type:'bubble', x:Math.random()*w, y:h+10, r:Math.random()*3+1.5, vy:Math.random()*0.5+0.3, vx:Math.random()*0.3-0.15, sway:Math.random()*Math.PI*2 };
      case 'firework':
        return null; // handled separately
      default:
        return { type:'sparkle', x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.6+0.5, tw:Math.random()*Math.PI*2, sp:Math.random()*0.03+0.01, vy:Math.random()*0.15+0.02 };
    }
  }

  function ensureParticles(){
    const target = currentMode === 'firework' ? 0 : (currentMode === 'snow' ? MAX_PARTICLES * 1.7 : MAX_PARTICLES);
    while(particles.length < target){
      const p = spawn(currentMode);
      if(p){ p.x = Math.random()*canvas.width; if(p.type!=='lantern') p.y = Math.random()*canvas.height; particles.push(p); }
      else break;
    }
    if(particles.length && particles[0].type){
      const wantType = currentMode==='snow'||currentMode==='snow-soft' ? 'snow'
        : currentMode==='petal' ? 'petal'
        : currentMode==='lantern' ? 'lantern'
        : currentMode==='firefly' ? 'firefly'
        : currentMode==='bubble' ? 'bubble'
        : 'sparkle';
      if(particles[0].type !== wantType){ particles = []; }
    }
  }

  let fireworkBursts = [];
  function burstFirework(){
    const cx = canvas.width * (0.25 + Math.random()*0.5);
    const cy = canvas.height * (0.2 + Math.random()*0.3);
    const hue = Math.floor(Math.random()*360);
    const count = 46;
    const parts = [];
    for(let i=0;i<count;i++){
      const angle = (Math.PI*2*i)/count + Math.random()*0.1;
      const speed = Math.random()*3+2;
      parts.push({ x:cx, y:cy, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, life:1, hue });
    }
    fireworkBursts.push(parts);
  }
  let fireworkTimer = null;

  function setMode(mode){
    if(currentMode === mode) return;
    currentMode = mode;
    particles = [];
    if(mode === 'firework'){
      if(!fireworkTimer){
        burstFirework();
        fireworkTimer = setInterval(burstFirework, 1400);
      }
    } else if(fireworkTimer){
      clearInterval(fireworkTimer); fireworkTimer = null; fireworkBursts = [];
    }
  }

  function drawSnow(p){
    p.sway += 0.01;
    p.x += Math.sin(p.sway)*0.4 + p.vx;
    p.y += p.vy;
    if(p.y > canvas.height+10){ p.y = -10; p.x = Math.random()*canvas.width; }
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  }
  function drawPetal(p){
    p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    if(p.y > canvas.height+10){ p.y=-10; p.x = Math.random()*canvas.width; }
    ctx.save();
    ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
    ctx.beginPath();
    ctx.ellipse(0,0,p.r,p.r*0.6,0,0,Math.PI*2);
    ctx.fillStyle = `rgba(${p.hue},0.75)`;
    ctx.fill();
    ctx.restore();
  }
  function drawLantern(p){
    p.sway += 0.008;
    p.x += Math.sin(p.sway)*0.3 + p.vx;
    p.y += p.vy;
    if(p.y < -20){ p.y = canvas.height+20; p.x = Math.random()*canvas.width; }
    const grad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);
    grad.addColorStop(0, `rgba(255,214,150,${0.9*p.glow})`);
    grad.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x,p.y,p.r*0.55,p.r*0.75,0,0,Math.PI*2);
    ctx.fillStyle = `rgba(255,230,190,${p.glow})`;
    ctx.fill();
  }
  function drawFirefly(p,t){
    p.ang += (Math.random()-0.5)*0.15;
    p.x += Math.cos(p.ang)*p.spd; p.y += Math.sin(p.ang)*p.spd;
    if(p.x<0) p.x=canvas.width; if(p.x>canvas.width) p.x=0;
    if(p.y<canvas.height*0.3) p.y=canvas.height*0.3; if(p.y>canvas.height) p.y=canvas.height;
    const alpha = 0.35 + Math.sin(t*p.sp + p.tw)*0.45;
    const grad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
    grad.addColorStop(0, `rgba(255,240,190,${Math.max(0,alpha)})`);
    grad.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r*5,0,Math.PI*2); ctx.fillStyle = grad; ctx.fill();
  }
  function drawBubble(p){
    p.sway += 0.02;
    p.x += Math.sin(p.sway)*0.3 + p.vx; p.y -= p.vy;
    if(p.y < -10){ p.y = canvas.height+10; p.x = Math.random()*canvas.width; }
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.strokeStyle = 'rgba(200,255,240,0.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(200,255,240,0.08)'; ctx.fill();
  }
  function drawSparkle(p,t){
    p.y -= p.vy;
    if(p.y < -5){ p.y = canvas.height+5; p.x = Math.random()*canvas.width; }
    const alpha = 0.3 + Math.sin(t*p.sp + p.tw)*0.35;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = `rgba(200,225,255,${Math.max(0,alpha)})`;
    ctx.fill();
  }

  function animateFireworks(){
    fireworkBursts.forEach(parts=>{
      parts.forEach(pt=>{
        pt.vy += 0.035; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.014;
        if(pt.life>0){
          ctx.beginPath();
          ctx.arc(pt.x,pt.y,2,0,Math.PI*2);
          ctx.fillStyle = `hsla(${pt.hue},90%,70%,${pt.life})`;
          ctx.fill();
        }
      });
    });
    fireworkBursts = fireworkBursts.filter(parts=>parts.some(pt=>pt.life>0));
  }

  function loop(t){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ensureParticles();
    particles.forEach(p=>{
      if(p.type==='snow') drawSnow(p);
      else if(p.type==='petal') drawPetal(p);
      else if(p.type==='lantern') drawLantern(p);
      else if(p.type==='firefly') drawFirefly(p,t*0.001);
      else if(p.type==='bubble') drawBubble(p);
      else drawSparkle(p,t*0.001);
    });
    if(currentMode==='firework') animateFireworks();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ============ SCROLL REVEAL + FX MODE SWITCH ============ */
  const scenes = document.querySelectorAll('.scene');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        const fx = entry.target.getAttribute('data-fx');
        if(fx) setMode(fx);
        if(entry.target.id === 'ending') runEnding();
      }
    });
  }, { threshold:0.35 });
  scenes.forEach(s=>io.observe(s));

  /* ============ ENDING SEQUENCE ============ */
  let endingPlayed = false;
  function runEnding(){
    if(endingPlayed) return;
    endingPlayed = true;
    const lines = document.querySelectorAll('.ending-line');
    let i = 0;
    function showNext(){
      lines.forEach(l=>l.classList.remove('show'));
      if(i < lines.length){
        lines[i].classList.add('show');
        i++;
        setTimeout(showNext, 2600);
      }
    }
    showNext();
  }

  /* ============ MUSIC PLAYER CONTROLS ============ */
  const mpToggle = document.getElementById('mp-toggle');
  const mpProgress = document.getElementById('mp-progress');
  const mpVolume = document.getElementById('mp-volume');
  const mpCurrent = document.getElementById('mp-current');
  const mpDuration = document.getElementById('mp-duration');
  const mpLoop = document.getElementById('mp-loop');
  const mpCollapse = document.getElementById('mp-collapse');
  const mpPlayer = document.getElementById('music-player');

  function fmt(s){
    if(!isFinite(s)) return '0:00';
    const m = Math.floor(s/60); const sec = Math.floor(s%60);
    return `${m}:${sec<10?'0':''}${sec}`;
  }
  mpToggle.addEventListener('click', ()=>{
    if(audio.paused){ audio.play().catch(()=>{}); mpToggle.textContent = '❚❚'; }
    else { audio.pause(); mpToggle.textContent = '►'; }
  });
  audio.addEventListener('play', ()=> mpToggle.textContent = '❚❚');
  audio.addEventListener('pause', ()=> mpToggle.textContent = '►');
  audio.addEventListener('loadedmetadata', ()=> mpDuration.textContent = fmt(audio.duration));
  audio.addEventListener('timeupdate', ()=>{
    if(audio.duration){
      mpProgress.value = (audio.currentTime/audio.duration)*100;
      mpCurrent.textContent = fmt(audio.currentTime);
    }
  });
  mpProgress.addEventListener('input', ()=>{
    if(audio.duration) audio.currentTime = (mpProgress.value/100)*audio.duration;
  });
  mpVolume.addEventListener('input', ()=>{ audio.volume = mpVolume.value/100; });
  audio.volume = mpVolume.value/100;
  mpLoop.addEventListener('click', ()=>{
    audio.loop = !audio.loop;
    mpLoop.classList.toggle('active', audio.loop);
  });
  mpCollapse.addEventListener('click', ()=>{
    mpPlayer.classList.toggle('collapsed');
    mpCollapse.textContent = mpPlayer.classList.contains('collapsed') ? '▸' : '▾';
  });

  /* ============ SUBTLE PARALLAX ON MOUSE ============ */
  document.addEventListener('mousemove', (e)=>{
    const x = (e.clientX/innerWidth - 0.5) * 10;
    const y = (e.clientY/innerHeight - 0.5) * 10;
    document.querySelectorAll('.castle-silhouette, .ice-palace').forEach(el=>{
      el.style.transform = `translate(calc(-50% + ${x}px), ${y*0.4}px)`;
    });
  });

})();
