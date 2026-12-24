(function(){
var d=document,root=d.documentElement,top=d.getElementById('top'),lb=d.getElementById('lb');
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:1000px)');
var lastY=window.scrollY,ticking=false;
function away(a){if(!top)return;top.classList.toggle('away',a);root.classList.toggle('hh',a)}
function onscroll(){var y=window.scrollY;if(top){top.classList.toggle('solid',y>40);
 if(!small.matches||top.classList.contains('open')||y<90){away(false)}
 else if(y>lastY+6){away(true)}
 else if(y<lastY-6){away(false)}}
 lastY=y;counts();spy()}
window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onscroll()})}},{passive:true});
d.addEventListener('focusin',function(e){if(top&&top.contains(e.target))away(false)});
/* mobile menu: Escape closes, focus stays inside, the page behind is inert */
var bg=d.getElementById('burger'),main=d.getElementById('main'),foot=d.querySelector('.foot');
function setMenu(o){if(!top)return;top.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);root.classList.toggle('lock',o);away(false);
 if(main)main.inert=o;if(foot)foot.inert=o;if(o){var a=d.querySelector('#nav a');if(a)a.focus()}else if(d.activeElement&&d.activeElement!==d.body)bg.focus()}
if(bg)bg.addEventListener('click',function(){setMenu(!top.classList.contains('open'))});
d.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){if(top.classList.contains('open'))setMenu(false)})});
d.addEventListener('keydown',function(e){if(!top||!top.classList.contains('open'))return;
 if(e.key==='Escape'){setMenu(false);return}
 if(e.key==='Tab'){var f=[].slice.call(top.querySelectorAll('a,button')).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var i=f.indexOf(d.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
small.addEventListener&&small.addEventListener('change',function(){if(!small.matches&&top&&top.classList.contains('open'))setMenu(false);away(false)});
/* numbers count up once, the first time they come into view, then stay put until the page is reloaded */
var nums=[].slice.call(d.querySelectorAll('.num'));
nums.forEach(function(n){n._to=+n.dataset.to;n._v=-1;n._on=false;n._load=n.hasAttribute('data-load')});
function paint(n,v){v=Math.round(v);if(v>n._v){n._v=v;n.textContent=v}}
function run(n,ms){if(n._on)return;n._on=true;var t0=null;
 function step(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/ms);p=1-Math.pow(1-p,3);paint(n,n._to*p);if(p<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)}
function counts(){if(still)return;var vh=window.innerHeight;
 nums.forEach(function(n){if(n._on)return;var r=n.getBoundingClientRect();if(r.top<vh*0.92&&r.bottom>0)run(n,1500)})}
if(still){nums.forEach(function(n){n._v=-1;paint(n,n._to)})}else{nums.forEach(function(n){n._v=0;n.textContent=0});nums.filter(function(n){return n._load}).forEach(function(n){run(n,1500)});counts()}
root.classList.add('ready');
/* hero reel: load only after the page is done, never on slow or data-saver connections */
window.addEventListener('load',function(){var v=d.getElementById('hvid');if(!v)return;var c=navigator.connection||{};
 if(c.saveData||/2g|3g/.test(c.effectiveType||''))return;
 if(!v.getAttribute('src'))v.src=v.dataset.src;v.play().then(function(){v.classList.add('on')}).catch(function(){});
 if('IntersectionObserver' in window)new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){!v.dataset.hold&&v.play&&v.play().catch(function(){})}else{v.pause&&v.pause()}})}).observe(v)});
/* player: a Drive preview is only fetched when someone presses Watch; the still shows at once with a loading line */
var f=d.getElementById('lbf'),t=d.getElementById('lbt'),o=d.getElementById('lbo')||{},opener=null;
function drive(id,title){var ifr=d.createElement('iframe');ifr.src='https://drive.google.com/file/d/'+id+'/preview';ifr.setAttribute('allow','autoplay;fullscreen');ifr.referrerPolicy='strict-origin-when-cross-origin';ifr.title=title+', film player';
 ifr.style.opacity='0';ifr.addEventListener('load',function(){ifr.style.opacity='1';lb.removeAttribute('aria-busy');[].slice.call(f.querySelectorAll('.lbstill,.lbwait')).forEach(function(x){x.remove()})});f.appendChild(ifr)}
