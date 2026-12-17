/* fx v2 — cinematic scroll journey for every ARMS page (GSAP ScrollTrigger + Lenis, self-hosted) */
(function(){
var d=document,root=d.documentElement,W=window;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var desk=matchMedia('(min-width:901px)').matches;
var $$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var base=(d.querySelector('script[src*="assets/fx.js"]').getAttribute('src')||'').split('assets/fx.js')[0];


/* splash: the ARMS logo opens the first visit of each session */
if(root.classList.contains('splash')){
 var sp0=d.createElement('div');sp0.className='fxsplash';sp0.setAttribute('aria-hidden','true');
 sp0.innerHTML='<div class="spin"><img src="'+base+'assets/logo-mark.png" alt=""><p>Media Solutions</p><i><b></b></i></div>';
 d.body.appendChild(sp0);try{sessionStorage.armsS=1}catch(e){}
 setTimeout(function(){sp0.classList.add('out');root.classList.remove('splash')},1900);
 setTimeout(function(){sp0.remove()},2900);
}

/* phone menu: hero-style picture capsules beside each link, and a moving strip of films */
(function(){var nav=d.getElementById('nav');if(!nav||matchMedia('(min-width:1001px)').matches)return;
 var pics={'work':'nile-aerial','industries':'mks','services':'pud-lagoon','about':'yatfkron','contact':'share'};
 [].slice.call(nav.children).forEach(function(el,i){var a=el.matches('a')?el:el.querySelector('.navddb');if(!a||a.classList.contains('btn'))return;
  var k=a.textContent.trim().toLowerCase();if(!pics[k])return;var t=d.createElement('i');t.className='mthumb';t.setAttribute('aria-hidden','true');
  t.style.backgroundImage='url('+base+'assets/cv/'+pics[k]+'-800.webp)';a.insertBefore(t,a.firstChild);el.style.setProperty('--i',i)});
 var cv=['nile-night','cib-2','amazon','barcode','efin','jeep','khatahmar','htv','drp9-cover','elwagh'];
 var st=d.createElement('div');st.className='mstrip';st.setAttribute('aria-hidden','true');
 var row='';cv.concat(cv).forEach(function(c){row+='<i style="background-image:url('+base+'assets/cv/'+c+'-800.webp)"></i>'});
 st.innerHTML='<div>'+row+'</div>';var cta=nav.querySelector('.btn');nav.insertBefore(st,cta);
})();

/* footer logo: back to the top of the homepage (smooth when already on it) */
$$('a.flogo').forEach(function(a){a.addEventListener('click',function(e){var u=new URL(a.href,location.href);
 if(u.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')){e.preventDefault();e.stopImmediatePropagation();
  if(W.__lenis&&W.__lenis.scrollTo)W.__lenis.scrollTo(0,{duration:1.6});else W.scrollTo({top:0,behavior:'smooth'});history.replaceState(null,'',location.pathname)}},true)});

/* load every photo in the background right after the page opens, so they are ready before the visitor scrolls to them */
(function(){function warm(){var imgs=$$('img[loading="lazy"]'),i=0;
 (function next(){var batch=imgs.slice(i,i+6);i+=6;if(!batch.length)return;var left=batch.length;
  batch.forEach(function(im){im.loading='eager';if(im.complete){if(--left===0)next()}else{var f=function(){if(--left===0)next()};im.addEventListener('load',f,{once:true});im.addEventListener('error',f,{once:true})}})})();
 $$('[style*="background-image"]').forEach(function(el){var m=/url\((['"]?)([^'")]+)\1\)/.exec(el.getAttribute('style'));if(m){var p=new Image();p.decoding='async';p.src=m[2]}})}
 if(d.readyState==='complete')setTimeout(warm,300);else W.addEventListener('load',function(){setTimeout(warm,300)})})();
/* curtain: every page opens with a wipe, internal links close with one */
var cur=d.createElement('div');cur.className='fxcurtain';cur.setAttribute('aria-hidden','true');cur.innerHTML='<img src="'+base+'assets/logo-mark.png" alt="">';
if(!still){if(d.visibilityState!=='hidden'&&!root.classList.contains('splash'))d.body.appendChild(cur);requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.add('fxready')})});
 setTimeout(function(){root.classList.add('fxready');setTimeout(function(){if(!root.classList.contains('fxleave'))cur.style.display='none'},1200)},60);
 d.addEventListener('click',function(e){if(e.target.closest('a[href]'))cur.style.display=''},true);
 W.addEventListener('pageshow',function(e){if(e.persisted){root.classList.remove('fxleave');root.classList.add('fxready')}});
 d.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('data-v')||a.hasAttribute('download'))return;
  var u=new URL(a.href,location.href);if(u.origin!==location.origin||(u.pathname===location.pathname&&u.hash))return;
  e.preventDefault();root.classList.add('fxleave');setTimeout(function(){location.href=u.href},560)})}

/* Industries menu: click or tap to open, Escape or outside click to close */
$$('.navdd').forEach(function(dd){var b=dd.querySelector('.navddb');
 b.addEventListener('click',function(e){e.stopPropagation();var o=!dd.classList.contains('open');dd.classList.toggle('open',o);b.setAttribute('aria-expanded',o)});
 d.addEventListener('click',function(e){if(!dd.contains(e.target)){dd.classList.remove('open');b.setAttribute('aria-expanded','false')}});
 dd.addEventListener('keydown',function(e){if(e.key==='Escape'){dd.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}})});

/* questions open and close */
var fq=$$('.faq>div');if(fq.length){root.classList.add('fxq');fq.forEach(function(it,i){var dt=it.querySelector('dt'),dd=it.querySelector('dd');if(!dt||!dd)return;
 if(!dd.querySelector(':scope>span')){var sp=d.createElement('span');while(dd.firstChild)sp.appendChild(dd.firstChild);dd.appendChild(sp)}
 dt.setAttribute('role','button');dt.setAttribute('tabindex','0');dt.setAttribute('aria-expanded',i===0?'true':'false');if(i===0)it.classList.add('open');
 var tg=function(){var o=!it.classList.contains('open');it.classList.toggle('open',o);dt.setAttribute('aria-expanded',o);setTimeout(function(){W.ScrollTrigger&&ScrollTrigger.refresh()},450)};
 dt.addEventListener('click',tg);dt.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg()}})})}

