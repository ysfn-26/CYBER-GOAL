'use strict';
/* CYBER GOAL — sections : configuration, données, composants, pages, dialogues, événements, fond animé. */

/* ========== Configuration ========== */
const KEY='cybergoal.v1';           // même clé que la version précédente : les données sont reprises
const BACKUP=KEY+'.avant';          // copie prise avant une restauration ou un effacement
const ST=['Non commencé','En cours','Terminé'];
const PRIO={haute:'Haute',moyenne:'Moyenne',basse:'Basse'};
const OPS={depot:'Dépôt',depense:'Dépense',epargne:'Mise en épargne',retrait:'Retrait d’épargne'};
const CATS={
  cyber:['Cybersécurité',['Formations et certifications','Pratique des outils','Notions','Exercices']],
  ia:['Intelligence artificielle',['Apprentissage de l’IA','Formations et certifications','Projets pratiques']],
  etudes:['Études et concours ESATIC',['Concours ESATIC : cybersécurité','Concours ESATIC : intelligence artificielle','Cours','Formations']],
  memoire:['Mémoire et PowerPoint',['Rédaction du mémoire','Présentation PowerPoint']],
  sante:['Projet Santé',['Application de santé','Conception','Développement','Tests']],
  finances:['Finances et épargne',['Épargne','Dépenses','Dépôts']],
  perso:['Objectifs personnels',['Personnel']]
};
const ICONS={
  dashboard:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',objectifs:'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l9-9',
  cyber:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',ia:'M7 7h10v10H7zM10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3',
  etudes:'M2 9l10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5',memoire:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',sante:'M3 12h4l3-7 4 14 3-7h4',
  finances:'M3 7h18v13H3zM3 7l13-4v4M16 14h2',calendrier:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',bilan:'M5 21V10M12 21V3M19 21v-7',
  parametres:'M5 3h12l3 3v15H5zM8 3v6h8V3M8 21v-7h9v7'
};
const PAGES=[['dashboard','Dashboard'],['objectifs','Mes objectifs'],['cyber','Cybersécurité'],['ia','Intelligence artificielle'],['etudes','Études et concours ESATIC'],['memoire','Mémoire et PowerPoint'],['sante','Projet Santé'],['finances','Finances et épargne'],['calendrier','Calendrier'],['bilan','Bilan mensuel'],['parametres','Paramètres et sauvegarde']];
const REVIEW=[['wins','Mes accomplissements'],['fails','Mes échecs ou objectifs non atteints'],['issues','Mes difficultés'],['notes','Mes observations'],['progress','Mes progrès'],['next','Mes priorités du mois suivant']];

/* ========== Outils ========== */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const fr=s=>s?new Date(s+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'—';
const monthName=m=>new Date(m+'-15T12:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
const shift=(m,n)=>{const[y,mo]=m.split('-').map(Number);return iso(new Date(y,mo-1+n,1)).slice(0,7)};
const money=n=>esc(n.toLocaleString('fr-FR')+' '+db.currency);

/* ========== Données et sauvegarde ========== */
const blank=()=>({version:2,goals:[],events:[],money:[],reviews:{},activity:[],cats:{},currency:'FCFA',target:0,updated:0,exported:0,rain:true});
let db=blank(),storageOK=true;

/** Valide toute donnée lue (appareil ou fichier) et convertit l'ancienne version. */
function clean(d){
  if(!d||typeof d!=='object'||!Array.isArray(d.goals))throw new Error('format');
  const s=(v,n=300)=>typeof v==='string'?v.slice(0,n):'';
  const day=v=>/^\d{4}-\d\d-\d\d$/.test(v)?v:'';
  const id=v=>/^[\w-]{1,40}$/.test(v)?v:uid();
  const arr=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];
  const out=blank();
  for(const[k,v]of Object.entries(d.cats||{}))if(/^x-[\w-]{1,40}$/.test(k)&&s(v,60))out.cats[k]=s(v,60);
  const oldCat={acad:'etudes'},oldSub={notion:'Notions',formation:'Formations et certifications',certification:'Formations et certifications',exercice:'Exercices'};
  out.goals=arr(d.goals).map(g=>{
    const c=g.cat||oldCat[g.league]||g.league;
    return{id:id(g.id),title:s(g.title)||'Sans titre',desc:s(g.desc,3000),cat:Object.hasOwn(CATS,c)||Object.hasOwn(out.cats,c)?c:'perso',
      sub:s(g.sub,60)||(c==='cyber'&&oldSub[g.kind])||'',created:day(g.created)||today(),start:day(g.start),due:day(g.due),
      status:[0,1,2].includes(g.status)?g.status:0,priority:Object.hasOwn(PRIO,g.priority)?g.priority:'moyenne',
      tasks:arr(g.tasks).map(t=>({t:s(t.t),done:!!t.done})).filter(t=>t.t),notes:s(g.notes,3000),doneAt:day(g.doneAt)};
  });
  out.events=arr(d.events).map(e=>({id:id(e.id),title:s(e.title),date:day(e.date)}));
  const oldType={in:'depot',out:'depense'};
  out.money=arr(d.money).map(m=>{const t=oldType[m.type]||m.type;return{id:id(m.id),label:s(m.label),date:day(m.date),type:Object.hasOwn(OPS,t)?t:'depense',amount:Math.abs(Number(m.amount))||0}});
  for(const[k,r]of Object.entries(d.reviews||{}))if(/^\d{4}-\d\d$/.test(k)&&r)out.reviews[k]=Object.fromEntries(REVIEW.map(([f])=>[f,s(r[f],3000)]));
  out.activity=arr(d.activity).map(a=>({at:Number(a.at)||0,text:s(a.text)})).slice(0,100);
  if(!d.activity)out.activity=arr(d.history).filter(h=>!h.cancelled&&day(h.date)).map(h=>({at:+new Date(h.date+'T12:00'),text:'Terminé : '+s(h.title)})).reverse();
  out.currency=s(d.currency,8)||'FCFA';out.target=Math.max(0,Number(d.target)||0);
  out.updated=Number(d.updated)||0;out.exported=Number(d.exported)||0;out.rain=d.rain!==false;
  return out;
}
function load(){
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){try{const d=JSON.parse(raw);if(d.version!==2)localStorage.setItem(KEY+'.v1',raw);db=clean(d)}catch(e){localStorage.setItem(KEY+'.illisible',raw)}}
  }catch(e){storageOK=false}
}
function save(){
  db.updated=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(db));storageOK=true}catch(e){storageOK=false}
}
const stamp=t=>t?new Date(t).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'}):'jamais';
function showSaved(){
  $('#save').className=storageOK?'mute':'mute bad';
  $('#save').textContent=storageOK?'Dernière sauvegarde : '+stamp(db.updated):'⚠ Sauvegarde impossible : exportez vos données';
}
/** Enregistre puis redessine : statistiques et graphiques restent à jour. */
function commit(activity){
  if(activity){db.activity.unshift({at:Date.now(),text:activity});db.activity.length=Math.min(db.activity.length,100)}
  save();render();
}
function backup(){try{localStorage.setItem(BACKUP,JSON.stringify(db));return true}catch(e){return false}}

