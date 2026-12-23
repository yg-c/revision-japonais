/* Liste des chapitres disponibles, par rubrique : le seul endroit à modifier
   quand on crée une page grammaire_NN.html, vocabulaire_NN.html ou quiz_NN.html
   (penser aussi à ASSETS et VERSION dans sw.js).
   - Accueil : une tuile <a data-rubrique="grammaire"> ouvre le dernier chapitre de la liste ;
     son texte .desc[data-modele] est rempli avec {min} et {max}.
   - Vocabulaire : <nav data-chapitres="vocabulaire" data-courant="17"> reçoit un bouton par chapitre.
   - Grammaire : grammaire.js lit CHAPITRES.grammaire. */
const CHAPITRES={
  grammaire:[10,11,12,13,14,15,16,17],
  vocabulaire:[16,17],
  quiz:[17]
};

document.querySelectorAll('a[data-rubrique]').forEach(a=>{
  const r=a.dataset.rubrique,l=CHAPITRES[r],d=a.querySelector('.desc[data-modele]');
  a.href=`${r}_${l[l.length-1]}.html`;
  if(d)d.textContent=d.dataset.modele.replace('{min}',l[0]).replace('{max}',l[l.length-1]);
});
document.querySelectorAll('nav[data-chapitres]').forEach(nav=>{
  const r=nav.dataset.chapitres;
  nav.innerHTML=CHAPITRES[r].map(n=>
    `<a href="${r}_${n}.html"${n==nav.dataset.courant?' class="on" aria-current="page"':''}>Chapitre ${n}</a>`).join('');
});