/* phone films play only while they are on screen */
var pv2=$$('.dphone video');if(pv2.length&&'IntersectionObserver' in W){var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){if(!v.getAttribute('src'))v.src=v.dataset.src;var p=v.play();p&&p.catch&&p.catch(function(){})}else v.pause()})},{threshold:.25});pv2.forEach(function(v){v.muted=true;vio.observe(v)})}

if(still||!W.gsap||!W.ScrollTrigger)return;
root.classList.add('fx');if(fine)root.classList.add('fxt');
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
$$('.rv').forEach(function(x){x.classList.remove('rv')});

/* smooth scroll */
var lenis=null;
if(W.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true});W.__lenis=lenis;lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
 d.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var h=a.getAttribute('href');if(h.length<2)return;var t=d.querySelector(h);if(t){e.preventDefault();lenis.scrollTo(t,{offset:-70,duration:1.4})}});
 var lb=d.getElementById('lb');if(lb)new MutationObserver(function(){lb.open?lenis.stop():lenis.start()}).observe(lb,{attributes:true,attributeFilter:['open']})}

/* liquid red surfaces: the brand gradient behind key sections */
function liquid(el,v){if(!el||el.querySelector(':scope>.lqbg'))return;el.classList.add('lq');if(v)el.classList.add('lq'+v);
 var b=d.createElement('div');b.className='lqbg';b.setAttribute('aria-hidden','true');var g=d.createElement('div');g.className='lqgr';g.setAttribute('aria-hidden','true');el.insertBefore(g,el.firstChild);el.insertBefore(b,el.firstChild);return b}
W.__liquid=liquid;