/* ========== Calculs ========== */
const count=(l,s)=>l.filter(g=>g.status===s).length;
const rate=l=>l.length?Math.round(count(l,2)/l.length*100):0;
const catName=k=>CATS[k]?.[0]??db.cats[k]??'Autre';
const allCats=()=>[...Object.keys(CATS),...Object.keys(db.cats)];
const isLate=g=>g.status<2&&g.due&&g.due<today();
const total=(type,month='')=>db.money.filter(m=>m.type===type&&m.date.startsWith(month)).reduce((a,m)=>a+m.amount,0);
const saved=()=>total('epargne')-total('retrait');
const available=()=>total('depot')-total('depense')-saved();
const savingStatus=()=>db.target&&saved()>=db.target?2:saved()>0?1:0;

/* ========== Composants ========== */
const ball=s=>`<svg class="ball s${s}" viewBox="0 0 48 48" role="img" aria-label="${ST[s]}"><title>${ST[s]}</title><use href="#b"/></svg>`;
const bar=p=>`<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
const head=(cmd,title,action='')=>`<div class="head"><div><div class="prompt">&gt; ${cmd}</div><h1>${title}</h1></div>${action}</div>`;
const newBtn=(cat='',due='')=>`<button class="pri" data-a="new" data-cat="${cat}" data-due="${due}">+ Nouvel objectif</button>`;
function donut(list){
  const C=2*Math.PI*52,colors=['var(--red)','var(--yel)','var(--neon)'];let off=0;
  const arcs=list.length?[0,1,2].map(s=>{const len=count(list,s)/list.length*C,a=`<circle r="52" cx="70" cy="70" fill="none" stroke="${colors[s]}" opacity="${[.65,.9,1][s]}" stroke-width="16" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len;return a}).join(''):'';
  return `<div class="row"><svg class="donut" viewBox="0 0 140 140" role="img" aria-label="${rate(list)} % terminés"><circle r="52" cx="70" cy="70" fill="none" stroke="#14211b" stroke-width="16"/>${arcs}<text x="70" y="78" text-anchor="middle">${rate(list)}%</text></svg>
  <div class="grow">${[0,1,2].map(s=>`<div class="line">${ball(s)}<span class="grow">${ST[s]}</span><b>${count(list,s)}</b></div>`).join('')}</div></div>`;
}
const statusBtn=g=>`<button class="st" data-a="cycle" data-id="${g.id}" title="${ST[g.status]} — toucher pour changer" aria-label="${esc(g.title)} : ${ST[g.status]}, changer le statut">${ball(g.status)}</button>`;
function goalCard(g){
  const done=g.tasks.filter(t=>t.done).length;
  return `<article class="card goal"><div class="row" style="flex-wrap:nowrap">${statusBtn(g)}<div class="grow"><h3>${esc(g.title)}</h3><span class="mute">${esc(catName(g.cat))}${g.sub?' · '+esc(g.sub):''}</span></div></div>
  <div class="row" style="margin:10px 0"><select class="grow" data-status="${g.id}" aria-label="Statut" style="width:auto">${ST.map((t,i)=>`<option value="${i}" ${g.status===i?'selected':''}>${t}</option>`).join('')}</select><span class="chip ${g.priority==='haute'?'hi':''}">Priorité ${PRIO[g.priority].toLowerCase()}</span>${isLate(g)?'<span class="chip late">En retard</span>':''}</div>
  ${g.desc?`<p class="pre">${esc(g.desc)}</p>`:''}
  <div class="mute">Créé : ${fr(g.created)} · Début : ${fr(g.start)} · Échéance : ${fr(g.due)}${g.status===2?' · Terminé : '+fr(g.doneAt):''}</div>
  ${g.tasks.length?bar(Math.round(done/g.tasks.length*100))+g.tasks.map((t,i)=>`<label class="task"><input type="checkbox" data-task="${g.id}" data-i="${i}" ${t.done?'checked':''}><span>${esc(t.t)}</span></label>`).join(''):''}
  ${g.notes?`<details><summary class="mute">Notes personnelles</summary><p class="pre">${esc(g.notes)}</p></details>`:''}
  <div class="row" style="margin-top:10px"><button data-a="edit" data-id="${g.id}">Modifier</button><button class="del" data-a="del" data-id="${g.id}">Supprimer</button></div></article>`;
}
const goalLine=g=>`<div class="line">${statusBtn(g)}<span class="grow">${esc(g.title)}<br><span class="mute">${esc(catName(g.cat))}</span></span><span class="chip ${isLate(g)?'late':''}">${fr(g.due)}</span></div>`;
const goalGrid=(l,cat)=>l.length?`<div class="grid">${l.map(goalCard).join('')}</div>`:`<div class="card"><p class="mute">Aucun objectif ici pour le moment.</p>${newBtn(cat)}</div>`;