function openv(b){var id=b.dataset.v,r=parseFloat(b.dataset.r),title=b.dataset.t;opener=b;
 /* films added from the panel as a YouTube, Vimeo or Drive link */
 if(b.dataset.e){f.className='lbframe'+(r<1?' tall':'');f.innerHTML='';var fr=d.createElement('iframe');fr.src=b.dataset.e;fr.setAttribute('allow','autoplay;fullscreen;picture-in-picture;encrypted-media');fr.setAttribute('allowfullscreen','');fr.referrerPolicy='strict-origin-when-cross-origin';fr.title=title+', film player';f.appendChild(fr);t.textContent=title;lb.showModal();try{history.pushState({v:1},'')}catch(e){}return}
 var n0=d.querySelector('.lbnote');if(n0&&!b.dataset.f)n0.textContent='This film plays from Google Drive. Press play inside the player. Google may set cookies.';
 if(b.dataset.f){f.className='lbframe'+(r<1?' tall':'');f.innerHTML='';var vd=d.createElement('video');vd.controls=true;vd.autoplay=true;vd.playsInline=true;vd.setAttribute('playsinline','');vd.preload='auto';vd.setAttribute('aria-label',title+', film');
  var im2=(b.closest('article,.featbox,.vtile')||b.parentElement).querySelector('img:not(.bgf)');if(im2)vd.poster=im2.currentSrc||im2.src;lb.setAttribute('aria-busy','true');vd.addEventListener('loadeddata',function(){lb.removeAttribute('aria-busy')});
  var base=(d.querySelector('link[rel=stylesheet]').href||'').split('assets/')[0];vd.src=base+b.dataset.f;
  var nt=d.querySelector('.lbnote');if(nt)nt.textContent='Playing here on our site. Want the original file? Use Open in Google Drive.';vd.addEventListener('error',function(){f.innerHTML='';if(nt)nt.textContent='This film plays from Google Drive. Press play inside the player. Google may set cookies.';f.innerHTML='<p class="lbwait">This film could not load. Message us on WhatsApp and we will send it.</p>'});f.appendChild(vd);t.textContent=title;o.href='https://drive.google.com/file/d/'+id+'/view';lb.showModal();try{history.pushState({v:1},'')}catch(e){}
  var pr=vd.play();if(pr&&pr.catch)pr.catch(function(){});return}
 var im=(b.closest('article,.featbox,.vtile')||b.parentElement).querySelector('img:not(.bgf)');f.className='lbframe'+(r<1?' tall':'');f.innerHTML='';
 if(im){var s=d.createElement('img');s.className='lbstill';s.src=im.currentSrc||im.src;s.alt='';f.appendChild(s)}
 var w=d.createElement('p');w.className='lbwait';w.textContent='Loading the film.';f.appendChild(w);lb.setAttribute('aria-busy','true');
 f.innerHTML='<p class="lbwait">This film could not load. Message us on WhatsApp and we will send it.</p>';
 t.textContent=title;o.href='https://drive.google.com/file/d/'+id+'/view';lb.showModal();try{history.pushState({v:1},'')}catch(e){}}
function closev(){lb.close()}
window.addEventListener('popstate',function(){if(lb&&lb.open){lb.close()}});
d.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(b){e.preventDefault();openv(b);return}
 if(e.target.id==='lbx'||e.target===lb)closev()});
if(lb)lb.addEventListener('close',function(){var v0=f.querySelector('video');if(v0){v0.pause();v0.removeAttribute('src');v0.load()}f.innerHTML='';if(history.state&&history.state.v){history.back()}lb.removeAttribute('aria-busy');if(opener)opener.focus()});
/* work page: the chip for the section you are reading lights up */
var chips=d.getElementById('chips'),secs=[].slice.call(d.querySelectorAll('.grp'));
function spy(){if(!chips||chips.dataset.mode)return;var cur=null,y=window.innerHeight*0.35;secs.forEach(function(s){if(s.getBoundingClientRect().top<y)cur=s.id});
 if(cur===null&&chips.scrollLeft)chips.scrollTo({left:0});
 chips.querySelectorAll('.chip').forEach(function(c){var on=c.getAttribute('href')==='#'+cur;c.classList.toggle('on',on);if(on&&chips.scrollWidth>chips.clientWidth){var l=c.offsetLeft-20;if(Math.abs(chips.scrollLeft-l)>60)chips.scrollTo({left:l,behavior:'smooth'})}})}