/* hero film: plays as soon as the page opens, and starts again from the beginning every time you come back to it */
var hv=d.getElementById('hvid');
if(hv){if(!hv.getAttribute('src')&&hv.dataset.src){hv.src=hv.dataset.src}hv.preload='auto';hv.muted=true;hv.setAttribute('playsinline','');
 var mainSrc=hv.getAttribute('src');var restart=function(){if(hv.dataset.hold)return;if(hv.getAttribute('src')!==mainSrc){hv.src=mainSrc;$$('button.hth').forEach(function(x){x.classList.remove('on')});var nw=d.querySelector('.hxnow');if(nw)nw.classList.remove('on')}try{hv.currentTime=0}catch(e){}var p=hv.play();if(p&&p.then)p.then(function(){hv.classList.add('on')}).catch(function(){})};
 restart();hv.addEventListener('loadeddata',function(){if(hv.paused&&!hv.dataset.hold)restart()},{once:true});
 W.__heroRestart=restart;
 var hx=d.querySelector('.hin.hx');
 if(hx&&d.querySelector('button.hth')){var hxNow=d.createElement('p');hxNow.className='hxnow';hxNow.setAttribute('aria-live','polite');hxNow.innerHTML='<i aria-hidden="true"></i><span></span><button type="button">Back to the showreel</button>';hx.appendChild(hxNow);
  hxNow.querySelector('button').addEventListener('click',function(){delete hv.dataset.hold;restart()});
  $$('button.hth').forEach(function(bt){bt.addEventListener('click',function(){var f=bt.dataset.film;if(!f)return;delete hv.dataset.hold;
   hv.src=f;try{hv.currentTime=0}catch(e){}var pr=hv.play();if(pr&&pr.catch)pr.catch(function(){});
   $$('button.hth').forEach(function(x){x.classList.toggle('on',x===bt)});hxNow.querySelector('span').textContent='Now playing: '+bt.dataset.name;hxNow.classList.add('on');
   var pb=d.getElementById('hpause');if(pb){pb.textContent='Pause';pb.setAttribute('aria-pressed','false')}})})}
}

/* progress line */
var bar=d.createElement('div');bar.className='fxbar';d.body.appendChild(bar);
gsap.to(bar,{scaleX:1,ease:'none',scrollTrigger:{trigger:d.body,start:'top top',end:'bottom bottom',scrub:.3}});

/* split text into masked words */
function split(el){if(!el||el.dataset.fxs)return [];el.dataset.fxs=1;var out=[];
 (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
  if(c.nodeType===3){var parts=c.textContent.split(/(\s+)/);var frag=d.createDocumentFragment();
   parts.forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){frag.appendChild(d.createTextNode(p));return}
    var w=d.createElement('span');w.className='fxw';var i=d.createElement('span');i.textContent=p;w.appendChild(i);frag.appendChild(w);out.push(i)});
   n.replaceChild(frag,c)}else if(c.nodeType===1&&c.tagName!=='BR'&&c.tagName.toLowerCase()!=='svg'&&!c.classList.contains('fxw'))walk(c)})})(el);return out}
function rise(el,trig,delay){var w=split(el);if(w.length)gsap.from(w,{yPercent:115,rotate:3,duration:1.1,ease:'expo.out',stagger:.035,delay:delay||0,scrollTrigger:trig?{trigger:trig,start:'top 88%',once:true}:null})}

