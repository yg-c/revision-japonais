/* Quiz interactif d'un chapitre. La page définit avant ce script :
   QUIZ = { chapter:17, modes:[{id, label, sub, items:[…]}] }
   Types de question (champ t) :
   - trou   {fr, avant, apres, indice?, a:[jp]}      on tape le morceau manquant
   - phrase {fr, indice?, a:[jp]}                    on tape toute la phrase
   - qcm    {q, fr?, opts:[jp], ok:0, note?}         on touche la bonne réponse (ok = indice dans opts)
   - ordre  {fr, mots:[jp], alt?:[texte]}            on touche les mots dans l'ordre (mots = bon ordre)
   - main   {fr, a:jp, note?}                        on écrit à la main, puis on se corrige soi-même
   Chaque question a aussi tag:"Grammaire" ou "Vocabulaire".
   Notation japonaise comme dans grammaire.js : 漢字[よみ] et {te:mot coloré}.
   Les réponses tapées sont acceptées en kanji ou en kana (吸わないで = すわないで).
   Quand le clavier japonais propose souvent un autre kanji de même lecture, l'ajouter dans a :
   a:["押[お]さないで","推さないで"]. La première réponse est celle qu'on affiche. */

function ruby(s){return s.replace(/([一-鿿々]+)\[([^\]]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');}
function jp(s){return ruby(s).replace(/\{(\w+):([^}]*)\}/g,'<span class="k-$1">$2</span>');}
function plain(s){return s.replace(/\[[^\]]+\]/g,'').replace(/\{\w+:([^}]*)\}/g,'$1');}
/* On ignore espaces et ponctuation ; NFKC met chiffres et lettres pleine largeur en forme simple ;
   les katakana sont lus comme des hiragana (le clavier convertit parfois ぬが en ヌガ). */
function norm(s){return s.normalize('NFKC').replace(/[\s。、.,!?…「」・]/g,'')
  .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
/* 写真[しゃしん]を撮[と]る → /^(?:写真|しゃしん)を(?:撮|と)る$/ */
function pattern(a){
  let re='',last=0;
  const src=a.replace(/\{\w+:([^}]*)\}/g,'$1');
  src.replace(/([一-鿿々]+)\[([^\]]+)\]/g,(m,k,y,i)=>{
    re+=esc(norm(src.slice(last,i)))+'(?:'+esc(k)+'|'+esc(norm(y))+')';last=i+m.length;return m;});
  return new RegExp('^'+re+esc(norm(src.slice(last)))+'$');
}
function accepte(txt,answers){const t=norm(txt);return t!==''&&answers.some(a=>pattern(a).test(t));}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* Meilleur score par type d'exercice, gardé sur l'appareil. */
const KEY='quiz-'+QUIZ.chapter;
function best(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}}
function saveBest(id,n){try{const b=best();if(!(b[id]>=n)){b[id]=n;localStorage.setItem(KEY,JSON.stringify(b));}}catch(e){}}

const root=document.getElementById('quiz');
let mode,order,pos,score,misses;

function renderModes(){
  const b=best();
  document.getElementById('modes').innerHTML=QUIZ.modes.map(m=>
    `<a data-id="${m.id}"${mode&&m.id===mode.id?' class="on"':''}>${m.label}<small>${
      b[m.id]!=null?`meilleur : ${b[m.id]}/${m.items.length}`:m.sub}</small></a>`).join('');
}
document.getElementById('modes').addEventListener('click',e=>{
  const a=e.target.closest('a');if(a)start(a.dataset.id);});

function start(id){
  mode=QUIZ.modes.find(m=>m.id===id);
  order=shuffle(mode.items);pos=0;score=0;misses=[];
  renderModes();show();
}

function entete(it){
  return `<div class="top"><span class="tag">${it.tag}</span>
    <span class="bar"><i style="width:${100*pos/order.length}%"></i></span>
    <span>${pos+1} / ${order.length}</span></div>`;
}
function solution(it){
  if(it.t==='trou')return it.avant+'{te:'+it.a[0]+'}'+it.apres;
  if(it.t==='phrase')return it.a[0];
  if(it.t==='qcm')return it.opts[it.ok];
  if(it.t==='ordre')return it.mots.join('');
  return it.a;
}

