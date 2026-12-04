/* Сторінка galereya.html — фотогалерея з описами (content/gallery.json) */
(function(){
  var grid=document.getElementById('galGrid'), empty=document.getElementById('galEmpty');
  var RICH=window.kalynkaRich||function(x){return esc(x);};
  var ITEMS=[];
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function plain(h){ return String(h||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); }

  function card(g,i){
    var has=g.title||plain(g.caption);
    return '<figure class="gal-card reveal'+(has?'':' no-cap')+'" data-i="'+i+'" tabindex="0" role="button" aria-label="Відкрити фото">'+
      '<div class="gal-ph"><img src="'+esc(g.image)+'" alt="'+esc(g.title||plain(g.caption).slice(0,80)||'Фото садочка')+'" loading="lazy"><span class="gal-zoom" aria-hidden="true">🔍</span></div>'+
      (has?'<figcaption class="gal-cap">'+
        (g.date?'<div class="gal-date">'+esc(g.date)+'</div>':'')+
        (g.title?'<h3>'+esc(g.title)+'</h3>':'')+
        (plain(g.caption)?'<div class="gal-desc rtx">'+RICH(g.caption)+'</div>':'')+
      '</figcaption>':'')+
    '</figure>';
  }

  // перегляд: велике фото + повний опис, гортання ‹ › і клавішами
  var view=null, cur=0;
  function open(i){
    if(!view){
      view=document.createElement('div'); view.className='gal-view'; view.hidden=true;
      view.innerHTML='<div class="gal-view-box" role="dialog" aria-modal="true">'+
        '<button type="button" class="gal-x" aria-label="Закрити">✕</button>'+
        '<div class="gal-view-ph"><img alt=""><button type="button" class="gal-nav prev" aria-label="Попереднє">‹</button><button type="button" class="gal-nav next" aria-label="Наступне">›</button></div>'+
        '<div class="gal-view-txt"><div class="gal-count"></div><div class="gal-view-body"></div></div></div>';
      document.body.appendChild(view);
      view.addEventListener('click',function(e){
        if(e.target===view||e.target.classList.contains('gal-x')) close();
        else if(e.target.classList.contains('prev')) show(cur-1);
        else if(e.target.classList.contains('next')) show(cur+1);
      });
      document.addEventListener('keydown',function(e){
        if(view.hidden) return;
        if(e.key==='Escape') close(); else if(e.key==='ArrowLeft') show(cur-1); else if(e.key==='ArrowRight') show(cur+1);
      });
    }
    view.hidden=false; document.body.style.overflow='hidden'; show(i);
  }
  function show(i){
    cur=(i+ITEMS.length)%ITEMS.length; var g=ITEMS[cur];
    var im=view.querySelector('img'); im.src=g.image; im.alt=g.title||plain(g.caption).slice(0,80)||'Фото садочка';
    var txt=(g.date?'<div class="gal-date">'+esc(g.date)+'</div>':'')+(g.title?'<h3>'+esc(g.title)+'</h3>':'')+(plain(g.caption)?'<div class="rtx">'+RICH(g.caption)+'</div>':'');
    view.querySelector('.gal-view-body').innerHTML=txt;
    view.querySelector('.gal-view-box').classList.toggle('no-txt',!txt);
    view.querySelector('.gal-count').textContent=(cur+1)+' / '+ITEMS.length;
    var multi=ITEMS.length>1; view.querySelectorAll('.gal-nav').forEach(function(b){b.hidden=!multi;});
  }
  function close(){ view.hidden=true; document.body.style.overflow=''; }

  grid.addEventListener('click',function(e){ var c=e.target.closest('.gal-card'); if(c) open(+c.getAttribute('data-i')); });
  grid.addEventListener('keydown',function(e){ if(e.key==='Enter'){ var c=e.target.closest('.gal-card'); if(c) open(+c.getAttribute('data-i')); } });

  fetch('/content/gallery.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).then(function(d){
    ITEMS=((d&&d.items)||[]).filter(function(g){return g&&g.image;});
    if(!ITEMS.length){ empty.hidden=false; return; }
    grid.innerHTML=ITEMS.map(card).join('');
  }).catch(function(){ empty.hidden=false; });
})();