/* ===== homepage hero: the film shrinks into a wall of films ===== */
var hero=d.querySelector('.hero');
if(hero){var stage=d.createElement('div');stage.className='fxstage';
 ['.hposter','.hvid','.hshade'].forEach(function(s){var x=hero.querySelector(s);if(x)stage.appendChild(x)});hero.insertBefore(stage,hero.firstChild);
 var hin=hero.querySelector('.hin');
 gsap.from(split(hero.querySelector('h1')),{yPercent:115,duration:1.2,ease:'expo.out',stagger:.045,delay:.55});
 gsap.from(hero.querySelectorAll('.hxtop,.hxtag,.sub,.cta,.pill,.hxscroll'),{y:30,opacity:0,duration:1,ease:'power3.out',stagger:.08,delay:1});
 gsap.from(hero.querySelectorAll('.hth'),{width:0,marginLeft:0,marginRight:0,opacity:0,duration:1.3,ease:'expo.inOut',stagger:.15,delay:.9});
 /* statement after the hero lights up word by word */
 var say=d.createElement('section');say.className='fxsay';
 say.innerHTML='<div class="wrap"><span class="eyebrow">Who we are</span><p>A production house run by a film director. <span class="rg">The idea we pitch is the one that ends up on screen,</span> from the first frame to the final cut.</p></div>';
 hero.parentNode.insertBefore(say,hero.nextSibling);
 var sp=say.querySelector('p');(function wrapL(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=d.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p))f.appendChild(d.createTextNode(p));else{var s=d.createElement('span');s.className='fxl';s.textContent=p;f.appendChild(s)}});n.replaceChild(f,c)}else if(c.nodeType===1)wrapL(c)})})(sp);
 var covers=['nile-aerial','cib-2','pud-lagoon','efin','mks','amazon','barcode','share'];
 var pos=desk?[[2,4,24,30],[30,2,40,17],[74,4,24,30],[2,37,24,26],[74,37,24,26],[2,67,24,30],[30,81,40,17],[74,67,24,30]]
  :[[4,11,44,18],[52,11,44,18],[4,71,28,17],[36,71,28,17],[68,71,28,17]];
 var wall=d.createElement('div');wall.className='fxwall';wall.setAttribute('aria-hidden','true');
 pos.forEach(function(p,i){var t=d.createElement('i');t.style.cssText='left:'+p[0]+'%;top:'+p[1]+'%;width:'+p[2]+'%;height:'+p[3]+'%';t.innerHTML='<img src="'+base+'assets/cv/'+covers[i]+'-800.webp" alt="" decoding="async">';wall.appendChild(t)});
 hero.insertBefore(wall,stage.nextSibling);
 if(!desk){var pz=d.getElementById('hpause'),hf=hero.querySelector('.hxfoot');if(pz&&hf)hf.appendChild(pz)}
 var now=d.createElement('div');now.className='fxnow';now.setAttribute('aria-hidden','true');now.innerHTML='<p class="nwh"><span class="hl">Now showing</span><span class="hl"><b>800+</b> films</span><span class="hl l3">and counting.</span></p>';hero.appendChild(now);
 if(desk){
  var tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'+=140%',scrub:.8,pin:true,anticipatePin:1}});
  ScrollTrigger.create({trigger:hero,start:'top top',end:'+=140%',onEnterBack:function(){W.__heroRestart&&W.__heroRestart()},onLeave:function(){hv&&hv.pause()}});
  tl.to(hin,{yPercent:-30,opacity:0,ease:'power2.in',duration:.35},0)
    .fromTo(stage,{clipPath:'inset(0% 0% 0% 0% round 0px)'},{clipPath:'inset(22% 28% 22% 28% round 22px)',ease:'power2.inOut',duration:.6},.15)
    .to(stage.querySelectorAll('.hposter,.hvid'),{scale:1.25,ease:'none',duration:.6},.15);
  [].slice.call(wall.children).forEach(function(t,i){var p=pos[i],cx=p[0]+p[2]/2-50,cy=p[1]+p[3]/2-50;
   tl.fromTo(t,{opacity:0,x:cx*9,y:cy*9,scale:.85},{opacity:1,x:0,y:0,scale:1,ease:'power3.out',duration:.45},.3+i*.025)});
  tl.fromTo(now,{opacity:0,y:20},{opacity:1,y:0,duration:.2},.72).to({},{duration:.15});
 }else{
  var mtl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'+=130%',scrub:.6,pin:true,anticipatePin:1}});
  mtl.to(hin,{yPercent:-22,opacity:0,ease:'power2.in',duration:.35},0)
     .fromTo(stage,{clipPath:'inset(0% 0% 0% 0% round 0px)'},{clipPath:'inset(31% 4% 31% 4% round 16px)',ease:'power2.inOut',duration:.6},.15)
     .to(stage.querySelectorAll('.hposter,.hvid'),{scale:1.2,ease:'none',duration:.6},.15);
  [].slice.call(wall.children).forEach(function(t,i){var p=pos[i],cy=p[1]+p[3]/2-50;
   mtl.fromTo(t,{opacity:0,y:cy*7,scale:.9},{opacity:1,y:0,scale:1,ease:'power3.out',duration:.4},.35+i*.04)});
  mtl.fromTo(now,{opacity:0,y:20},{opacity:1,y:0,duration:.2},.62).to({},{duration:.2});
  ScrollTrigger.create({trigger:hero,start:'top bottom',end:'bottom top',onEnterBack:function(){W.__heroRestart&&W.__heroRestart()},onLeave:function(){hv&&hv.pause()}});
 }
}