/* work page: filters */
if(chips&&chips.dataset.mode==='filter'){
 var cards=[].slice.call(d.querySelectorAll('.grp .card')),cnt=d.getElementById('fcount'),none=d.getElementById('fnone');
 function apply(k,push){var shown=0;cards.forEach(function(c){var on=k==='all'||(c.dataset.cat||'').split(' ').indexOf(k)>-1;c.hidden=!on;c.style.order=(k==='all'||c.dataset.first===k)?0:1;if(on)shown++});
  secs.forEach(function(s){var any=[].some.call(s.querySelectorAll('.card'),function(c){return !c.hidden});s.hidden=!any});
  chips.querySelectorAll('.chip').forEach(function(c){var on=c.dataset.f===k;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});var ac=chips.querySelector('.chip.on');if(ac&&chips.scrollTo)chips.scrollTo({left:Math.max(0,ac.offsetLeft-20)});
  var real=cards.filter(function(c){return !c.classList.contains('ask')&&!c.hidden}).length;
  if(cnt)cnt.textContent=real+' project'+(real===1?'':'s');if(none)none.hidden=shown>0;
  d.documentElement.classList.toggle('flt',k!=='all');
  if(push)try{history.replaceState(history.state,'',k==='all'?location.pathname:'#f-'+k)}catch(e){}}
 window.addEventListener('hashchange',function(){var m=location.hash.match(/^#f-(\w+)/);if(m&&chips.querySelector('[data-f="'+m[1]+'"]'))apply(m[1],false)});
 chips.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;apply(b.dataset.f,true);var g=document.querySelector('.grp:not([hidden])');if(g){var y=g.getBoundingClientRect().top+window.scrollY-(small.matches?96:200);window.scrollTo({top:Math.max(0,Math.min(y,window.scrollY)),behavior:'instant'})}});
 function fade(){chips.classList.toggle('end',chips.scrollLeft+chips.clientWidth>=chips.scrollWidth-4)}chips.addEventListener('scroll',fade,{passive:true});fade();window.addEventListener('resize',fade);
 var h=location.hash.match(/^#f-(\w+)/);if(h&&chips.querySelector('[data-f="'+h[1]+'"]'))apply(h[1],false);
}
/* gentle reveal on scroll */
if(!still&&'IntersectionObserver' in window){var rv=[].slice.call(d.querySelectorAll('.sec>.wrap,.fband .fin,.cta-band .wrap,.pagehead .wrap')).filter(function(x){return x.getBoundingClientRect().top>window.innerHeight*0.9});
 rv.forEach(function(x){x.classList.add('rv')});
 var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(x){io.observe(x)})}
onscroll();
})();

/* v8: tap a vertical film picture to play it */
document.addEventListener('click',function(e){var t=e.target.closest('.vtile');if(!t||e.target.closest('.watch,a'))return;var w=t.querySelector('.watch');if(w)w.click()});

/* v9: section reveal lines and gentle parallax on full-bleed pictures */
(function(){
var d=document,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
d.documentElement.classList.add('js');
var rv=[].slice.call(d.querySelectorAll('.reveal'));
if('IntersectionObserver' in window&&!still){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});rv.forEach(function(x){io.observe(x)})}else rv.forEach(function(x){x.classList.add('in')});
/* dock: only after the hero, never on Contact or over the closing band */
var dock=d.getElementById('dock');if(dock){var hid=function(){var h=d.getElementById('hero'),cb=d.querySelector('.cta-band'),off=/\/contact\/?$/.test(location.pathname);
var vis=function(e){if(!e)return false;var r=e.getBoundingClientRect();return r.bottom>innerHeight*.2&&r.top<innerHeight*.9};
dock.classList.toggle('off',off||vis(h)||vis(cb))};addEventListener('scroll',hid,{passive:true});addEventListener('resize',hid);hid()}
/* player: close bar and tap on the dark area */
var lbd=d.getElementById('lb');if(lbd){var cb2=d.createElement('button');cb2.type='button';cb2.className='lbx2';cb2.textContent='Close';cb2.addEventListener('click',function(){lbd.close()});lbd.appendChild(cb2);lbd.addEventListener('click',function(e){if(e.target===lbd)lbd.close()})}
if(still)return;
var ps=[].slice.call(d.querySelectorAll('.cine .cbg,.scope .sbg')),tick=false;
function upd(){tick=false;if(innerWidth<=700){ps.forEach(function(p){p.style.transform=''});return}
ps.forEach(function(p){var r=p.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var k=(r.top+r.height/2-innerHeight/2)/innerHeight;p.style.transform='translate3d(0,'+(-k*40).toFixed(1)+'px,0)'})}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd();
})();

(function(){var b=document.getElementById('hpause'),v=document.getElementById('hvid');if(!b||!v)return;b.addEventListener('click',function(){if(v.paused){delete v.dataset.hold;v.play();b.textContent='Pause';b.setAttribute('aria-pressed','false')}else{v.dataset.hold='1';v.pause();b.textContent='Play';b.setAttribute('aria-pressed','true')}})})();