function show(){
  if(pos>=order.length)return end();
  const it=order[pos];
  let body='';
  if(it.t==='trou'){
    body=`<div class="consigne">Complète avec la bonne forme</div><div class="fr">${it.fr}</div>
      <div class="jp">${jp(it.avant)}<input class="trou" type="text" lang="ja">${jp(it.apres)}</div>
      ${it.indice?`<div class="hint">${jp(it.indice)}</div>`:''}`;
  }else if(it.t==='phrase'){
    body=`<div class="consigne">Écris la phrase en japonais</div><div class="fr">${it.fr}</div>
      ${it.indice?`<div class="hint">${jp(it.indice)}</div>`:''}
      <input class="phrase" type="text" lang="ja">`;
  }else if(it.t==='qcm'){
    body=`<div class="consigne">Touche la bonne réponse</div>
      <div class="jp">${jp(it.q)}</div>${it.fr?`<div class="fr">${it.fr}</div>`:''}
      <div class="opts">${shuffle(it.opts.map((o,i)=>[o,i])).map(([o,i])=>`<button data-i="${i}">${jp(o)}</button>`).join('')}</div>`;
  }else if(it.t==='ordre'){
    let mix=shuffle(it.mots.map((m,i)=>[m,i]));
    if(mix.every(([,i],k)=>i===k))mix.reverse();
    body=`<div class="consigne">Remets les mots dans l'ordre</div><div class="fr">${it.fr}</div>
      <div class="line"></div>
      <div class="bank">${mix.map(([m,i])=>`<button class="tile" data-i="${i}">${jp(m)}</button>`).join('')}</div>`;
  }else{
    body=`<div class="consigne">Écris à la main, en japonais</div><div class="fr">${it.fr}</div>
      <div class="pad"><canvas></canvas><div class="tools">
        <button class="btn small" data-do="undo">Annuler le trait</button>
        <button class="btn small" data-do="clear">Effacer</button></div></div>`;
  }
  root.innerHTML=`<section class="q" data-t="${it.t}">${entete(it)}${body}
    <div class="fb" hidden></div>
    <div class="actions"><button class="btn go" id="check">${it.t==='main'?'Voir la réponse':'Vérifier'}</button></div>
  </section>`;
  const q=root.firstElementChild, input=q.querySelector('input');
  if(input){
    for(const [k,v] of [['autocomplete','off'],['autocorrect','off'],['autocapitalize','off'],['spellcheck','false']])input.setAttribute(k,v);
    input.focus({preventScroll:true});
    // Entrée valide, sauf quand elle sert à confirmer la conversion du clavier japonais.
    // Safari envoie cette touche juste après la fin de la conversion : on l'ignore pendant 300 ms.
    let conv=false,fin=0;
    input.addEventListener('compositionstart',()=>{conv=true;});
    input.addEventListener('compositionend',()=>{conv=false;fin=Date.now();});
    input.addEventListener('keydown',e=>{
      if(e.key!=='Enter')return;
      if(conv||e.isComposing||e.keyCode===229||Date.now()-fin<300)return;
      e.preventDefault();if(!input.readOnly)q.querySelector('.go').click();});
  }
  if(it.t==='qcm')q.querySelector('.opts').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    q.querySelectorAll('.opts button').forEach(x=>x.classList.toggle('sel',x===b));});
  if(it.t==='ordre'){
    const line=q.querySelector('.line');
    q.querySelector('.bank').addEventListener('click',e=>{
      const b=e.target.closest('.tile');if(!b)return;
      const c=b.cloneNode(true);c.classList.remove('used');line.appendChild(c);b.classList.add('used');});
    line.addEventListener('click',e=>{
      const b=e.target.closest('.tile');if(!b)return;
      q.querySelector(`.bank .tile[data-i="${b.dataset.i}"]`).classList.remove('used');b.remove();});
  }
  if(it.t==='main')pad(q.querySelector('canvas'),q.querySelector('.tools'));
  q.querySelector('#check').onclick=()=>check(q,it);
}