/* sister companies rise in */
$$('.eco').forEach(function(c,i){gsap.from(c,{y:60,opacity:0,duration:1,ease:'power3.out',delay:i*.12,scrollTrigger:{trigger:'.ecogrid',start:'top 85%',once:true}})});
liquid(d.querySelector('.fxsay'),3);liquid(d.querySelector('.xstory'),2);
/* statement: held in the middle of the screen while its words light up one by one */
var sayEl=d.querySelector('.fxsay');
if(sayEl){var lw=sayEl.querySelectorAll('.fxl');
 gsap.set(lw,{opacity:.12,filter:'blur(6px)',y:18});
 var stl=gsap.timeline({scrollTrigger:{trigger:sayEl,start:'center center',end:desk?'+=130%':'+=120%',pin:true,scrub:.6,anticipatePin:1}});
 stl.to(lw,{opacity:1,filter:'blur(0px)',y:0,ease:'power2.out',stagger:.12,duration:.5}).to({},{duration:.6});
 gsap.from(sayEl.querySelector('.eyebrow'),{opacity:0,y:20,duration:.8,scrollTrigger:{trigger:sayEl,start:'top 80%',once:true}})}

/* ===== project page hero ===== */
var ph=d.querySelector('.phead');
if(ph){var bg=ph.querySelector('.pbg'),pin=ph.querySelector('.pin');
 if(bg)gsap.fromTo(bg,{scale:1.25},{scale:1,yPercent:14,ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:'bottom top',scrub:true}});
 if(pin){gsap.from(split(pin.querySelector('h1')),{yPercent:115,duration:1.2,ease:'expo.out',stagger:.06,delay:.5});
  gsap.to(pin,{yPercent:-25,opacity:0,ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:'bottom top',scrub:true}})}}
/* text page heads */
$$('.pagehead h1').forEach(function(h){gsap.from(split(h),{yPercent:115,duration:1.2,ease:'expo.out',stagger:.05,delay:.5})});
$$('.pagehead .eyebrow,.pagehead .crumb,.pagehead .lead').forEach(function(x,i){gsap.from(x,{y:24,opacity:0,duration:1,ease:'power3.out',delay:.7+i*.08})});

/* ===== section headings: words rise as they arrive ===== */
$$('main h2,.xserif').forEach(function(h){if(h.closest('.hero,.phead,.pagehead,.fxsay,.fxreel,.xfounder,dialog,ol,ul,dl'))return;rise(h,h)});
/* small text blocks */
$$('main .eyebrow:not(.fxsay .eyebrow),main .lead,main .prose>*,.xfdesc,.xfside dl,.xmore,.ptext>*,.phd>*,.faq dt,.faq dd,.xrows li,.xcred li,.cta-band .cta>*,.aisteps li,.tl li,.drow,.pillar,.xchips').forEach(function(el){
 if(el.closest('.hero,.phead,.pagehead,.fxsay,.xstory'))return;
 gsap.from(el,{y:36,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}})});

/* ===== featured films: frame opens and the picture settles ===== */
$$('.xfeat').forEach(function(f){var img=f.querySelector('.xfmedia img');
 gsap.fromTo(f,{clipPath:'inset(10% 6% 10% 6% round 30px)'},{clipPath:'inset(0% 0% 0% 0% round 14px)',ease:'none',scrollTrigger:{trigger:f,start:'top 95%',end:'top 35%',scrub:.6}});
 if(img)gsap.fromTo(img,{scale:1.3},{scale:1,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}})});

