(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width:680px)');
  const video = document.querySelector('.hero-video');
  const film = document.querySelector('.film-world');
  const first = document.querySelector('.type-first');
  const second = document.querySelector('.type-second');
  let frameCallback;
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  // Every frame has one reproducible type state. The drop descends (0–2s),
  // the ribbon opens (2–4s), then the composition settles (4–6s).
  function frame(t) {
    if (reduced.matches) return;
    const fall = smooth(t / 2), open = smooth((t-2)/2), settle = smooth((t-4)/2);
    const y = (fall*20 - settle*8) * (phone.matches ? .5 : 1);
    const x = open*12 * (phone.matches ? .5 : 1);
    first.style.transform = `translate3d(0,${y}px,0)`;
    second.style.transform = `translate3d(${x}px,${y}px,0)`;
    video.dataset.typeTime = t.toFixed(3);
  }
  function watchFrame(_, info) { frame(info.mediaTime); frameCallback = video.requestVideoFrameCallback(watchFrame); }
  function setupFilm() {
    if (frameCallback) video.cancelVideoFrameCallback?.(frameCallback);
    first.style.transform = second.style.transform = '';
    if (reduced.matches) { video.pause(); video.removeAttribute('src'); video.load(); film.classList.remove('is-playing'); return; }
    video.src = phone.matches ? video.dataset.phone : video.dataset.wide;
    video.muted = true; video.loop = true;
    video.play().catch(() => {});
    if (video.requestVideoFrameCallback) frameCallback = video.requestVideoFrameCallback(watchFrame);
  }
  video.addEventListener('playing', () => { film.classList.add('is-playing');document.querySelector('.hero').classList.add('k-media-ready'); });
  video.addEventListener('error', () => { film.classList.remove('is-playing'); first.style.transform = second.style.transform = ''; });
  video.addEventListener('seeked', () => frame(video.currentTime));
  if (!video.requestVideoFrameCallback) video.addEventListener('timeupdate', () => frame(video.currentTime));
  function playFilm() {
    if (!reduced.matches && !document.hidden) video.play().catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else playFilm();
  });
  document.addEventListener('pointerdown', playFilm, {once:true});
  reduced.addEventListener('change', setupFilm); phone.addEventListener('change', setupFilm); setupFilm();

  const toggle = document.querySelector('.menu-toggle'), navigation = document.querySelector('#navigation');
  const header=document.querySelector('.site-header');
  const headerState=()=>header.classList.toggle('header-scrolled',scrollY>80);
  addEventListener('scroll',headerState,{passive:true});headerState();
  function closeMenu(returnFocus=false) { navigation.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Открыть меню'); if(returnFocus) toggle.focus(); }
  toggle.addEventListener('click', () => { const open=toggle.getAttribute('aria-expanded')!=='true'; navigation.classList.toggle('is-open',open); toggle.setAttribute('aria-expanded',String(open)); toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню'); });
  navigation.addEventListener('click',e=>{if(e.target.closest('a')) closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') closeMenu(true)});
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.site-header'))closeMenu()});

  const works=[...document.querySelectorAll('.work')], gallery=document.querySelector('.gallery');
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    works.forEach(w=>{w.hidden=button.dataset.filter!=='all' && w.dataset.category!==button.dataset.filter});
    gallery.classList.toggle('filtered',button.dataset.filter!=='all');
  }));
  const dialog=document.querySelector('.lightbox'); let current=0, opener;
  function showWork(index) { current=(index+works.length)%works.length; const image=works[current].querySelector('img'); dialog.querySelector('img').src=image.src; dialog.querySelector('img').alt=image.alt; dialog.querySelector('h2').textContent=works[current].querySelector('.work-title').firstChild.textContent; }
  works.forEach((w,i)=>w.addEventListener('click',()=>{opener=w;showWork(i);dialog.showModal()}));
  document.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
  dialog.addEventListener('close',()=>opener?.focus());
  dialog.querySelectorAll('[data-gallery-step]').forEach(b=>b.addEventListener('click',()=>showWork(current+Number(b.dataset.galleryStep))));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showWork(current+1);if(e.key==='ArrowLeft')showWork(current-1)});

  const compare=document.querySelector('.comparison'), range=document.querySelector('.compare-range');let dragging=false;
  const setComparison=value=>{ range.value=value;compare.style.setProperty('--split',`${value}%`);compare.querySelector('.label-after').style.opacity=value<18?'0':'1';compare.querySelector('.label-before').style.opacity=value>82?'0':'1'; };
  const move=e=>{const b=compare.getBoundingClientRect();setComparison(Math.round(Math.max(0,Math.min(100,(e.clientX-b.left)/b.width*100))))};
  range.addEventListener('input',()=>setComparison(range.value));compare.addEventListener('pointerdown',e=>{dragging=true;compare.setPointerCapture(e.pointerId);move(e)});compare.addEventListener('pointermove',e=>{if(dragging)move(e)});compare.addEventListener('pointerup',()=>dragging=false);compare.addEventListener('pointercancel',()=>dragging=false);

  const designs=[['solid','Однотонный'],['french','Френч'],['micro','Микрофренч'],['reverse','Обратный френч'],['ombre','Омбре'],['marble','Мрамор'],['dots','Горошек'],['chrome','Золотая волна'],['flowers','Цветочный']];
  const colors=[['Розовый шёлк','#db87ae'],['Жемчуг','#d5b8cf'],['Молочный','#f0e6e0'],['Розовая пыль','#be7c9e'],['Вишня','#8d233f'],['Пудра','#c69590'],['Лаванда','#9b84c3'],['Графит','#414049'],['Персик','#de9b81'],['Шалфей','#819986'],['Какао','#82645f'],['Холодный нюд','#ad95ab']];
  let phase='design', design='solid', color=0, finish='Глянец', hand, angle=-Math.PI/2, pause=false, visible=false, prev=0, orbitId;
  const stage=document.querySelector('.hand-universe'), orbit=document.querySelector('.nail-orbit'); let rx=0,ry=0,compact=false;
  let artId=0;
  function nailArt(id) {
    const uid="nail-fade-"+(artId++);
    const paths={french:'<path d="M0 0H100V39Q50 8 0 39Z" fill="#fff8ef"/>',micro:'<path d="M0 0H100V23Q50 4 0 23Z" fill="#fff8ef"/>',reverse:'<path d="M0 148Q50 184 100 148V180H0Z" fill="#fff4e7"/>',ombre:'<rect width="100" height="180" fill="url(#'+uid+')"/>',marble:'<path d="M-10 15C45 42 4 65 65 86S50 125 115 154M10-10C65 28 30 55 110 72M-5 113C45 136 15 151 64 190" stroke="#fff9" stroke-width="2" fill="none"/>',dots:[[25,34],[70,30],[47,64],[20,100],[76,96],[48,127],[24,151],[80,150]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#382432"/>`).join(''),chrome:'<path d="M-10 145C100 135-8 52 110 26" fill="none" stroke="#e2bd76" stroke-width="7"/>',flowers:[[30,40],[68,88],[31,137]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse cy="-7" rx="3.5" ry="6" transform="rotate(${a})" fill="#fff8ee"/>`).join('')}<circle r="3.5" fill="#dfb65d"/></g>`).join('')};
    return `<svg viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${uid}" x2="0" y2="1"><stop stop-color="#fff6f0"/><stop offset="1" stop-color="#fff6f0" stop-opacity="0"/></linearGradient></defs>${paths[id]||''}</svg>`;
  }
  function updateResult(){ document.querySelector('.fitting-result strong').textContent=designs.find(x=>x[0]===design)[1];document.querySelector('.fitting-result>span').textContent=colors[color][0];document.querySelector('.central-hand').setAttribute('aria-label',`3D-рука: ${designs.find(x=>x[0]===design)[1]}, ${colors[color][0]}, ${finish}`);hand?.update(colors[color][1],design,finish); }
  function renderOrbit(focus=false){
    stage.classList.toggle('phase-color',phase==='color');orbit.setAttribute('aria-label',phase==='design'?'Выберите дизайн ногтей':'Выберите цвет ногтей');
    document.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phase===phase)));
    const items=phase==='design'?designs:colors;orbit.innerHTML='';
    items.forEach((item,i)=>{const button=document.createElement('button');button.className='orbit-option';button.setAttribute('aria-pressed',String(phase==='design'?design===item[0]:color===i));button.style.setProperty('--lacquer',phase==='design'?colors[color][1]:item[1]);button.innerHTML=`<span class="orbital-nail">${nailArt(phase==='design'?item[0]:design)}</span><span>${item[phase==='design'?1:0]}</span>`;button.addEventListener('pointerenter',()=>pause=true);button.addEventListener('pointerleave',()=>pause=false);button.addEventListener('focus',()=>pause=true);button.addEventListener('blur',()=>pause=false);button.addEventListener('click',e=>{if(phase==='design'){design=item[0];phase='color';angle=-Math.PI/2;renderOrbit(e.detail===0)}else{color=i;renderOrbit(e.detail===0)}updateResult()});orbit.append(button)});
    positionOrbit();if(focus)orbit.querySelectorAll('button')[phase==='color'?color:designs.findIndex(x=>x[0]===design)]?.focus();
  }
  function positionOrbit(){const items=[...orbit.children];items.forEach((b,i)=>{const theta=angle+i/items.length*Math.PI*2, depth=(Math.sin(theta)+1)/2,scale=(compact?.72:.8)+depth*.2;b.style.transform=`translate(-50%,-50%) translate3d(${Math.cos(theta)*rx}px,${Math.sin(theta)*ry}px,0) scale(${scale})`;b.style.zIndex=String(Math.round(depth*20)+2);b.style.opacity=String(.75+depth*.25)})}
  new ResizeObserver(()=>{const box=stage.getBoundingClientRect();compact=box.width<650;rx=box.width*.39;ry=box.height*.355;positionOrbit()}).observe(stage);
  function orbitFrame(time){if(!visible||document.hidden||reduced.matches){orbitId=undefined;prev=0;return}const dt=prev?Math.min((time-prev)/1000,.05):0;prev=time;if(!pause)angle+=dt*.075;positionOrbit();orbitId=requestAnimationFrame(orbitFrame)}
  function resumeOrbit(){if(!orbitId&&visible&&!document.hidden&&!reduced.matches)orbitId=requestAnimationFrame(orbitFrame)}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;resumeOrbit()},{rootMargin:'100px'}).observe(stage);document.addEventListener('visibilitychange',resumeOrbit);reduced.addEventListener('change',()=>{positionOrbit();resumeOrbit()});
  document.querySelectorAll('[data-phase]').forEach(b=>b.addEventListener('click',()=>{phase=b.dataset.phase;renderOrbit()}));
  document.querySelectorAll('[data-finish]').forEach(b=>b.addEventListener('click',()=>{finish=b.dataset.finish;document.querySelectorAll('[data-finish]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateResult()}));
  stage.querySelector('.central-hand').addEventListener('pointerdown',()=>pause=true);window.addEventListener('pointerup',()=>{pause=false});
  renderOrbit();
  const handLoader=new IntersectionObserver(async([e])=>{if(!e.isIntersecting)return;handLoader.disconnect();try{const {mountHand}=await import('./hand.js');hand=await mountHand(document.querySelector('.hand-canvas'),reduced);updateResult();document.querySelector('.central-hand').classList.add('hand-ready')}catch(error){console.warn('3D preview unavailable; photograph fallback active.',error)}},{rootMargin:'600px'});handLoader.observe(stage);
})();