function check(q,it){
  let ok=null;
  if(it.t==='trou'||it.t==='phrase'){
    const v=q.querySelector('input').value;
    if(norm(v)==='')return q.querySelector('input').focus();
    // trou : on accepte aussi la réponse tapée avec la suite (ou toute la phrase)
    const rep=it.t==='trou'?it.a.flatMap(a=>[a,a+it.apres,it.avant+a+it.apres]):it.a;
    ok=accepte(v,rep);q.querySelector('input').readOnly=true;
  }else if(it.t==='qcm'){
    const sel=q.querySelector('.opts .sel');if(!sel)return;
    ok=+sel.dataset.i===it.ok;
    sel.classList.add(ok?'good':'bad');
    q.querySelector(`.opts [data-i="${it.ok}"]`).classList.add('good');
  }else if(it.t==='ordre'){
    const tiles=[...q.querySelectorAll('.line .tile')];
    if(tiles.length<it.mots.length)return;
    const got=tiles.map(t=>plain(it.mots[+t.dataset.i])).join('');
    ok=[it.mots.map(plain).join(''),...(it.alt||[])].includes(got);
  }
  const fb=q.querySelector('.fb'),act=q.querySelector('.actions');
  fb.hidden=false;
  const sol=`<div class="jp">${jp(solution(it))}</div>${it.t==='qcm'&&!it.note?'':`<div class="note">${it.note||it.fr}</div>`}`;
  if(ok===null){            // écriture à la main : on compare soi-même
    q.classList.add('ok');q.style.setProperty('--fb','var(--ink)');
    fb.innerHTML=`<b class="v">Réponse</b>${sol}`;
    act.innerHTML=`<button class="btn go" data-r="1">J'avais juste</button><button class="btn" data-r="0">J'avais faux</button>`;
    act.onclick=e=>{const b=e.target.closest('[data-r]');if(b)next(it,b.dataset.r==='1');};
    return;
  }
  q.classList.add(ok?'ok':'ko');
  fb.innerHTML=`<b class="v">${ok?'Juste':'Faux'}</b>${sol}`;
  // la correction automatique peut refuser une variante correcte : on peut la valider à la main
  act.innerHTML=`<button class="btn go" id="next">Suivant</button>${
    !ok&&(it.t==='trou'||it.t==='phrase')?'<button class="btn" id="force">Compter comme juste</button>':''}`;
  act.querySelector('#next').onclick=()=>next(it,ok);
  const f=act.querySelector('#force');if(f)f.onclick=()=>next(it,true);
}

function next(it,ok){if(ok)score++;else misses.push(it);pos++;show();window.scrollTo(0,0);}

function end(){
  saveBest(mode.id,score);renderModes();
  root.innerHTML=`<section class="q end">
    <div class="consigne">${mode.label}</div>
    <h2>${score} / ${order.length}</h2>
    <p>${misses.length?'À revoir :':'Tout juste.'}</p>
    ${misses.length?`<ul>${misses.map(it=>`<li><div class="jp">${jp(solution(it))}</div><div class="fr">${it.note||it.fr||''}</div></li>`).join('')}</ul>`:''}
    <div class="actions"><button class="btn go" id="again">Recommencer</button></div></section>`;
  root.querySelector('#again').onclick=()=>start(mode.id);
}

/* Zone d'écriture : doigt, souris ou Apple Pencil (traits plus épais quand on appuie). */
function pad(cv,tools){
  const ctx=cv.getContext('2d');let strokes=[],cur=null;
  function size(){
    const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;
    cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);
    ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#1b1b1f';draw();
  }
  function seg(a,b){ctx.lineWidth=2.5+3*(b.p||.5);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  function draw(){
    ctx.clearRect(0,0,cv.width,cv.height);
    for(const s of strokes){if(s.length===1)seg(s[0],s[0]);for(let i=1;i<s.length;i++)seg(s[i-1],s[i]);}
  }
  function pt(e){const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,p:e.pointerType==='pen'?e.pressure:.5};}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);cur=[pt(e)];strokes.push(cur);seg(cur[0],cur[0]);});
  cv.addEventListener('pointermove',e=>{if(!cur)return;const p=pt(e);seg(cur[cur.length-1],p);cur.push(p);});
  for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,()=>{cur=null;});
  tools.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]');if(!b)return;
    if(b.dataset.do==='clear')strokes=[];else strokes.pop();draw();});
  window.addEventListener('resize',()=>{if(cv.isConnected)size();});
  size();
}

start(QUIZ.modes[0].id);