/* ===== project grid: cards grow and light up toward the middle; the right column drifts faster ===== */
$$('.xgrid .xcard').forEach(function(c){var img=c.querySelector('img');var wide=c.classList.contains('wide');
 gsap.fromTo(c,{scale:.86,filter:'brightness(.45)'},{scale:1,filter:'brightness(1)',ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'center 55%',scrub:.5}});
 if(img)gsap.fromTo(img,{yPercent:-7,scale:1.2},{yPercent:7,scale:1.2,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});
 if(desk&&!wide&&c.offsetLeft>c.parentNode.offsetWidth/3)gsap.fromTo(c,{y:90},{y:-30,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}})});

/* ===== horizontal reel after the projects ===== */
var work=d.querySelector('.xwork');
if(work){var reel=d.createElement('section');reel.className='fxreel';reel.setAttribute('aria-label','Film stills');
 var items=[['nile-night','Nile View','nile-view'],['pud-lagoon','PUD','pud'],['jeep','Jeep Market','jeep-market'],['yatfkron','Yatfkron','yatfkron'],['cib-2','CIB','cib'],['elwagh','El Wagh El Akhar','el-wagh-el-akhar'],['amazon','Amazon','amazon'],['khatahmar','Khat Ahmar','khat-ahmar'],['drp9-cover','DRP9','drp9'],['htv','Honest TV','htv'],['barcode','Barcode 615','barecode']];
 reel.innerHTML='<div class="wrap"><p class="eyebrow">Every frame</p><h2>One team, <em>start to finish.</em></h2></div><div class="fxtrack">'+items.map(function(x){return '<a href="'+base+'work/'+x[2]+'/"><img src="'+base+'assets/cv/'+x[0]+'.webp" alt="Still from '+x[1]+'" loading="lazy"><span>'+x[1]+'</span></a>'}).join('')+'<a class="fxend" href="'+base+'work/"><span>See all our work &#8599;</span></a></div>';
 work.parentNode.insertBefore(reel,work.nextSibling);
 rise(reel.querySelector('h2'),reel);
 if(true){var track=reel.querySelector('.fxtrack');var dist=function(){return Math.max(0,track.scrollWidth-innerWidth)};
  gsap.to(track,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:reel,start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.8,invalidateOnRefresh:true,anticipatePin:1}});
  $$('img',track).forEach(function(im){gsap.fromTo(im,{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:reel,start:'top top',end:function(){return '+='+dist()},scrub:true,invalidateOnRefresh:true}})})}}

/* ===== founder ===== */
var fo=d.querySelector('.xfounder');
if(fo){var pimg=fo.querySelector('.xfport img'),fimg=fo.querySelector('.xffilm img');
 if(pimg)gsap.fromTo(pimg,{scale:1.25,yPercent:-6},{scale:1.05,yPercent:6,ease:'none',scrollTrigger:{trigger:fo,start:'top bottom',end:'bottom top',scrub:true}});
 if(fimg)gsap.fromTo(fimg,{scale:1.35},{scale:1,ease:'none',scrollTrigger:{trigger:fo,start:'top bottom',end:'bottom top',scrub:true}});
 gsap.from(fo.querySelectorAll('.xfport,.xfid,.xffilm'),{clipPath:'inset(100% 0% 0% 0%)',duration:1.4,ease:'expo.inOut',stagger:.15,scrollTrigger:{trigger:fo,start:'top 75%',once:true}});
 rise(fo.querySelector('h2'),fo,.4)}

/* ===== count-ups ===== */
/* numbers count up from zero every time they come into view, scrolling down or back up */
function countUp(el,to,suffix,dur){var o={v:0},tw=null;
 function run(){if(tw)tw.kill();o.v=0;el.textContent='0'+suffix;tw=gsap.to(o,{v:to,duration:dur,ease:'power2.out',onUpdate:function(){el.textContent=Math.round(o.v)+suffix}})}
 ScrollTrigger.create({trigger:el,start:'top 92%',end:'bottom 8%',onEnter:run,onEnterBack:run,onLeave:function(){if(tw)tw.kill();el.textContent='0'+suffix},onLeaveBack:function(){if(tw)tw.kill();el.textContent='0'+suffix}})}