/** Page d'une rubrique : progression puis objectifs groupés par sous-catégorie. */
function category(key){
  const list=db.goals.filter(g=>g.cat===key),subs=[...new Set(list.map(g=>g.sub||'Général'))];
  return head(key+' --status',esc(catName(key)),newBtn(key))+`<div class="card">${donut(list)}</div>`+
    (list.length?subs.map(s=>`<h2>${esc(s)}</h2>`+goalGrid(list.filter(g=>(g.sub||'Général')===s),key)).join(''):goalGrid([],key));
}

/* Graphiques financiers sur les 6 derniers mois */
function charts(){
  const months=[...Array(6)].map((_,i)=>shift(today().slice(0,7),i-5));
  const dep=months.map(m=>total('depot',m)),out=months.map(m=>total('depense',m));
  const cum=months.map(m=>db.money.filter(x=>x.date.slice(0,7)<=m).reduce((a,x)=>a+(x.type==='epargne'?x.amount:x.type==='retrait'?-x.amount:0),0));
  const X=i=>40+i*90,lab=months.map((m,i)=>`<text x="${X(i)}" y="175" text-anchor="middle">${m.slice(5)}/${m.slice(2,4)}</text>`).join('');
  const max=Math.max(1,...dep,...out),h=v=>v/max*135;
  const bars=months.map((m,i)=>`<rect x="${X(i)-22}" y="${155-h(dep[i])}" width="20" height="${h(dep[i])}" fill="#00ff66"><title>Dépôts : ${money(dep[i])}</title></rect><rect x="${X(i)+2}" y="${155-h(out[i])}" width="20" height="${h(out[i])}" fill="#ff5566"><title>Dépenses : ${money(out[i])}</title></rect>`).join('');
  const top=Math.max(1,db.target,...cum),Y=v=>155-Math.max(0,v)/top*135;
  return `<div class="grid"><div class="card"><h2>Dépôts (vert) et dépenses (rouge)</h2><svg class="chart" viewBox="0 0 530 185">${bars}<path d="M10 155H520" stroke="#1d2e25"/>${lab}</svg><div class="mute">Maximum mensuel : ${money(Math.max(...dep,...out))}</div></div>
  <div class="card"><h2>Progression de l’épargne</h2><svg class="chart" viewBox="0 0 530 185">${db.target?`<path d="M10 ${Y(db.target)}H520" stroke="#ffd23f" stroke-dasharray="6 6"/>`:''}<polyline points="${cum.map((v,i)=>X(i)+','+Y(v)).join(' ')}" fill="none" stroke="#00ff66" stroke-width="3"/>${cum.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#00ff66"><title>${money(v)}</title></circle>`).join('')}<path d="M10 155H520" stroke="#1d2e25"/>${lab}</svg><div class="mute">Épargne actuelle : ${money(saved())}${db.target?' · ligne jaune = objectif':''}</div></div></div>`;
}
const financeStats=items=>`<div class="score" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${items.map(([l,v])=>`<div><b style="font-size:1.2rem">${money(v)}</b><span class="mute">${l}</span></div>`).join('')}</div>`;

/* ========== Pages ========== */
let filter={s:'',c:'',p:'',q:''},calMonth=today().slice(0,7),calDay=today(),revMonth=today().slice(0,7);
const views={
dashboard(){
  const g=db.goals,late=g.filter(isLate).sort((a,b)=>a.due.localeCompare(b.due));
  const next=g.filter(x=>x.status<2&&x.due>=today()).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);
  const date=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return head('my_vision --aujourd’hui',date.charAt(0).toUpperCase()+date.slice(1),newBtn())+
  `<div class="score">${[[g.length,'Objectifs totaux'],[count(g,2),'Terminés'],[count(g,1),'En cours'],[count(g,0),'Non commencés'],[rate(g)+' %','Progression globale']].map(([n,l])=>`<div><b>${n}</b><span class="mute">${l}</span></div>`).join('')}</div>
  ${g.length?'':`<div class="card"><h2>Bienvenue</h2><p class="mute">Ajoutez votre premier objectif, ou chargez des exemples modifiables.</p><button data-a="demo">Charger des exemples</button></div>`}
  <div class="grid"><div class="card"><h2>Répartition des statuts</h2>${donut(g)}</div>
  <div class="card"><h2>Prochaines échéances</h2>${next.map(goalLine).join('')||'<p class="mute">Aucune échéance à venir.</p>'}</div>
  <div class="card"><h2>En retard (${late.length})</h2>${late.slice(0,5).map(goalLine).join('')||'<p class="mute">Aucun objectif en retard.</p>'}</div>
  <div class="card"><h2>Finances</h2><div class="line"><span class="grow">Solde disponible</span><b>${money(available())}</b></div><div class="line"><span class="grow">Dépenses du mois</span><b>${money(total('depense',today().slice(0,7)))}</b></div><div class="line">${ball(savingStatus())}<span class="grow">Épargne${db.target?' sur '+money(db.target):''}</span><b>${money(saved())}</b></div><p><a class="btn" href="#finances" style="text-decoration:none">Voir les finances</a></p></div>
  <div class="card"><h2>Activités récentes</h2>${db.activity.slice(0,6).map(a=>`<div class="line"><span class="grow">${esc(a.text)}</span><span class="mute">${new Date(a.at).toLocaleDateString('fr-FR')}</span></div>`).join('')||'<p class="mute">Aucune activité.</p>'}</div></div>`;
},
objectifs(){
  const opt=(o,sel,all)=>`<option value="">${all}</option>`+o.map(([k,v])=>`<option value="${k}" ${sel===k?'selected':''}>${esc(v)}</option>`).join('');
  return head('ls ./objectifs','Mes objectifs',newBtn())+`<div class="card row"><label class="grow">Recherche<input data-f="q" value="${esc(filter.q)}" placeholder="Titre…"></label><label>Statut<select data-f="s">${opt(ST.map((t,i)=>[String(i),t]),filter.s,'Tous')}</select></label><label>Catégorie<select data-f="c">${opt(allCats().map(k=>[k,catName(k)]),filter.c,'Toutes')}</select></label><label>Priorité<select data-f="p">${opt(Object.entries(PRIO),filter.p,'Toutes')}</select></label></div><div id="results">${results()}</div>`;
},
cyber:()=>category('cyber'),ia:()=>category('ia'),etudes:()=>category('etudes'),memoire:()=>category('memoire'),sante:()=>category('sante'),
finances(){
  const s=saved(),p=db.target?Math.min(100,Math.round(s/db.target*100)):0;
  const list=db.money.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const goals=db.goals.filter(g=>g.cat==='finances');
  return head('finances --solde','Finances et épargne',newBtn('finances'))+
  financeStats([['Dépôts',total('depot')],['Dépenses',total('depense')],['Économies',s],['Solde disponible',available()],['Objectif d’épargne',db.target],['Restant à économiser',Math.max(0,db.target-s)]])+
  `<div class="card"><div class="row">${ball(savingStatus())}<h2 class="grow" style="margin:0">Objectif d’épargne : ${p} %</h2></div>${bar(p)}<form id="targetform" class="row"><label class="grow">Montant visé<input name="target" type="number" min="0" step="any" inputmode="decimal" value="${db.target||''}"></label><label>Devise<input name="currency" maxlength="8" value="${esc(db.currency)}" style="width:90px"></label><button class="pri">Enregistrer</button></form></div>
  <form id="moneyform" class="card"><h2>Nouvelle opération</h2><div class="row"><label class="grow">Date<input type="date" name="date" required value="${today()}"></label><label class="grow">Type<select name="type">${Object.entries(OPS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label class="grow">Montant<input type="number" name="amount" min="0.01" step="any" required inputmode="decimal"></label></div><label>Description<input name="label" required maxlength="300"></label><button class="pri">Ajouter l’opération</button></form>
  ${charts()}<div class="card"><h2>Historique des transactions</h2>${list.map(m=>`<div class="line"><span class="grow">${esc(m.label)}<br><span class="mute">${fr(m.date)} · ${OPS[m.type]}</span></span><b>${m.type==='depense'?'−':m.type==='depot'?'+':''}${money(m.amount)}</b><button class="del" data-a="delm" data-id="${m.id}" aria-label="Supprimer ${esc(m.label)}">✕</button></div>`).join('')||'<p class="mute">Aucune opération.</p>'}</div>
  <h2>Objectifs financiers</h2>${goalGrid(goals,'finances')}`;
},
calendrier(){
  const[y,m]=calMonth.split('-').map(Number),start=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate();
  const on=d=>({g:db.goals.filter(g=>g.due===d),e:db.events.filter(e=>e.date===d)});
  let cells=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d=>`<span class="mute">${d}</span>`).join('')+'<span></span>'.repeat(start);
  for(let i=1;i<=n;i++){const d=calMonth+'-'+String(i).padStart(2,'0'),x=on(d);cells+=`<button class="${d===today()?'today':''}" data-a="day" data-v="${d}" aria-pressed="${d===calDay}" aria-label="${fr(d)}">${i}<span>${x.g.map(g=>ball(g.status)).join('')}${x.e.length?'📌':''}</span></button>`}
  const s=on(calDay);
  return head('cal --echeances','Calendrier',newBtn('',calDay))+`<div class="card"><div class="row" style="margin-bottom:12px"><button data-a="month" data-v="-1" aria-label="Mois précédent">‹</button><h2 class="grow" style="text-align:center;margin:0">${monthName(calMonth)}</h2><button data-a="month" data-v="1" aria-label="Mois suivant">›</button></div><div class="cal">${cells}</div></div>
  <div class="card"><h2>${fr(calDay)}</h2>${s.e.map(e=>`<div class="line"><span class="grow">📌 ${esc(e.title)}</span><button class="del" data-a="dele" data-id="${e.id}">Supprimer</button></div>`).join('')}${s.g.map(goalLine).join('')}${s.e.length||s.g.length?'':'<p class="mute">Rien de prévu.</p>'}
  <form id="eventform" class="row"><input class="grow" name="title" required maxlength="300" placeholder="Nouvel événement" aria-label="Nouvel événement" style="width:auto"><button>Ajouter</button></form></div>`;
},
bilan(){
  const r=db.reviews[revMonth]||{},done=db.goals.filter(g=>g.status===2&&g.doneAt.startsWith(revMonth));
  return head('nano bilan_'+revMonth+'.log','Bilan mensuel')+`<div class="card"><label>Mois<input type="month" data-rev value="${revMonth}"></label><b>${done.length} objectif(s) terminé(s) ce mois</b>${done.map(g=>`<div class="line">${ball(2)}<span>${esc(g.title)}</span></div>`).join('')}</div>
  <form id="revform" class="card">${REVIEW.map(([k,l])=>`<label>${l}<textarea name="${k}" rows="4" maxlength="3000">${esc(r[k])}</textarea></label>`).join('')}<div class="row"><button class="pri">Enregistrer le bilan</button><span class="mute">Le texte est aussi enregistré pendant la saisie.</span></div></form>
  <div class="card"><h2>Anciens bilans</h2>${Object.keys(db.reviews).sort().reverse().map(k=>`<div class="line"><button data-a="rev" data-v="${k}" class="grow">${monthName(k)}</button><button class="del" data-a="delr" data-v="${k}">Supprimer</button></div>`).join('')||'<p class="mute">Aucun bilan enregistré.</p>'}</div>`;
},
parametres(){
  let has=false;try{has=!!localStorage.getItem(BACKUP)}catch(e){}
  return head('backup --now','Paramètres et sauvegarde')+
  `<div class="card"><h2>Sauvegarde automatique</h2><p>Chaque modification est conservée dans ce navigateur, sur cet appareil.</p><p class="mute">Dernière sauvegarde : ${stamp(db.updated)}<br>Dernier export : ${stamp(db.exported)}</p></div>
  <div class="card"><h2>Export et restauration (JSON)</h2><div class="row"><button class="pri" data-a="export">Exporter toutes les données</button><button data-a="copy">Copier la sauvegarde</button><label class="btn" style="margin:0;color:var(--ink)">Importer une sauvegarde<input type="file" id="imp" accept=".json,application/json" hidden></label>${has?'<button data-a="undo">Revenir à l’état précédent</button>':''}</div><p id="msg" role="status"></p></div>
  <div class="card"><h2>Mes catégories</h2>${Object.entries(db.cats).map(([k,v])=>`<div class="line"><span class="grow">${esc(v)}</span><button class="del" data-a="delc" data-v="${k}">Supprimer</button></div>`).join('')}<form id="catform" class="row"><input class="grow" name="name" required maxlength="60" placeholder="Nouvelle catégorie" aria-label="Nouvelle catégorie" style="width:auto"><button>Ajouter</button></form></div>
  <div class="card"><h2>Affichage</h2><label class="task"><input type="checkbox" id="rainbox" ${db.rain?'checked':''}><span>Pluie de code en arrière-plan</span></label></div>
  <div class="card"><h2>Effacer</h2><button class="del" data-a="wipe">Effacer toutes les données</button></div>`;
}};
function results(){
  const q=filter.q.toLowerCase();
  const l=db.goals.filter(g=>(filter.s===''||g.status==filter.s)&&(!filter.c||g.cat===filter.c)&&(!filter.p||g.priority===filter.p)&&g.title.toLowerCase().includes(q));
  return l.length||!db.goals.length?goalGrid(l,''):'<p class="mute">Aucun objectif avec ces filtres.</p>';
}

/* ========== Rendu et navigation ========== */
let page='';
function render(){
  const h=location.hash.slice(1),p=Object.hasOwn(views,h)?h:'dashboard',changed=p!==page,y=scrollY;page=p;
  $('#nav').innerHTML=PAGES.map(([k,v])=>`<a href="#${k}" ${k===p?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>${v}</a>`).join('');
  $('#main').innerHTML=views[p]();
  scrollTo(0,changed?0:y);showSaved();setRain();
}
function menu(open){document.body.classList.toggle('menu',open);$('#burger').setAttribute('aria-expanded',open)}

/* ========== Objectifs : actions ========== */
let toastTimer;
function toast(title){
  const t=$('#toast');t.innerHTML=`${ball(2)}<div><b style="color:var(--neon)">GOAL ! Objectif atteint</b><br><span class="mute">${esc(title)}</span></div>`;
  t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),3500);
}
/** Seul point de changement de statut : la notification n'apparaît qu'au passage réel à « Terminé ». */
function setStatus(g,s){
  if(g.status===s)return;
  g.status=s;g.doneAt=s===2?today():'';
  if(s===1&&!g.start)g.start=today();
  commit(ST[s]+' : '+g.title);if(s===2)toast(g.title);
}

/* ========== Dialogues ========== */
const dlg=$('#dlg');
function ask(text,yes,fn){
  dlg.innerHTML=`<p>${esc(text)}</p><div class="row"><button class="pri" id="ok">${yes}</button><button id="no">Annuler</button></div>`;
  dlg.showModal();$('#ok').onclick=()=>{dlg.close();fn()};$('#no').onclick=()=>dlg.close();
}
function goalForm(g,preset={}){
  const v=g||{title:'',desc:'',cat:preset.cat||'perso',sub:'',created:today(),start:'',due:preset.due||'',status:0,priority:'moyenne',tasks:[],notes:''};
  const opts=(list,sel)=>list.map(([k,t])=>`<option value="${k}" ${String(sel)===k?'selected':''}>${esc(t)}</option>`).join('');
  dlg.innerHTML=`<form id="goalform"><h2>${g?'Modifier l’objectif':'Nouvel objectif'}</h2>
  <label>Titre<input name="title" required maxlength="300" value="${esc(v.title)}"></label>
  <label>Description<textarea name="desc" rows="2" maxlength="3000">${esc(v.desc)}</textarea></label>
  <div class="row"><label class="grow">Catégorie<select name="cat">${opts(allCats().map(k=>[k,catName(k)]),v.cat)}</select></label><label class="grow">Sous-catégorie<input name="sub" list="subs" maxlength="60" value="${esc(v.sub)}" placeholder="Choisir ou écrire"><datalist id="subs"></datalist></label></div>
  <div class="row"><label class="grow">Statut<select name="status">${opts(ST.map((t,i)=>[String(i),t]),v.status)}</select></label><label class="grow">Priorité<select name="priority">${opts(Object.entries(PRIO),v.priority)}</select></label></div>
  <div class="row"><label class="grow">Création<input type="date" name="created" value="${v.created}" required></label><label class="grow">Début<input type="date" name="start" value="${v.start}"></label><label class="grow">Échéance<input type="date" name="due" value="${v.due}"></label></div>
  <label>Sous-tâches (une par ligne)<textarea name="tasks" rows="3">${esc(v.tasks.map(t=>t.t).join('\n'))}</textarea></label>
  <label>Notes personnelles<textarea name="notes" rows="3" maxlength="3000">${esc(v.notes)}</textarea></label>
  <div class="row"><button class="pri">Enregistrer</button><button type="button" id="no">Annuler</button></div></form>`;
  const f=$('#goalform'),subs=()=>$('#subs').innerHTML=(CATS[f.cat.value]?.[1]||[]).map(s=>`<option value="${esc(s)}">`).join('');
  subs();f.cat.onchange=subs;$('#no').onclick=()=>dlg.close();
  f.onsubmit=e=>{e.preventDefault();
    const d=Object.fromEntries(new FormData(f));d.title=d.title.trim();if(!d.title)return;
    const status=+d.status;delete d.status;
    const used=new Set(),old=g?g.tasks:[];   // conserve les cases cochées, même avec des doublons
    d.tasks=d.tasks.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{const i=old.findIndex((o,i)=>o.t===t&&!used.has(i));if(i>=0)used.add(i);return{t,done:i>=0&&old[i].done}});
    const goal=g||{id:uid(),status:0,doneAt:''};Object.assign(goal,d);if(!g)db.goals.push(goal);
    dlg.close();
    if(goal.status!==status)setStatus(goal,status);else commit((g?'Modifié : ':'Créé : ')+goal.title);
  };
  dlg.showModal();
}

/* ========== Export / import ========== */
const say=t=>{const e=$('#msg');if(e)e.textContent=t};
async function exportData(){
  const before=db.exported;db.exported=Date.now();
  const filename='cyber-goal-'+today()+'.json',data=JSON.stringify(db,null,2);
  try{
    const dl=window.claude?.use?await window.claude.use('downloads'):null;
    if(dl)await dl.save({filename,data});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
    commit();say('Export demandé : '+filename+'. Vérifiez vos téléchargements.');
  }catch(e){db.exported=before;say('Export non enregistré. Réessayez ou utilisez « Copier la sauvegarde ».')}
}
function importData(file){
  file.text().then(t=>{const d=clean(JSON.parse(t));
    ask(`Remplacer les données actuelles par ce fichier (${d.goals.length} objectif(s), ${d.money.length} opération(s)) ?`,'Restaurer',()=>{
      if(!backup())return say('Restauration annulée : impossible de protéger les données actuelles.');
      db=d;commit('Sauvegarde importée');say('Données restaurées.');});
  }).catch(()=>say('Fichier refusé : sauvegarde non valide. Rien n’a été modifié.'));
}
function demo(){
  const d=n=>{const x=new Date();x.setDate(x.getDate()+n);return iso(x)};
  [['Maîtriser les commandes Linux','cyber','Pratique des outils',1,10,'haute'],['Préparer une certification cybersécurité','cyber','Formations et certifications',0,90,'moyenne'],['Apprendre les bases du machine learning','ia','Apprentissage de l’IA',0,45,'moyenne'],['Réviser pour le concours ESATIC','etudes','Concours ESATIC : cybersécurité',1,60,'haute'],['Rédiger le chapitre 1 du mémoire','memoire','Rédaction du mémoire',1,20,'haute'],['Préparer la présentation PowerPoint','memoire','Présentation PowerPoint',0,50,'moyenne'],['Maquette de l’application de santé','sante','Application de santé',0,30,'moyenne']]
  .forEach(([title,cat,sub,status,n,priority])=>db.goals.push({id:uid(),title,desc:'Exemple à modifier ou supprimer.',cat,sub,created:today(),start:status?today():'',due:d(n),status,priority,tasks:[],notes:'',doneAt:''}));
  commit('Exemples ajoutés');
}

/* ========== Événements ========== */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const{a,id,v}=b.dataset,g=db.goals.find(x=>x.id===id);
  if(a==='new')goalForm(null,b.dataset);
  else if(a==='edit'&&g)goalForm(g);
  else if(a==='cycle'&&g){
    // Retirer « Terminé » efface la date de réussite : on demande d'abord.
    if(g.status===2)ask(`Remettre « ${g.title} » à « Non commencé » ?`,'Confirmer',()=>setStatus(g,0));else setStatus(g,g.status+1);
  }
  else if(a==='del'&&g)ask(`Supprimer « ${g.title} » ?`,'Supprimer',()=>{db.goals=db.goals.filter(x=>x!==g);commit('Supprimé : '+g.title)});
  else if(a==='delm')ask('Supprimer cette opération ?','Supprimer',()=>{db.money=db.money.filter(x=>x.id!==id);commit('Opération supprimée')});
  else if(a==='dele')ask('Supprimer cet événement ?','Supprimer',()=>{db.events=db.events.filter(x=>x.id!==id);commit()});
  else if(a==='delr')ask(`Supprimer le bilan de ${monthName(v)} ?`,'Supprimer',()=>{delete db.reviews[v];commit()});
  else if(a==='delc')ask(`Supprimer la catégorie « ${db.cats[v]} » ? Ses objectifs iront dans « Objectifs personnels ».`,'Supprimer',()=>{db.goals.forEach(x=>{if(x.cat===v)x.cat='perso'});delete db.cats[v];commit()});
  else if(a==='wipe')ask('Effacer toutes les données ? Exportez-les d’abord si vous voulez les garder.','Tout effacer',()=>{if(!backup())return say('Effacement annulé : impossible de garder une copie.');db=blank();commit()});
  else if(a==='undo')ask('Revenir aux données d’avant la dernière restauration ou le dernier effacement ?','Confirmer',()=>{try{const d=clean(JSON.parse(localStorage.getItem(BACKUP)));backup();db=d;commit('État précédent rétabli')}catch(e){say('Copie illisible.')}});
  else if(a==='demo')demo();
  else if(a==='day'){calDay=v;render()}
  else if(a==='month'){calMonth=shift(calMonth,+v);calDay=calMonth+'-01';render()}
  else if(a==='rev'){revMonth=v;render();scrollTo(0,0)}
  else if(a==='export')exportData();
  else if(a==='copy')navigator.clipboard?.writeText(JSON.stringify(db)).then(()=>say('Copié. Collez dans un fichier .json.')).catch(()=>say('Copie refusée par le navigateur.'));
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.status){const g=db.goals.find(x=>x.id===t.dataset.status);if(g)setStatus(g,+t.value)}
  else if(t.dataset.task){const g=db.goals.find(x=>x.id===t.dataset.task);if(g){g.tasks[+t.dataset.i].done=t.checked;commit()}}
  else if(t.dataset.f&&t.dataset.f!=='q'){filter[t.dataset.f]=t.value;render()}
  else if('rev'in t.dataset&&t.value){revMonth=t.value;render()}
  else if(t.id==='rainbox'){db.rain=t.checked;commit()}
  else if(t.id==='imp'&&t.files[0]){importData(t.files[0]);t.value=''}
});
document.addEventListener('input',e=>{
  if(e.target.dataset.f==='q'){filter.q=e.target.value;$('#results').innerHTML=results()}
  const f=e.target.closest('#revform');           // bilan : enregistrement pendant la saisie
  if(f){db.reviews[revMonth]=Object.fromEntries(new FormData(f));save();showSaved()}
});
document.addEventListener('submit',e=>{
  const f=e.target;if(f.id==='goalform')return;e.preventDefault();
  const d=Object.fromEntries(new FormData(f));
  if(f.id==='moneyform'&&+d.amount>0&&d.label.trim()){
    const n=+d.amount;
    if(d.type==='retrait'&&n>saved())return ask('Ce retrait dépasse votre épargne. Il n’a pas été ajouté.','OK',()=>{});
    db.money.push({id:uid(),date:d.date,type:d.type,amount:n,label:d.label.trim()});commit(OPS[d.type]+' : '+d.label.trim());
  }
  else if(f.id==='targetform'){db.target=Math.max(0,+d.target||0);db.currency=d.currency.trim()||'FCFA';commit('Objectif d’épargne mis à jour')}
  else if(f.id==='eventform'&&d.title.trim()){db.events.push({id:uid(),title:d.title.trim(),date:calDay});commit()}
  else if(f.id==='revform'){db.reviews[revMonth]=d;commit('Bilan enregistré : '+monthName(revMonth))}
  else if(f.id==='catform'&&d.name.trim()){db.cats['x-'+uid()]=d.name.trim();commit()}
});
$('#burger').onclick=()=>menu(!document.body.classList.contains('menu'));
$('#veil').onclick=()=>menu(false);
$('#nav').addEventListener('click',()=>menu(false));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
addEventListener('hashchange',render);
addEventListener('storage',e=>{if(e.key===KEY){load();render()}});

/* ========== Pluie de code (arrière-plan) ========== */
const cv=$('#rain'),cx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
const CH='01ABCDEFabcdefxyz{}[]<>/\\|#$%&*+=;:',WORDS=['root@system','sudo access','chmod 755','encrypt()','127.0.0.1'];
let cols=[],raf=0,last=0;
const drop=top=>({y:top?-Math.random()*30:Math.random()*innerHeight/16,w:Math.random()<.06?WORDS[Math.random()*WORDS.length|0]:'',i:0,v:4+Math.random()*8,prev:-1});
function size(){cv.width=innerWidth;cv.height=innerHeight;cols=Array.from({length:Math.ceil(innerWidth/22)},()=>drop())}
function frame(t){
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.1,(t-last)/1000);if(dt<1/30)return;last=t;
  cx.globalCompositeOperation='destination-out';cx.fillStyle='rgba(0,0,0,.09)';cx.fillRect(0,0,cv.width,cv.height);
  cx.globalCompositeOperation='source-over';cx.font='14px monospace';
  cols.forEach((c,i)=>{
    c.y+=c.v*dt;const r=Math.floor(c.y);if(r===c.prev)return;c.prev=r;
    cx.fillStyle=Math.random()<.05?'#ecf7f0':'#00ff66';
    cx.fillText(c.w?c.w[c.i++%c.w.length]:CH[Math.random()*CH.length|0],i*22,r*16);
    if(r*16>cv.height+30)cols[i]=drop(true);
  });
}
function setRain(){
  const on=db.rain&&!still.matches;
  if(on&&!raf)raf=requestAnimationFrame(frame);
  if(!on){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,cv.width,cv.height)}
}
still.addEventListener('change',setRain);
addEventListener('resize',()=>{if(cv.width!==innerWidth||Math.abs(cv.height-innerHeight)>120)size()});

/* ========== Démarrage ========== */
load();size();render();
navigator.storage?.persist?.().catch(()=>{});
