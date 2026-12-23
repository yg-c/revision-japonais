/* Fiche de grammaire d'un chapitre. La page définit avant ce script :
   LESSON = {
     chapter: 16,
     goals:  [{jp, fr}],          (facultatif)
     points: [{title, struct:[jp], expl, ex:[{jp, fr}],
               drill:{title, items:[{prompt, q?, a, fr}]}}]
   }
   Notation dans les textes japonais :
   - 漢字[よみ]     furigana
   - {te:起きて}    mot coloré (te, kara, p, adj, q, mou) */

function ruby(s){
  return s.replace(/([一-鿿々]+)\[([^\]]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
}
function jp(s){
  return ruby(s).replace(/\{(\w+):([^}]*)\}/g,'<span class="k-$1">$2</span>');
}

/* Chapitres disponibles : un bouton par page grammaire_NN.html.
   Ajouter le numéro ici quand on crée une nouvelle page. */
const CHAPITRES=[10,11,12,13,14,15,16,17];
function renderChapters(current){
  const nav=document.getElementById('chapters');
  if(!nav)return;
  nav.classList.add('chapters');
  nav.innerHTML='<span class="lbl">Chapitre</span>'+CHAPITRES.map(n=>
    `<a href="grammaire_${n}.html"${n===current?' class="on" aria-current="page"':''}>${n}</a>`).join('');
}

function renderLesson(L){
  const goals=!L.goals?'':`<section class="goals">
      <h2>Objectifs</h2>
      <ol>${L.goals.map(g=>`<li><div class="jp">${jp(g.jp)}</div><div class="fr">${g.fr}</div></li>`).join('')}</ol>
    </section>`;
  const points=L.points.map((p,i)=>{
    const ex=p.ex.map(e=>`<li><div class="jp">${jp(e.jp)}</div><div class="fr">${e.fr}</div></li>`).join('');
    const drill=p.drill?`<div class="drill">
        <h4>${jp(p.drill.title)}</h4>
        <ol>${p.drill.items.map(d=>`<li>
          <div class="prompt jp">${jp(d.prompt)}</div>
          <details><summary>Voir la réponse</summary>
            ${d.q?`<div class="jp">${jp(d.q)}</div>`:''}
            <div class="jp ans">${jp(d.a)}</div>
            <div class="fr">${d.fr}</div>
          </details></li>`).join('')}</ol>
      </div>`:'';
    // un volet (accordéon) par point : le titre se déplie au clic
    return `<details class="point" id="p${i+1}">
        <summary><span class="num">${i+1}</span><span class="ttl">${jp(p.title)}</span></summary>
        <div class="body">
          <div class="struct">${p.struct.map(s=>`<div class="jp">${jp(s)}</div>`).join('')}</div>
          <p class="expl">${jp(p.expl)}</p>
          <h4>Exemples</h4>
          <ul class="ex">${ex}</ul>
          ${drill}
        </div>
      </details>`;
  }).join('');
  document.getElementById('lesson').innerHTML=goals+points;
  // lien direct vers un point (grammaire_16.html#p3) : on l'ouvre
  const target=location.hash&&document.querySelector(location.hash+'.point');
  if(target){target.open=true;target.scrollIntoView();}
}

renderChapters(LESSON.chapter);
renderLesson(LESSON);