$$('.num[data-to]').forEach(function(n){countUp(n,+n.dataset.to,'',2)});
$$('.xcred b').forEach(function(b){var m=b.textContent.match(/^(\d+)(\+?)$/);if(m)countUp(b,+m[1],m[2],1.8)});

$$('.fnums>div').forEach(function(x,i){gsap.from(x,{y:60,opacity:0,duration:1.1,ease:'expo.out',delay:i*.08,scrollTrigger:{trigger:x,start:'top 90%',once:true}})});

/* ===== client logos: tiles rise in ===== */
var lg=d.getElementById('lgrid');
if(lg)gsap.from(lg.children,{opacity:0,y:30,duration:.8,ease:'power3.out',stagger:{each:.015,from:'random'},scrollTrigger:{trigger:lg,start:'top 85%',once:true}});
/* "Your turn" cards: glow follows the pointer */
$$('.askin').forEach(function(a){a.addEventListener('pointermove',function(e){var r=a.getBoundingClientRect();a.style.setProperty('--mx',(e.clientX-r.left)+'px');a.style.setProperty('--my',(e.clientY-r.top)+'px')})});

/* ===== client wall: tiles flip up ===== */
var wl=d.getElementById('xwall')||d.querySelector('.wall');
if(wl){gsap.from($$(':scope>*',wl).filter(function(x){return x.offsetParent!==null}),{y:50,rotateX:-60,opacity:0,transformPerspective:800,transformOrigin:'50% 100%',duration:.9,ease:'power3.out',stagger:.025,scrollTrigger:{trigger:wl,start:'top 85%',once:true}});
 var sb=d.getElementById('xshowall');if(sb)sb.addEventListener('click',function(){gsap.fromTo(wl.querySelectorAll('.xhid'),{y:40,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out',stagger:.02});setTimeout(function(){ScrollTrigger.refresh()},50)})}

/* ===== story band: columns slide in from opposite sides ===== */
var st=d.querySelector('.xstory');
if(st){rise(st.querySelector('h2'),st);
 gsap.from(st.querySelector('.xsl'),{x:-80,opacity:0,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:st,start:'top 75%',once:true}});
 gsap.from(st.querySelector('.xbrief'),{x:80,opacity:0,duration:1.3,ease:'expo.out',delay:.1,scrollTrigger:{trigger:st,start:'top 75%',once:true}})}

/* ===== real-estate banner ===== */
var re=d.querySelector('.resec');
if(re){var ri=re.querySelector('.reimg');if(ri)gsap.fromTo(ri,{scale:1.3,yPercent:-10},{scale:1,yPercent:10,ease:'none',scrollTrigger:{trigger:re,start:'top bottom',end:'bottom top',scrub:true}});
 gsap.fromTo(re,{clipPath:'inset(8% 4% 8% 4% round 28px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:re,start:'top bottom',end:'top 30%',scrub:.6}})}

/* ===== pictures in frames on inner pages: rise out of a mask, then drift ===== */
$$('.vtile,.card .media,.lay .media,.aimedia').forEach(function(f){if(f.closest('.hero,.phead,.fxreel'))return;var img=f.querySelector('img');if(!img)return;f.classList.add('fxm');
 gsap.fromTo(f,{clipPath:'inset(18% 0% 0% 0% round 14px)',y:60},{clipPath:'inset(0% 0% 0% 0% round 14px)',y:0,ease:'power2.out',scrollTrigger:{trigger:f,start:'top 98%',end:'top 50%',scrub:.6}});
 gsap.fromTo(img,{scale:1.22,yPercent:-6},{scale:1.08,yPercent:6,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}})});
$$('.stillstrip,.edi').forEach(function(s,i){gsap.fromTo(s,{x:i%2?-60:60},{x:i%2?60:-60,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}});
 gsap.from(s.children,{y:80,opacity:0,duration:1.1,ease:'expo.out',stagger:.08,scrollTrigger:{trigger:s,start:'top 90%',once:true}})});
$$('.wgrid .card,.grid .card,.fgrid>div,.related .card').forEach(function(c){gsap.from(c,{y:70,opacity:0,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 94%',once:true}})});

/* ===== kinetic band before the footer ===== */
var foot=d.querySelector('.foot');
if(foot){var band=d.createElement('section');band.className='fxband';band.setAttribute('aria-hidden','true');
 var t='<span><b>From the first frame</b> to the final cut</span><i aria-hidden="true"></i><span><b>ARMS</b> Media Solutions</span><i aria-hidden="true"></i><span><b>Film</b> and video production</span><i aria-hidden="true"></i>';
 band.innerHTML='<div class="fxrow">'+t+t+t+'</div>';foot.parentNode.insertBefore(band,foot);
 var rows=band.querySelectorAll('.fxrow');
 gsap.fromTo(rows[0],{xPercent:-5},{xPercent:-35,ease:'none',scrollTrigger:{trigger:band,start:'top bottom',end:'bottom top',scrub:true}});
 if(rows[1])gsap.fromTo(rows[1],{xPercent:-40},{xPercent:-10,ease:'none',scrollTrigger:{trigger:band,start:'top bottom',end:'bottom top',scrub:true}})}

/* keep triggers right as pictures and fonts load */
W.addEventListener('load',function(){ScrollTrigger.refresh()});
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){ScrollTrigger.refresh()});

if(!fine)return;
/* DRP9 page: phones fan in, app screens and stills rise */
var dps=$$('.dphone');if(dps.length){gsap.from(dps,{y:120,opacity:0,duration:1.4,ease:'expo.out',stagger:.12,delay:.4});
 var dh=d.querySelector('.dhero');gsap.to('.dphones',{yPercent:-10,ease:'none',scrollTrigger:{trigger:dh,start:'top top',end:'bottom top',scrub:true}})}
$$('.dapps figure,.dsgrid img,.dfilm').forEach(function(el,i){gsap.from(el,{y:70,opacity:0,duration:1.1,ease:'expo.out',delay:(i%4)*.08,scrollTrigger:{trigger:el,start:'top 92%',once:true}})});

$$('.phbg').forEach(function(bg){gsap.to(bg,{yPercent:12,ease:'none',scrollTrigger:{trigger:bg.parentNode,start:'top top',end:'bottom top',scrub:true}})});

/* ===== play cursor and magnetic buttons ===== */
var c=d.createElement('div');c.className='fxcur';c.setAttribute('aria-hidden','true');c.textContent='Play';d.body.appendChild(c);
function film(el){return el.querySelector('[data-v]')||(el.matches('[data-v]')?el:null)}
$$('.xcard,.xfmedia,.xffilm,.vtile,.card .media,.fmedia,.fxtrack a').forEach(function(el){var b=film(el);var plays=!!b&&(!el.querySelector('a[href]:not([data-v])')||el.matches('.xffilm'));
 if(!b&&!el.matches('.fxtrack a'))return;el.classList.add('fxfilm');
 el.addEventListener('pointerenter',function(){c.textContent=plays?'Play':'View';c.classList.add('on')});
 el.addEventListener('pointerleave',function(){c.classList.remove('on')});
 if(plays)el.addEventListener('click',function(e){if(e.target.closest('[data-v],a,button'))return;b.click()})});
$$('[data-v]').forEach(function(b){b.addEventListener('pointerenter',function(){c.textContent='Play'});b.addEventListener('pointerleave',function(){var p=b.closest('.fxfilm');if(p&&p.querySelector('a[href]:not([data-v])')&&!p.matches('.xffilm'))c.textContent='View'})});
W.addEventListener('pointermove',function(e){c.style.setProperty('--cx',e.clientX+'px');c.style.setProperty('--cy',e.clientY+'px')},{passive:true});
$$('.btn,.xplay,.xchip,.xsend').forEach(function(b){var xt=gsap.quickTo(b,'x',{duration:.5,ease:'power3'}),yt=gsap.quickTo(b,'y',{duration:.5,ease:'power3'});
 b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();xt((e.clientX-r.left-r.width/2)*.2);yt((e.clientY-r.top-r.height/2)*.3)});
 b.addEventListener('pointerleave',function(){xt(0);yt(0)})});
})();
