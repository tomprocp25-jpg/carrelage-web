'use strict';
{
const APP_VER='1.6.1';
/* ================= utilitaires ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const eur=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n||0);
const num=v=>{const x=parseFloat(String(v??'').replace(',','.').replace(/\s/g,''));return isFinite(x)?x:0};
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const fmtN=n=>String(r2(num(n))).replace('.',',');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>iso(new Date());
const pD=s=>new Date((s||today())+'T12:00:00');
const addDays=(s,n)=>{const d=pD(s);d.setDate(d.getDate()+Number(n||0));return iso(d)};
const frDate=s=>s?pD(s).toLocaleDateString('fr-FR'):'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const year=()=>new Date().getFullYear();
const oneLine=s=>String(s||'').replace(/\s*\n\s*/g,', ');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2600)};
function evalExpr(s){let i=0;const t=s.replace(/\s/g,'');
 const n=()=>{const m=t.slice(i).match(/^\d+(\.\d+)?/);if(!m)throw 0;i+=m[0].length;return+m[0]};
 const f=()=>{if(t[i]==='('){i++;const v=a();if(t[i++]!==')')throw 0;return v}if(t[i]==='-'){i++;return-f()}return n()};
 const m=()=>{let v=f();while(t[i]==='*'||t[i]==='/'){const o=t[i++],w=f();v=o==='*'?v*w:v/w}return v};
 const a=()=>{let v=m();while(t[i]==='+'||t[i]==='-'){const o=t[i++],w=m();v=o==='+'?v+w:v-w}return v};
 const v=a();if(i<t.length)throw 0;return v}
const calcExpr=v=>{const s=String(v).replace(/,/g,'.').replace(/[x×]/gi,'*');if(!/[+*/]|.-/.test(s))return v;try{const r=evalExpr(s);if(isFinite(r))return fmtN(r)}catch(e){}return v};
const waNum=t=>{let d=String(t||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.length===10&&d[0]==='0')d='33'+d.slice(1);return d};
const waLink=(tel,txt)=>`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(txt)}`;
const mapLink=a=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(oneLine(a));
const isApp=!!(window.Android&&window.Android.shareFile);
function shareText(t){if(isApp&&Android.shareText){Android.shareText(t);return}if(navigator.share){navigator.share({text:t}).catch(()=>{});return}openUrl(waLink('',t))}
function openUrl(u){if(isApp)Android.openUrl(u);else window.open(u,'_blank','noopener')}

/* ================= stockage ================= */
const IDB={db:null,
 open(){return new Promise((res,rej)=>{const r=indexedDB.open('carrelage',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('kv');d.createObjectStore('img')};r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
 tx(st,mode,fn){return new Promise((res,rej)=>{const t=this.db.transaction(st,mode),r=fn(t.objectStore(st));t.oncomplete=()=>res(r?r.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 get(st,k){return this.tx(st,'readonly',s=>s.get(k))},put(st,k,v){return this.tx(st,'readwrite',s=>s.put(v,k))},
 del(st,k){return this.tx(st,'readwrite',s=>s.delete(k))},keys(st){return this.tx(st,'readonly',s=>s.getAllKeys())},clear(st){return this.tx(st,'readwrite',s=>s.clear())}};
const memImg={};
async function imgGet(id){if(IDB.db)return IDB.get('img',id);return memImg[id]}
async function imgPut(id,v){if(IDB.db)return IDB.put('img',id,v);memImg[id]=v}
async function imgDel(id){if(IDB.db)return IDB.del('img',id);delete memImg[id]}

const M=(n,u,k)=>({n,u,k,pu:0});
const DEFAULT_CAT=[
 {d:'Dépose ancien revêtement et évacuation des gravats',u:'m²',p:20,t:10,h:0.35,comp:[]},
 {d:'Primaire d\'accrochage',u:'m²',p:3,t:10,h:0.03,comp:[M('Primaire d\'accrochage (bidon 5 L)','bidon',0.03)]},
 {d:'Bande périphérique et film polyane',u:'ml',p:2.5,t:10,h:0.02,comp:[M('Bande périphérique (rouleau 25 m)','rouleau',0.04),M('Film polyane (rouleau 50 m²)','rouleau',0.01)]},
 {d:'Chape liquide anhydrite, épaisseur 5 cm',u:'m²',p:25,t:10,h:0.1,comp:[M('Chape fluide anhydrite livrée','m³',0.05)]},
 {d:'Chape liquide ciment, épaisseur 5 cm',u:'m²',p:30,t:10,h:0.1,comp:[M('Chape fluide ciment livrée','m³',0.05)]},
 {d:'Chape traditionnelle ciment, épaisseur 5 cm',u:'m²',p:35,t:10,h:0.35,comp:[M('Ciment (sac 35 kg)','sac',0.5),M('Sable 0/4','t',0.08)]},
 {d:'Ponçage de chape anhydrite',u:'m²',p:4,t:10,h:0.08,comp:[]},
 {d:'Ragréage autolissant',u:'m²',p:15,t:10,h:0.1,comp:[M('Ragréage autolissant (sac 25 kg)','sac',0.18)]},
 {d:'Système d\'étanchéité sous carrelage (SPEC)',u:'m²',p:30,t:10,h:0.3,comp:[M('Système d\'étanchéité liquide (seau 7 kg)','seau',0.2),M('Bande d\'étanchéité','ml',0.5)]},
 {d:'Pose carrelage sol, collé (hors fourniture)',u:'m²',p:40,t:10,h:0.6,comp:[M('Colle C2 (sac 25 kg)','sac',0.2),M('Joint (sac 5 kg)','sac',0.1),M('Croisillons (sachet)','sachet',0.05)]},
 {d:'Pose carrelage grand format >= 60×60',u:'m²',p:55,t:10,h:0.8,comp:[M('Colle C2 S1 (sac 25 kg)','sac',0.28),M('Joint (sac 5 kg)','sac',0.06),M('Système de nivellement (sachet)','sachet',0.1)]},
 {d:'Pose faïence murale',u:'m²',p:45,t:10,h:0.8,comp:[M('Colle C2 (sac 25 kg)','sac',0.14),M('Joint (sac 5 kg)','sac',0.1)]},
 {d:'Pose de plinthes',u:'ml',p:12,t:10,h:0.15,comp:[M('Colle C2 (sac 25 kg)','sac',0.02),M('Joint (sac 5 kg)','sac',0.02)]},
 {d:'Fourniture carrelage (chutes comprises)',u:'m²',p:30,t:10,ch:true,h:0,comp:[M('Carrelage','m²',1)]},
 {d:'Joints et nettoyage de fin de chantier',u:'m²',p:5,t:10,h:0.1,comp:[]},
 {d:'Déplacement et installation de chantier',u:'forfait',p:60,t:10,h:1,comp:[]}];
let S={me:{},cat:clone(DEFAULT_CAT),seqD:0,seqF:0,clients:{},devis:{},factures:{},rdv:{},photos:{}};
let saveT;
function persist(now,silent){if(!silent){S.rev=(S.rev||0)+1;if(typeof scheduleSync==='function')scheduleSync()}clearTimeout(saveT);const run=()=>{const snap=clone(S);if(IDB.db)IDB.put('kv','state',snap).catch(e=>toast('Erreur d\'enregistrement : '+e));else try{localStorage.setItem('carrelage.state',JSON.stringify(snap))}catch(e){toast('Mémoire pleine')}};if(now)run();else saveT=setTimeout(run,400)}
window.appFlush=()=>persist(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){persist(true);autoBackup(false)}});

/* ================= calculs ================= */
const priced=l=>!l.k&&!(l.opt&&!l.inc);
function calc(X){const r=1-num(X.remise)/100,R={};let brut=0,ded=0,opt=0;
 for(const l of X.lines||[]){if(!priced(l)){if(l.opt&&!l.k)opt+=r2(num(l.q)*num(l.p));continue}const t=r2(num(l.q)*num(l.p)),k=X.franchise?0:num(l.t),o=R[k]=R[k]||{ls:0,nd:0};o.ls+=t;if(l.ded)ded+=t;else{brut+=t;o.nd+=t}}
 const tv={},bb={};let rem=0;
 for(const k in R){const o=R[k];o.ls=r2(o.ls);o.al=r2(o.nd*(1-r));o.base=r2(o.ls-o.al);o.tax=X.franchise?0:r2(o.base*num(k)/100);rem+=o.al;bb[k]=o.base;if(!X.franchise)tv[k]=o.tax}
 const base=r2(Object.values(R).reduce((a,o)=>a+o.base,0)),tva=r2(Object.values(tv).reduce((a,b)=>a+b,0)),ttc=r2(base+tva);
 return{ht:r2(brut),rem:r2(rem),ded:r2(ded),base,tv,bb,R,tva,ttc,ac:r2(ttc*num(X.acompte)/100),opt:r2(opt)}}
const hasComp=c=>!!((c.comp&&c.comp.length)||num(c.h)>0);
const matCost=c=>(c.comp||[]).reduce((a,m)=>a+num(m.k)*num(m.pu),0);
const costOf=c=>hasComp(c)?r2(matCost(c)+num(c.h)*num(S.me.tauxMO)):num(c.c);
const showM=()=>S.me.showMarge!==false;
function marge(X){let cost=0,has=false;for(const l of X.lines||[]){if(l.ded||!priced(l))continue;if(num(l.c)>0)has=true;cost+=num(l.q)*num(l.c)}const v=calc(X).base;return{has,cost:r2(cost),m:r2(v-cost),pct:v?(v-cost)/v*100:0}}
function bbOf(X,keep){const r=1-num(X.remise)/100,bb={};for(const l of X.lines||[]){if(!priced(l)||(keep&&!keep(l)))continue;const t=r2(num(l.q)*num(l.p)),b=l.ded?t:t*r,k=X.franchise?0:num(l.t);bb[k]=(bb[k]||0)+b}return bb}
const sumO=o=>Object.values(o).reduce((a,b)=>a+b,0);
const paid=F=>r2((F.paiements||[]).reduce((s,p)=>s+num(p.montant),0));
function fStat(F){if(F.type==='avoir')return'avoir';const t=calc(F).ttc,cr=credited(F),p=paid(F)+cr;if(cr>=t-0.005&&t>0)return'annulee';if(p>=t-0.005)return'payee';if(addDays(F.date,F.ech)<today())return'retard';return p>0?'partiel':'apayer'}
const FSTAT={apayer:'À payer',partiel:'Partiellement payée',payee:'Payée',retard:'En retard',annulee:'Annulée par avoir',avoir:'Avoir'};
const credited=F=>r2(Object.values(S.factures).filter(a=>a.type==='avoir'&&a.refId===F.id).reduce((s,a)=>s+calc(a).ttc,0));
const sgn=f=>f.type==='avoir'?-1:1;
const STAT={brouillon:'Brouillon',envoye:'Envoyé',accepte:'Accepté',refuse:'Refusé'};
const TYPES={chantier:'Chantier',visite:'Visite / métré',rdv:'Rendez-vous',autre:'Autre'};
const FTYPE={acompte:'Facture d\'acompte',solde:'Facture de solde',totale:'Facture',situation:'Situation de travaux',avoir:'Avoir'};
const cliName=id=>S.clients[id]?.nom||'';
const facturesOf=dvId=>Object.values(S.factures).filter(f=>f.devisId===dvId).sort((a,b)=>a.no.localeCompare(b.no));

/* ================= navigation ================= */
let V='agenda',stack=[];
const TITLES={agenda:'Accueil',devis:'Devis',edit:'Devis',factures:'Factures',fact:'Facture',clients:'Clients',client:'Client',reg:'Réglages'};
const ROOT={edit:'devis',fact:'factures',client:'clients'};
function show(v,mode){
 if(mode==='push')stack.push(V);else if(mode!=='back')stack=[];
 V=v;$$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
 $$('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===(ROOT[v]||v)));
 $('#back').style.display=stack.length?'inline-flex':'none';
 document.body.classList.toggle('editing',v==='edit');render();window.scrollTo(0,0)}
function render(){({agenda:renderAgenda,devis:renderDevisList,edit:renderEdit,factures:renderFactList,fact:renderFact,clients:renderClients,client:renderClient,reg:renderReg})[V]()}
function title(t){$('#ttl').textContent=t}
$$('.tabs button').forEach(b=>b.onclick=()=>{closeOv();show(b.dataset.v)});
function goBack(){if($('.ov.on')){closeOv();return true}if(stack.length){show(stack.pop(),'back');return true}if(V!=='agenda'){show('agenda');return true}return false}
$('#back').onclick=goBack;
window.appBack=()=>goBack();
function openOv(id){$('#'+id).classList.add('on')}
function closeOv(){const top=$$('.ov.on').at(-1);if(top)top.classList.remove('on');resetDel()}
$$('.ov').forEach(o=>o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]')){o.classList.remove('on');resetDel()}}));
function resetDel(){const d=$('#evDel');d.dataset.ok='';d.textContent='Supprimer'}
let askCb=null;
function ask(msg,ok='Confirmer',t='Confirmer'){return new Promise(res=>{$('#askT').textContent=t;$('#askM').textContent=msg;$('#askOk').textContent=ok;askCb=res;openOv('ovAsk')})}
$('#askOk').onclick=()=>{$('#ovAsk').classList.remove('on');askCb&&askCb(true);askCb=null};
$('#askNo').onclick=()=>{$('#ovAsk').classList.remove('on');askCb&&askCb(false);askCb=null};

/* ================= fichiers ================= */
function b64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function download(name,data,mime){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
async function shareFile(name,bytes,mime,text){
 if(isApp){Android.shareFile(name,b64(bytes),mime,text||'');return}
 try{const f=new File([bytes],name,{type:mime});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text});return}}catch(e){if(e.name==='AbortError')return}
 download(name,bytes,mime)}
function saveFile(name,bytes,mime){if(isApp){toast(Android.saveToDownloads(name,b64(bytes),mime));return}download(name,bytes,mime);toast('Fichier téléchargé')}
const safeName=s=>s.replace(/[\\/:*?"<>|]/g,'-');
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image illisible'))};im.src=u})}
function toJpeg(im,max,q){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}

/* ================= agenda ================= */
const monday=s=>{const d=pD(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
let wk=monday(today());
const evOn=day=>Object.values(S.rdv).filter(e=>e.date<=day&&(e.dateFin||e.date)>=day).sort((a,b)=>(a.h1||'99').localeCompare(b.h1||'99'));
function renderAgenda(){title('Accueil');renderHome();
 const a=pD(wk),b=pD(addDays(wk,6));
 $('#wkLbl').textContent=a.getMonth()===b.getMonth()?`${a.getDate()} – ${b.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}`:`${a.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} – ${b.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}`;
 let h='';
 for(let i=0;i<7;i++){const d=addDays(wk,i),evs=evOn(d),dd=pD(d);
  h+=`<div class="day${d===today()?' today':''}"><div class="dl"><b>${esc(dd.toLocaleDateString('fr-FR',{weekday:'short'}))}</b><span>${dd.getDate()}</span></div><div class="evs">${evs.map(e=>{
   const multi=e.dateFin&&e.dateFin>e.date,n=multi?Math.round((pD(e.dateFin)-pD(e.date))/864e5)+1:0,k=multi?Math.round((pD(d)-pD(e.date))/864e5)+1:0;
   return `<button class="ev t-${esc(e.type)}" data-ev="${esc(e.id)}"><span class="tm">${esc(e.h1||'—')}</span><span class="ti">${esc(e.titre||TYPES[e.type]||'')}${multi?` · jour ${k}/${n}`:''}</span><span class="su">${esc([cliName(e.clientId),oneLine(e.adr)].filter(Boolean).join(' · ')||TYPES[e.type])}</span></button>`}).join('')
  }<button class="addday" data-add="${d}">+ ${evs.length?'Autre':'Libre'}</button></div></div>`}
 $('#days').innerHTML=h}
$('#wPrev').onclick=()=>{wk=addDays(wk,-7);renderAgenda()};
$('#wNext').onclick=()=>{wk=addDays(wk,7);renderAgenda()};
$('#wToday').onclick=()=>{wk=monday(today());renderAgenda()};
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ev)openEv(S.rdv[b.dataset.ev]);else if(b.dataset.add)openEv(null,{date:b.dataset.add})});
$('#fabEv').onclick=()=>openEv(null,{date:wk<=today()&&today()<=addDays(wk,6)?today():wk});

let E=null;
const EVF=['titre','date','dateFin','h1','h2','adr','notes'];
function cliOptions(sel){return '<option value="">Aucun</option>'+Object.values(S.clients).sort((a,b)=>a.nom.localeCompare(b.nom)).map(c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${esc(c.nom)}</option>`).join('')+'<option value="__new">+ Nouveau client…</option>'}
function openEv(ev,pre={}){
 E=ev?clone(ev):{id:uid(),type:'chantier',titre:'',date:today(),dateFin:'',h1:'08:00',h2:'17:00',clientId:'',adr:'',devisId:'',notes:'',...pre};
 $('#evT').textContent=ev?'Modifier':'Nouveau';
 for(const k of EVF)$('#e_'+k).value=E[k]||'';
 $('#e_cli').innerHTML=cliOptions(E.clientId);
 $('#e_dv').innerHTML='<option value="">Aucun</option>'+Object.values(S.devis).sort((a,b)=>b.created-a.created).map(d=>`<option value="${esc(d.id)}"${d.id===E.devisId?' selected':''}>${esc(d.no)} · ${esc(cliName(d.clientId)||'sans client')}</option>`).join('');
 setType(E.type);$('#evDel').style.display=ev?'':'none';$('#evPt').style.display=E.devisId?'':'none';resetDel();evLinks();openOv('ovEv')}
function setType(t){E.type=t;$$('#evType button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
$('#evType').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;setType(b.dataset.t);if(b.dataset.t!=='chantier'&&$('#e_h2').value==='17:00'){$('#e_h1').value='09:00';$('#e_h2').value='10:00'}};
function readEv(){for(const k of EVF)E[k]=$('#e_'+k).value.trim();if(E.dateFin&&E.dateFin<=E.date)E.dateFin='';E.clientId=$('#e_cli').value==='__new'?E.clientId:$('#e_cli').value;E.devisId=$('#e_dv').value}
function evLinks(){readEv();const c=S.clients[E.clientId]||{},a=$('#evMap'),w=$('#evWa');a.style.display=E.adr?'':'none';a.href=mapLink(E.adr);w.style.display=c.tel?'':'none';
 w.href=waLink(c.tel,`Bonjour${c.nom?' '+c.nom:''}, je vous confirme notre rendez-vous (${(TYPES[E.type]||'').toLowerCase()}) le ${pD(E.date).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}${E.h1?' à '+E.h1.replace(':','h'):''}${E.adr?', '+oneLine(E.adr):''}. Cordialement,${S.me.nom?' '+S.me.nom:''}`)}
$('#evF').addEventListener('input',evLinks);
$('#e_cli').addEventListener('change',e=>{const v=e.target.value;
 if(v==='__new'){openCliForm(null,id=>{E.clientId=id;$('#e_cli').innerHTML=cliOptions(id);if(!$('#e_adr').value)$('#e_adr').value=oneLine(S.clients[id].adr);evLinks()});return}
 if(v&&!$('#e_adr').value)$('#e_adr').value=oneLine(S.clients[v]?.adr);evLinks()});
$('#evF').onsubmit=e=>{e.preventDefault();readEv();if(!E.date)return;S.rdv[E.id]=E;persist();$('#ovEv').classList.remove('on');wk=monday(E.date);render();toast('Enregistré dans l\'agenda')};
$('#evDel').onclick=function(){if(!this.dataset.ok){this.dataset.ok=1;this.textContent='Confirmer ?';return}delete S.rdv[E.id];persist();$('#ovEv').classList.remove('on');render();toast('Supprimé')};

/* ================= accueil : chiffres et relances ================= */
const daysSince=s=>s?Math.floor((pD(today())-pD(s))/864e5):9999;
function toRelance(){const out=[];
 for(const d of Object.values(S.devis))if(d.statut==='envoye'&&(d.relances||[]).length<2){const last=(d.relances||[]).at(-1)||d.envoyeAt||d.date;if(daysSince(last)>=7)out.push({k:'d',x:d,days:daysSince(d.envoyeAt||d.date)})}
 for(const f of Object.values(S.factures))if(fStat(f)==='retard'){const last=(f.relances||[]).at(-1);if(!last||daysSince(last)>=7)out.push({k:'f',x:f,days:daysSince(addDays(f.date,f.ech))})}
 return out.sort((a,b)=>b.days-a.days)}
function renderHome(){const m=today().slice(0,7),F=Object.values(S.factures),DV=Object.values(S.devis);
 const caM=F.filter(f=>f.date.startsWith(m)).reduce((s,f)=>s+sgn(f)*calc(f).base,0);
 const enc=F.reduce((s,f)=>s+(f.paiements||[]).filter(p=>(p.date||'').startsWith(m)).reduce((a,p)=>a+num(p.montant),0),0);
 const acc=DV.filter(d=>d.statut==='accepte'&&(d.acceptedAt||'').startsWith(m)),hasM=acc.some(d=>marge(d).has),mg=acc.reduce((s,d)=>s+marge(d).m,0);
 const late=F.filter(f=>fStat(f)==='retard'),lateAmt=late.reduce((s,f)=>s+calc(f).ttc-paid(f),0),R=toRelance();
 let h='';
 if(DV.length+F.length&&daysSince(S.lastBackup)>=7)h+=`<div class="banner"><span class="grow">${S.lastBackup?`Dernière sauvegarde il y a ${daysSince(S.lastBackup)} jours.`:'Aucune sauvegarde pour l\'instant.'} Protégez vos données.</span><button id="hBk">Sauvegarder</button></div>`;
 h+=renderOnboard();
 h+=`<div class="qa"><button class="go" data-qa="devis">+ Devis</button><button data-qa="rdv">+ Rendez-vous</button><button data-qa="client">+ Client</button></div>`;
 h+=renderToday();
 h+=`<div class="home"><button class="stat" data-go="factures"><b>${eur(caM)}</b><span>facturé HT ce mois-ci</span></button><button class="stat" data-go="factures"><b>${eur(enc)}</b><span>encaissé ce mois-ci</span></button><button class="stat${late.length?' alert':''}" data-go="factures"><b>${eur(lateAmt)}</b><span>${late.length} facture(s) en retard</span></button><button class="stat" data-go="devis"><b>${showM()&&hasM?eur(mg):'—'}</b><span>${showM()&&hasM?'marge des devis acceptés ce mois-ci':'marge du mois (indiquez vos coûts)'}</span></button></div>`;
 if(R.length)h+=`<div class="card"><h3>À relancer (${R.length})</h3>${R.map(r=>{const x=r.x,nm=r.k==='d'?cliName(x.clientId):x.client?.nom,n=(x.relances||[]).length;return `<div class="rl"><span><b>${esc(nm||'Client')}</b> · ${eur(r.k==='d'?calc(x).ttc:calc(x).ttc-paid(x))}</span><button data-rel="${r.k}:${esc(x.id)}">${n===0?'Relancer':n===1?'2e relance':r.k==='f'?'Dernière relance':'Relancer'}</button><span class="b">${r.k==='d'?`Devis ${esc(x.no)} envoyé il y a ${r.days} j`:`Facture ${esc(x.no)} en retard de ${r.days} j`}${n?` · ${n} relance(s) déjà faite(s)`:''}</span></div>`}).join('')}</div>`;
 $('#home').innerHTML=h;syncDaily()}
$('#home').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ob){if(b.dataset.ob==='x'){S.obDone=true;persist();renderHome()}else show('reg');return}if(b.dataset.tev){openEv(S.rdv[b.dataset.tev]);return}if(b.dataset.tdv){openDevis(b.dataset.tdv);return}if(b.dataset.rap){sendRappel(b.dataset.rap);return}if(b.dataset.qa){const q=b.dataset.qa;if(q==='devis'){show('devis');newDevisFlow()}else if(q==='rdv')openEv(null,{date:today()});else openCliForm(null,id=>openClient(id));return}if(b.id==='hBk'){show('reg');return}if(b.dataset.go){show(b.dataset.go);return}if(b.dataset.rel){const i=b.dataset.rel.indexOf(':');relancer(b.dataset.rel.slice(0,i),b.dataset.rel.slice(i+1))}});
function relancer(k,id){const x=k==='d'?S.devis[id]:S.factures[id];if(!x)return;const tel=k==='d'?S.clients[x.clientId]?.tel:x.client?.tel,n=(x.relances||[]).length,sig=`\nCordialement,${S.me.nom?'\n'+S.me.nom:''}${S.me.tel?' – '+S.me.tel:''}`;
 const du=eur(r2(calc(x).ttc-paid(x)-credited(x))),msg=k==='d'?(n===0?`Bonjour${cliName(x.clientId)?' '+cliName(x.clientId):''},\nJe me permets de revenir vers vous au sujet de mon devis n° ${x.no}${x.obj?' ('+x.obj+')':''} de ${eur(calc(x).ttc)} ${x.franchise?'net':'TTC'}, envoyé le ${frDate(x.envoyeAt||x.date)}. Avez-vous pu en prendre connaissance ? Je reste disponible pour en parler ou l'ajuster.${sig}`:`Bonjour${cliName(x.clientId)?' '+cliName(x.clientId):''},\nJe reviens une dernière fois vers vous pour mon devis n° ${x.no}${x.obj?' ('+x.obj+')':''}. Il reste valable jusqu'au ${frDate(addDays(x.date,x.valid))} ; si vous souhaitez le modifier ou si le projet est reporté, dites-le-moi simplement.${sig}`)
  :n===0?`Bonjour${x.client?.nom?' '+x.client.nom:''},\nSauf erreur de ma part, la facture n° ${x.no} du ${frDate(x.date)}, échue le ${frDate(addDays(x.date,x.ech))}, reste à régler pour ${du}.${S.me.iban?`\nIBAN : ${S.me.iban}`:''}\nSi le règlement est déjà parti, merci de ne pas tenir compte de ce message.${sig}`
  :n===1?`Bonjour${x.client?.nom?' '+x.client.nom:''},\nDeuxième relance : la facture n° ${x.no} du ${frDate(x.date)} (${du}) n'est toujours pas réglée malgré mon précédent message. Merci de procéder au règlement sous 8 jours.${S.me.iban?`\nIBAN : ${S.me.iban}`:''}${sig}`
  :`Bonjour${x.client?.nom?' '+x.client.nom:''},\nDernière relance avant mise en demeure : la facture n° ${x.no} du ${frDate(x.date)}, échue le ${frDate(addDays(x.date,x.ech))}, reste impayée pour ${du}. Sans règlement sous 8 jours, je serai contraint d'engager une procédure de recouvrement, avec application des pénalités de retard prévues${x.client?.pro?' et de l\'indemnité forfaitaire de 40 €':''}.${S.me.iban?`\nIBAN : ${S.me.iban}`:''}${sig}`;
 (x.relances=x.relances||[]).push(today());persist();openUrl(waLink(tel||'',msg));render();toast('Relance notée')}

/* ================= clients ================= */
let cliCb=null,cliEditId=null;
function openCliForm(c,cb){cliEditId=c?c.id:null;cliCb=cb||null;$('#cliT').textContent=c?'Modifier le client':'Nouveau client';
 for(const k of['nom','tel','mail','adr','notes','siren','tva'])$('#k_'+k).value=c?.[k]||'';$('#k_pro').checked=!!c?.pro;openOv('ovCli');$('#k_nom').focus()}
$('#cliF').onsubmit=e=>{e.preventDefault();const id=cliEditId||uid();const c=S.clients[id]||{id,created:Date.now()};
 for(const k of['nom','tel','mail','adr','notes','siren','tva'])c[k]=$('#k_'+k).value.trim();c.pro=$('#k_pro').checked;S.clients[id]=c;persist();
 $('#ovCli').classList.remove('on');const cb=cliCb;cliCb=null;if(cb)cb(id);else render();toast('Client enregistré')};
function renderClients(){title('Clients');const q=$('#qC').value.trim().toLowerCase();
 const L=Object.values(S.clients).filter(c=>!q||[c.nom,c.tel,c.adr,c.mail].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.nom.localeCompare(b.nom));
 $('#listC').innerHTML=L.length?L.map(c=>{const nd=Object.values(S.devis).filter(d=>d.clientId===c.id).length;
  return `<button class="it" data-id="${esc(c.id)}"><span class="a">${esc(c.nom)}</span><span class="tag">${nd} devis</span><span class="b" style="grid-column:1/-1">${esc([c.tel,oneLine(c.adr)].filter(Boolean).join(' · ')||'—')}</span></button>`}).join('')
  :`<div class="empty">${Object.keys(S.clients).length?'Aucun client ne correspond.':'Aucun client pour l\'instant.'}</div>`}
$('#qC').oninput=renderClients;
$('#listC').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openClient(b.dataset.id)};
$('#fabC').onclick=()=>openCliForm(null,id=>openClient(id));
let C=null;
function openClient(id){C=id;show('client',V==='client'?'back':'push')}
function renderClient(){const c=S.clients[C];if(!c){show('clients');return}title(c.nom);
 $('#cNom').textContent=c.nom;$('#cInfo').innerHTML=[c.pro?'Client professionnel':'',c.tel,c.mail,c.adr,c.notes].filter(Boolean).map(x=>esc(x).replace(/\n/g,'<br>')).join('<br>')||'Pas de coordonnées';
 const call=$('#cCall'),wa=$('#cWa'),mp=$('#cMap');call.style.display=wa.style.display=c.tel?'':'none';mp.style.display=c.adr?'':'none';
 call.href='tel:'+String(c.tel||'').replace(/\s/g,'');wa.href=waLink(c.tel,`Bonjour ${c.nom}, `);mp.href=mapLink(c.adr);
 const dv=Object.values(S.devis).filter(d=>d.clientId===C).sort((a,b)=>b.created-a.created);
 $('#cDv').innerHTML=dv.map(d=>`<button data-d="${esc(d.id)}"><span>${esc(d.no)}${d.obj?' · '+esc(d.obj):''}</span><span class="tag ${esc(d.statut)}">${eur(calc(d).ttc)}</span></button>`).join('')||'<p class="muted" style="margin:0">Aucun devis.</p>';
 const fa=Object.values(S.factures).filter(f=>f.clientId===C).sort((a,b)=>b.no.localeCompare(a.no));
 $('#cFa').innerHTML=fa.map(f=>`<button data-f="${esc(f.id)}"><span>${esc(f.no)}</span><span class="tag ${fStat(f)}">${eur(calc(f).ttc)} · ${FSTAT[fStat(f)]}</span></button>`).join('')||'<p class="muted" style="margin:0">Aucune facture.</p>';
 const ev=Object.values(S.rdv).filter(e=>e.clientId===C).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
 $('#cEv').innerHTML=ev.map(e=>`<button data-e="${esc(e.id)}"><span>${esc(frDate(e.date))} · ${esc(e.titre||TYPES[e.type])}</span><span class="muted">${esc(e.h1||'')}</span></button>`).join('')||'<p class="muted" style="margin:0">Aucun rendez-vous.</p>';
 const dvIds=new Set(dv.map(d=>d.id));renderThumbs('#cPh',Object.values(S.photos).filter(p=>p.clientId===C||dvIds.has(p.devisId)))}
$('#v-client').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.d)openDevis(b.dataset.d);else if(b.dataset.f)openFact(b.dataset.f);else if(b.dataset.e)openEv(S.rdv[b.dataset.e])});
$('#cEdit').onclick=()=>openCliForm(S.clients[C]);
$('#cRdv').onclick=()=>{const c=S.clients[C];openEv(null,{type:'visite',titre:'Visite / métré',h1:'09:00',h2:'10:00',clientId:C,adr:oneLine(c.adr)})};
$('#cDevis').onclick=()=>newDevisFlow(C);
$('#cDel').onclick=async()=>{const n=Object.values(S.devis).filter(d=>d.clientId===C).length+Object.values(S.factures).filter(f=>f.clientId===C).length;
 if(n){toast('Ce client a des devis ou des factures : impossible de le supprimer.');return}
 if(!await ask('Supprimer ce client ? Ses rendez-vous resteront dans l\'agenda.','Supprimer'))return;delete S.clients[C];persist();show('clients')};
/* sélection de client */
let pickCb=null;
function pickClient(cb){pickCb=cb;$('#qPick').value='';renderPick();openOv('ovPick')}
function renderPick(){const q=$('#qPick').value.trim().toLowerCase();const L=Object.values(S.clients).filter(c=>!q||[c.nom,c.tel,c.adr].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.nom.localeCompare(b.nom));
 $('#pickList').innerHTML=L.map(c=>`<button class="it" data-id="${esc(c.id)}"><span class="a">${esc(c.nom)}</span><span></span><span class="b">${esc([c.tel,oneLine(c.adr)].filter(Boolean).join(' · '))}</span></button>`).join('')||'<p class="empty">Aucun client enregistré.</p>'}
$('#qPick').oninput=renderPick;
$('#pickList').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;$('#ovPick').classList.remove('on');pickCb&&pickCb(b.dataset.id)};
$('#pickNew').onclick=()=>{$('#ovPick').classList.remove('on');openCliForm(null,id=>pickCb&&pickCb(id))};

/* ================= devis : liste ================= */
let filtD='tous';
function renderDevisList(){title('Devis');
 const L=Object.values(S.devis).sort((a,b)=>b.created-a.created);
 const wait=L.filter(d=>d.statut==='envoye'),m=today().slice(0,7),ok=L.filter(d=>d.statut==='accepte'&&(d.acceptedAt||d.date||'').slice(0,7)===m);
 $('#stWait').textContent=eur(wait.reduce((s,d)=>s+calc(d).ttc,0));$('#stWaitN').textContent=`${wait.length} devis en attente`;
 $('#stOk').textContent=eur(ok.reduce((s,d)=>s+calc(d).ttc,0));
 $('#chipsD').innerHTML=['tous',...Object.keys(STAT)].map(k=>`<button data-f="${k}" class="${filtD===k?'on':''}">${k==='tous'?'Tous':STAT[k]} (${k==='tous'?L.length:L.filter(d=>d.statut===k).length})</button>`).join('');
 const q=$('#qD').value.trim().toLowerCase();
 const F=L.filter(d=>(filtD==='tous'||d.statut===filtD)&&(!q||[d.no,d.obj,cliName(d.clientId),d.chantier].join(' ').toLowerCase().includes(q)));
 $('#listD').innerHTML=F.length?F.map(d=>`<button class="it" data-id="${esc(d.id)}"><span class="a">${esc(cliName(d.clientId)||'Client à choisir')}</span><span class="m">${eur(calc(d).ttc)}</span><span class="b">${esc(d.no)} · ${esc(frDate(d.date))}${d.obj?' · '+esc(d.obj):''}</span><span class="tag ${esc(d.statut)}">${esc(STAT[d.statut])}</span></button>`).join('')
  :`<div class="empty">${L.length?'Aucun devis ne correspond.':'Aucun devis pour l\'instant.<br>Pensez à remplir vos informations dans Réglages,<br>puis touchez « + Nouveau devis ».'}</div>`}
$('#qD').oninput=renderDevisList;
$('#chipsD').onclick=e=>{const b=e.target.closest('[data-f]');if(b){filtD=b.dataset.f;renderDevisList()}};
$('#listD').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openDevis(b.dataset.id)};
function newDevis(){S.seqD++;const D={id:uid(),no:`D-${year()}-${String(S.seqD).padStart(3,'0')}`,date:today(),valid:30,statut:'brouillon',clientId:'',obj:'',chantier:'',lines:[],remise:0,acompte:30,franchise:false,
 cond:'Acompte à la signature, solde à la fin des travaux. Paiement par virement ou chèque.',notes:'',metre:{pieces:[],chute:10},created:Date.now()};S.devis[D.id]=D;persist();return D}
function startDevis(tid,cid){const D=newDevis(),t=tid&&S.tpl?.[tid];if(t){Object.assign(D,clone({obj:t.obj||'',lines:t.lines||[],cond:t.cond||D.cond,notes:t.notes||'',remise:t.remise||0,acompte:t.acompte??30,franchise:!!t.franchise,metre:t.metre||{pieces:[],chute:10},duree:t.duree||''}))}
 if(cid){D.clientId=cid;persist();openDevis(D.id);return}persist();openDevis(D.id);pickClient(id=>{D.clientId=id;persist();renderEdit()})}
let newCid=null;
function newDevisFlow(cid){newCid=cid||null;const T=Object.values(S.tpl||{});if(!T.length){startDevis(null,newCid);return}
 $('#tplList').innerHTML=`<button class="it" data-tpl=""><span class="a">Devis vierge</span><span></span></button>`+T.sort((a,b)=>a.nom.localeCompare(b.nom)).map(t=>`<div class="row" style="flex-wrap:nowrap"><button class="it grow" data-tpl="${esc(t.id)}"><span class="a">${esc(t.nom)}</span><span class="m">${eur(calc(t).ttc)}</span><span class="b">${(t.lines||[]).filter(priced).length} ligne(s)${t.obj?' · '+esc(t.obj):''}</span></button><button class="x" data-tdel="${esc(t.id)}" aria-label="Supprimer le modèle">✕</button></div>`).join('');openOv('ovNew')}
$('#tplList').addEventListener('click',async e=>{const d=e.target.closest('[data-tdel]');if(d){if(await ask('Supprimer ce modèle de devis ?','Supprimer')){delete S.tpl[d.dataset.tdel];persist();$('#ovNew').classList.remove('on');newDevisFlow(newCid)}return}
 const b=e.target.closest('[data-tpl]');if(!b)return;$('#ovNew').classList.remove('on');startDevis(b.dataset.tpl,newCid)});
$('#fabD').onclick=()=>newDevisFlow();
$('#eTpl').onclick=()=>{$('#tplNom').value=D.obj||'';openOv('ovTpl');$('#tplNom').focus()};
$('#tplF').onsubmit=e=>{e.preventDefault();const nom=$('#tplNom').value.trim();if(!nom)return;S.tpl=S.tpl||{};const ex=Object.values(S.tpl).find(t=>t.nom.toLowerCase()===nom.toLowerCase()),id=ex?.id||uid();
 S.tpl[id]={id,nom,obj:D.obj||'',lines:clone(D.lines).map(l=>{delete l.inc;return l}),cond:D.cond||'',notes:D.notes||'',remise:num(D.remise),acompte:num(D.acompte),franchise:!!D.franchise,metre:clone(D.metre||{pieces:[],chute:10}),duree:D.duree||''};
 persist();$('#ovTpl').classList.remove('on');toast(ex?'Modèle mis à jour : '+nom:'Modèle enregistré : '+nom)};

/* ================= devis : éditeur ================= */
let D=null;
function openDevis(id){D=S.devis[id];if(!D)return;show('edit','push')}
function renderEdit(){if(!D||!S.devis[D.id]){show('devis');return}title('Devis '+D.no);
 $('#eNo').textContent=D.no;$('#eStat').value=D.statut;
 $$('#v-edit [data-d]').forEach(e=>{const v=D[e.dataset.d];if(e.type==='checkbox')e.checked=!!v;else e.value=v??''});
 const c=S.clients[D.clientId];
 $('#eCli').innerHTML=c?`<div class="cli"><b>${esc(c.nom)}</b><span class="muted">${esc([c.tel,c.mail].filter(Boolean).join(' · '))}</span><span class="muted">${esc(oneLine(c.adr))}</span></div>`:'<p class="muted" style="margin:0">Aucun client choisi.</p>';
 $('#eCliCh').textContent=c?'Changer':'Choisir';
 renderMetre();renderLines('#linesD',D);renderTots('#totsD',D);renderEditPhotos();renderSig();renderEditFact();renderTemps();renderRecep();
 const mt=mTot();$('#sMet').textContent=mt.s?`${fmtN(mt.s)} m² · ${fmtN(mt.p)} ml`:'';$('#sMat').textContent=materials(D).length?`(${materials(D).length})`:'';$('#sFact').textContent=facturesOf(D.id).length?`${facturesOf(D.id).length} document(s)`:'';}
const persistD=()=>{D.updated=Date.now();persist()};
$('#eCliCh').onclick=()=>pickClient(id=>{D.clientId=id;persistD();renderEdit()});
$('#eStat').onchange=e=>{D.statut=e.target.value;if(D.statut==='accepte')D.acceptedAt=today();if(D.statut==='envoye'&&!D.envoyeAt)D.envoyeAt=today();persistD();toast('Statut : '+STAT[D.statut])};
$('#v-edit').addEventListener('input',e=>{const t=e.target;if(!t.dataset.d)return;D[t.dataset.d]=t.type==='checkbox'?t.checked:t.type==='number'?num(t.value):t.value;renderTots('#totsD',D);persistD()});
/* métré */
function mTot(){const P=D.metre?.pieces||[];let s=0,p=0;for(const x of P){const L=num(x.L),l=num(x.l);s+=L*l-num(x.ded);p+=2*(L+l)}return{s:r2(s),p:r2(p)}}
function renderMetre(){if(!D.metre)D.metre={pieces:[],chute:10};const P=D.metre.pieces;
 $('#mtRows').innerHTML=P.map((x,i)=>`<div class="mt"><label class="mn">Pièce<input data-mi="${i}" data-mf="n" value="${esc(x.n)}" placeholder="Séjour"></label><label>Long. (m)<input inputmode="decimal" data-mi="${i}" data-mf="L" value="${esc(x.L)}"></label><label>Larg. (m)<input inputmode="decimal" data-mi="${i}" data-mf="l" value="${esc(x.l)}"></label><label>À déduire m²<input inputmode="decimal" data-mi="${i}" data-mf="ded" value="${esc(x.ded)}"></label><button class="x" data-mdel="${i}" aria-label="Supprimer la pièce">✕</button></div>`).join('');
 $('#mtChute').value=D.metre.chute??10;mtTotals()}
function mtTotals(){const t=mTot(),ch=num(D.metre.chute);$('#mtTot').innerHTML=D.metre.pieces.length?`<span>Surface <b>${fmtN(t.s)} m²</b></span><span>Périmètre <b>${fmtN(t.p)} ml</b></span><span>Avec chutes <b>${fmtN(t.s*(1+ch/100))} m²</b></span>`:'<span class="muted">Ajoutez les pièces à carreler.</span>';$('#mtApply').style.display=D.metre.pieces.length?'':'none'}
$('#mtRows').addEventListener('input',e=>{const t=e.target;if(t.dataset.mf==null)return;D.metre.pieces[+t.dataset.mi][t.dataset.mf]=t.value;mtTotals();persistD()});
$('#mtRows').addEventListener('change',e=>{const t=e.target;if(t.dataset.mf&&t.dataset.mf!=='n'){const v=calcExpr(t.value);if(v!==t.value){t.value=v;D.metre.pieces[+t.dataset.mi][t.dataset.mf]=v;mtTotals();persistD()}}});
$('#mtRows').addEventListener('click',e=>{const b=e.target.closest('[data-mdel]');if(!b)return;D.metre.pieces.splice(+b.dataset.mdel,1);renderMetre();persistD()});
$('#mtAdd').onclick=()=>{D.metre.pieces.push({n:'',L:'',l:'',ded:''});renderMetre();persistD();$$('#mtRows [data-mf="n"]').at(-1)?.focus()};
$('#mtChute').oninput=e=>{D.metre.chute=num(e.target.value);mtTotals();persistD()};
function qtyFor(item){const t=mTot();if(!t.s)return 1;if(item.u==='m²')return r2(item.ch?t.s*(1+num(D.metre.chute)/100):t.s);if(item.u==='ml')return t.p;return 1}
$('#mtApply').onclick=()=>{let n=0;for(const l of D.lines){if(l.u==='m²'||l.u==='ml'){l.q=qtyFor(l);n++}}renderLines('#linesD',D);renderTots('#totsD',D);persistD();toast(n?`${n} ligne(s) mise(s) à jour`:'Aucune ligne en m² ou ml à mettre à jour')};
/* lignes (devis et factures) */
function secTotals(X){const out={};let cur=-1;(X.lines||[]).forEach((l,i)=>{if(l.k==='sec'){cur=i;out[i]=0}else if(cur>=0&&priced(l))out[cur]+=r2(num(l.q)*num(l.p))});return out}
const lnTools=(i,n)=>`<span class="tools"><button class="x" data-mv="${i}:-1" aria-label="Monter"${i?'':' disabled'}>↑</button><button class="x" data-mv="${i}:1" aria-label="Descendre"${i<n-1?'':' disabled'}>↓</button><button class="x" data-dup="${i}" aria-label="Dupliquer">⧉</button><button class="x" data-del="${i}" aria-label="Supprimer">✕</button></span>`;
function renderLines(host,X){const n=X.lines.length,st=secTotals(X),isD=host==='#linesD';
 $(host).innerHTML=n?X.lines.map((l,i)=>{
  if(l.k==='sec')return `<div class="ln sec"><div class="row" style="flex-wrap:nowrap"><input class="grow" data-i="${i}" data-f="d" value="${esc(l.d)}" placeholder="Titre de section (ex. Salle de bain)" aria-label="Titre de section">${lnTools(i,n)}</div><div class="lt"><span class="muted">Sous-total de la section</span><b class="num" data-st="${i}">${eur(st[i])}</b></div></div>`;
  if(l.k==='txt')return `<div class="ln txt"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><textarea rows="2" class="grow" data-i="${i}" data-f="d" placeholder="Texte libre : précisions, préparation du support, conditions particulières…" aria-label="Texte libre">${esc(l.d)}</textarea>${lnTools(i,n)}</div></div>`;
  return `<div class="ln${l.opt?' opt':''}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><textarea rows="2" data-i="${i}" data-f="d" aria-label="Désignation" class="grow">${esc(l.d)}</textarea>${lnTools(i,n)}</div>
  <div class="lg"><label>Qté<input data-i="${i}" data-f="q" value="${esc(fmtN(l.q))}"></label><label>Unité<input data-i="${i}" data-f="u" value="${esc(l.u)}" list="units" style="text-align:left"></label><label>Prix HT<input inputmode="decimal" data-i="${i}" data-f="p" value="${esc(fmtN(l.p))}"></label>${isD&&showM()?`<label>Coût HT<input inputmode="decimal" data-i="${i}" data-f="c" value="${esc(fmtN(l.c||0))}"></label>`:''}<label class="tvc"${X.franchise?' style="display:none"':''}>TVA<select data-i="${i}" data-f="t">${[20,10,5.5,0].map(v=>`<option value="${v}"${num(l.t)===v?' selected':''}>${fmtN(v)} %</option>`).join('')}</select></label></div>
  <div class="lt">${isD&&!l.ded?`<span class="row" style="gap:12px"><label class="chk sm"><input type="checkbox" data-i="${i}" data-f="opt"${l.opt?' checked':''}> Option</label>${l.opt?`<label class="chk sm"><input type="checkbox" data-i="${i}" data-f="inc"${l.inc?' checked':''}> Retenue</label>`:''}</span>`:'<span class="muted">Total HT</span>'}<b class="num" data-lt="${i}">${l.opt&&!l.inc?'option : ':''}${eur(num(l.q)*num(l.p))}</b></div></div>`}).join('')+'<datalist id="units"><option value="m²"><option value="ml"><option value="m³"><option value="u"><option value="h"><option value="jour"><option value="forfait"></datalist>'
  :'<p class="empty" style="padding:14px 0">Ajoutez vos prestations : chape, ragréage, pose…<br>Organisez-les par pièce avec « + Section ».</p>'}
function bindLines(host,get,totsHost){const el=$(host);
 const refresh=X=>{renderLines(host,X);renderTots(totsHost,X);persist()};
 el.addEventListener('input',e=>{const t=e.target,X=get();if(t.dataset.f==null)return;const l=X.lines[+t.dataset.i];
  if(t.type==='checkbox'){l[t.dataset.f]=t.checked;if(t.dataset.f==='opt'&&!t.checked)delete l.inc;refresh(X);return}
  l[t.dataset.f]=(t.dataset.f==='d'||t.dataset.f==='u')?t.value:num(t.value);
  const o=el.querySelector(`[data-lt="${t.dataset.i}"]`);if(o)o.textContent=(l.opt&&!l.inc?'option : ':'')+eur(num(l.q)*num(l.p));
  const st=secTotals(X);for(const k in st){const e2=el.querySelector(`[data-st="${k}"]`);if(e2)e2.textContent=eur(st[k])}
  renderTots(totsHost,X);persist()});
 el.addEventListener('change',e=>{const t=e.target,X=get();if(t.dataset.f!=='q')return;const v=calcExpr(t.value);if(v!==t.value){t.value=v;X.lines[+t.dataset.i].q=num(v);refresh(X)}});
 el.addEventListener('click',e=>{const X=get(),b=e.target.closest('[data-del],[data-mv],[data-dup]');if(!b)return;
  if(b.dataset.del!=null)X.lines.splice(+b.dataset.del,1);
  else if(b.dataset.dup!=null){const i=+b.dataset.dup;X.lines.splice(i+1,0,clone(X.lines[i]))}
  else{const[i,d]=b.dataset.mv.split(':').map(Number),j=i+d;if(j<0||j>=X.lines.length)return;[X.lines[i],X.lines[j]]=[X.lines[j],X.lines[i]]}
  refresh(X)})}
bindLines('#linesD',()=>D,'#totsD');bindLines('#linesF',()=>F,'#totsF');
function renderTots(host,X){const c=calc(X);let h=`<div><span>Total HT</span><span>${eur(c.ht)}</span></div>`;
 if(c.rem)h+=`<div><span>Remise ${fmtN(X.remise)} %</span><span>− ${eur(c.rem)}</span></div>`;
 if(c.ded)h+=`<div><span>Déjà facturé : acomptes, situations (HT)</span><span>${eur(c.ded)}</span></div>`;
 if(c.rem||c.ded)h+=`<div><span>Total HT net</span><span>${eur(c.base)}</span></div>`;
 if(!X.franchise)for(const k of Object.keys(c.tv).sort((a,b)=>a-b))h+=`<div><span>TVA ${fmtN(k)} %</span><span>${eur(c.tv[k])}</span></div>`;
 h+=`<div class="big"><span>${X.franchise?'Net à payer':'Total TTC'}</span><span>${eur(c.ttc)}</span></div>`;
 if(c.opt)h+=`<div class="ac"><span>Options proposées non incluses</span><span>${eur(c.opt)} HT</span></div>`;
 if(X===D&&num(X.acompte))h+=`<div class="ac"><span>Acompte ${fmtN(X.acompte)} % à la signature</span><span>${eur(c.ac)}</span></div>`;
 if(X===F){const p=paid(X);if(p)h+=`<div class="ac"><span>Déjà réglé</span><span>${eur(p)}</span></div><div><b>Reste à payer</b><b>${eur(Math.max(0,c.ttc-p))}</b></div>`}
 $(host).innerHTML=h;if(X===D){renderMarge();$('#eBarT').textContent=eur(c.ttc)}$$(host==='#totsD'?'#linesD .tvc':'#linesF .tvc').forEach(e=>e.style.display=X.franchise?'none':'')}
const CONT=['m³','m²','ml','m','t','kg','l','h'];
const roundUp=(q,u)=>CONT.includes(String(u||'').trim().toLowerCase())?Math.ceil(q*100-1e-6)/100:Math.ceil(q-1e-6);
function materials(X){const m={};for(const l of X.lines||[]){if(l.ded||!priced(l))continue;const comp=l.comp||S.cat.find(c=>c.d===l.d)?.comp;for(const x of comp||[]){if(!x.n)continue;const key=x.n+'|'+x.u,o=m[key]=m[key]||{n:x.n,u:x.u,q:0,pu:num(x.pu)};o.q+=num(l.q)*num(x.k)}}
 return Object.values(m).filter(o=>o.q>0.0001).map(o=>({...o,qa:roundUp(o.q,o.u)}))}
function renderMat(){const L=materials(D),card=$('#matCard');card.style.display=L.length?'':'none';if(!L.length)return;const tot=L.reduce((a,o)=>a+o.qa*o.pu,0);
 $('#matList').innerHTML=L.map(o=>`<div class="mat"><span>${esc(o.n)}</span><b>${esc(fmtN(o.qa))} ${esc(o.u)}</b>${o.pu?`<span class="b">${eur(o.pu)} / ${esc(o.u)}</span><span class="b" style="text-align:right">${eur(o.qa*o.pu)}</span>`:''}</div>`).join('')+(tot?`<div class="mat"><b>Achat estimé HT</b><b>${eur(tot)}</b></div>`:'')}
$('#matShare').onclick=()=>{const L=materials(D),c=S.clients[D.clientId];shareText(`Matériaux – chantier ${c?.nom||''}${D.obj?' ('+D.obj+')':''}${D.chantier?'\nAdresse : '+D.chantier:''}\n`+L.map(o=>`- ${fmtN(o.qa)} ${o.u} : ${o.n}`).join('\n')+(S.me.nom?`\n\n${S.me.nom}${S.me.tel?' – '+S.me.tel:''}`:''))};
function renderMarge(){renderMat();const el=$('#margeD');if(!showM()){el.innerHTML='';return}const g=marge(D);
 el.innerHTML=g.has?`<div class="mg${g.pct<20?' low':''}"><span>Marge (coût ${eur(g.cost)})</span><b>${eur(g.m)} · ${fmtN(g.pct)} %</b></div><p class="muted" style="margin:4px 0 0">Visible par vous seulement, jamais sur le PDF.</p>`:'<p class="muted" style="margin:8px 0 0">Indiquez le coût de vos prestations (dans les lignes ou dans Réglages) pour voir votre marge.</p>'}
const addKind=k=>{D.lines.push({k,d:''});renderLines('#linesD',D);persistD();$$('#linesD [data-f="d"]').at(-1)?.focus()};
$('#eSec').onclick=()=>addKind('sec');$('#eTxt').onclick=()=>addKind('txt');
$('#eLine').onclick=()=>{D.lines.push({d:'',q:1,u:'m²',p:0,t:D.lines.at(-1)?.t??10});renderLines('#linesD',D);renderTots('#totsD',D);persistD();$$('#linesD [data-f="d"]').at(-1)?.focus()};
$('#eCat').onclick=()=>{const t=mTot();$('#catHint').textContent=t.s?`Les quantités sont reprises du métré (${fmtN(t.s)} m², ${fmtN(t.p)} ml).`:'Touchez une prestation pour l\'ajouter.';
 $('#catList').innerHTML=S.cat.map((c,i)=>`<button class="cat" data-c="${i}"><span>${esc(c.d)}</span><span class="p">${eur(c.p)} / ${esc(c.u)}</span></button>`).join('')||'<p class="empty">Aucune prestation. Ajoutez-en dans Réglages.</p>';openOv('ovCat')};
$('#catList').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=S.cat[+b.dataset.c];D.lines.push({d:c.d,q:qtyFor(c),u:c.u,p:c.p,c:costOf(c),t:c.t,ch:!!c.ch,comp:clone(c.comp||[]),h:num(c.h)});renderLines('#linesD',D);renderTots('#totsD',D);persistD();toast('Ajouté : '+c.d)};
/* photos */
let phCtx=null,PH=null;
function renderThumbs(host,list){list.sort((a,b)=>(a.date||'').localeCompare(b.date||''));$(host).innerHTML=list.map(p=>`<button data-ph="${esc(p.id)}"><img src="${esc(p.thumb)}" alt=""><span>${esc({avant:'Avant',pendant:'Pendant',apres:'Après'}[p.tag]||'')}</span></button>`).join('')}
function renderEditPhotos(){const L=Object.values(S.photos).filter(p=>p.devisId===D.id);$('#sPh').textContent=L.length?`(${L.length})`:'';renderThumbs('#ePh',L);$('#ePhE').style.display=L.length?'none':''}
$('#ePhAdd').onclick=()=>{phCtx={devisId:D.id,clientId:D.clientId};$('#filePh').value='';$('#filePh').click()};
$('#filePh').onchange=async e=>{const files=[...e.target.files];if(!files.length||!phCtx)return;toast('Ajout des photos…');let n=0;
 const st=D?.statut==='accepte'||D?.statut==='envoye'?'pendant':'avant';
 for(const f of files){try{const im=await loadImg(f);const id=uid();await imgPut(id,toJpeg(im,1600,0.8));S.photos[id]={id,...phCtx,tag:st,note:'',date:new Date().toISOString(),thumb:toJpeg(im,320,0.7)};n++}catch(err){toast('Une photo n\'a pas pu être lue')}}
 persist();render();toast(n+' photo(s) ajoutée(s)')};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ph]');if(!b)return;PH=S.photos[b.dataset.ph];if(!PH)return;
 $('#phBig').src=PH.thumb;$('#phNote').value=PH.note||'';$('#phT').textContent=new Date(PH.date).toLocaleDateString('fr-FR');phTag();openOv('ovPh');const full=await imgGet(PH.id);if(full)$('#phBig').src=full});
function phTag(){$$('#phTag button').forEach(b=>b.classList.toggle('on',b.dataset.t===PH.tag))}
$('#phTag').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;PH.tag=b.dataset.t;phTag();persist();render()};
$('#phNote').oninput=e=>{PH.note=e.target.value;persist()};
$('#phDel').onclick=async()=>{if(!await ask('Supprimer cette photo ?','Supprimer'))return;await imgDel(PH.id);delete S.photos[PH.id];persist();$('#ovPh').classList.remove('on');render()};
$('#phShare').onclick=async()=>{const full=await imgGet(PH.id)||PH.thumb;const bin=atob(full.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);shareFile(`photo-chantier-${PH.id}.jpg`,u,'image/jpeg',PH.note||'')};
/* signature */
function renderSig(){const s=D.sign,r=D.remote;$('#eSig').innerHTML=s?`<div class="sig"><img src="${esc(s.img)}" alt="Signature"></div><p class="muted">Bon pour accord, ${esc(s.nom)}, le ${esc(frDate(s.date))}${s.remote?` · signé en ligne${s.at?' à '+esc(new Date(s.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})):''}`:''}</p><button id="sigDel" class="danger">Retirer la signature</button>`
 :`<p class="muted" style="margin:0 0 8px">Sur place : le client signe sur votre écran. À distance : il reçoit un lien et signe depuis chez lui. La signature apparaît sur le PDF.</p>${r?.status==='pending'?`<div class="mg"><span>Lien de signature envoyé le ${esc(frDate(r.at))}<br><span class="muted">En attente de la signature du client</span></span></div>`:''}
  <div class="acts" style="margin:8px 0 0"><button class="go" id="sigGo">Signer sur place</button><button id="sigRemote">${r?.status==='pending'?'Renvoyer le lien':'Signature à distance'}</button>${r?.status==='pending'?'<button id="sigCancel" class="danger wide">Annuler le lien</button>':''}</div>`}
const cv=$('#sigCv');let drawing=false,dirty=false,cx;
function sigSetup(){const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;cx=cv.getContext('2d');cx.scale(d,d);cx.fillStyle='#fff';cx.fillRect(0,0,r.width,r.height);cx.lineWidth=2.4;cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#111';dirty=false}
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{drawing=true;dirty=true;cv.setPointerCapture(e.pointerId);const[x,y]=pt(e);cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+.1,y+.1);cx.stroke()});
cv.addEventListener('pointermove',e=>{if(!drawing)return;const[x,y]=pt(e);cx.lineTo(x,y);cx.stroke()});
['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>drawing=false));
$('#eSig').addEventListener('click',async e=>{if(e.target.id==='sigRemote'){sendRemoteSign();return}if(e.target.id==='sigCancel'){cancelRemoteSign();return}if(e.target.id==='sigGo'){const c=S.clients[D.clientId];$('#sigNom').value=c?.nom||'';$('#sigTxt').textContent=`Devis n° ${D.no} – ${eur(calc(D).ttc)} ${D.franchise?'net':'TTC'}${D.obj?' – '+D.obj:''}. En signant, le client accepte ce devis.`;openOv('ovSign');requestAnimationFrame(sigSetup)}
 if(e.target.id==='sigDel'){if(await ask('Retirer la signature du client ?','Retirer')){delete D.sign;persistD();renderSig()}}});
$('#sigClr').onclick=sigSetup;
$('#sigOk').onclick=()=>{if(!dirty){toast('Le client doit signer dans le cadre');return}D.sign={img:cv.toDataURL('image/jpeg',0.8),nom:$('#sigNom').value.trim(),date:today()};D.statut='accepte';D.acceptedAt=today();persistD();$('#ovSign').classList.remove('on');renderEdit();toast('Devis signé et accepté')};
/* facturation depuis le devis */
function renderEditFact(){const L=facturesOf(D.id);$('#eFact').innerHTML=L.length?`<div class="links">${L.map(f=>`<button data-f="${esc(f.id)}"><span>${esc(f.no)} · ${esc(FTYPE[f.type])}</span><span class="tag ${fStat(f)}">${eur(calc(f).ttc)}</span></button>`).join('')}</div>`:'<p class="muted" style="margin:0">Aucune facture pour ce devis.</p>'}
$('#eFact').onclick=e=>{const b=e.target.closest('[data-f]');if(b)openFact(b.dataset.f)};
async function makeFacture(type,sit){
 if(!D.clientId){toast('Choisissez d\'abord le client du devis');return}
 if(!D.lines.length){toast('Le devis est vide');return}
 const ex=facturesOf(D.id);
 if((type==='solde'||type==='totale')&&ex.some(f=>f.type==='solde'||f.type==='totale')&&!await ask('Une facture de solde ou totale existe déjà pour ce devis. En créer une autre ?','Créer'))return;
 if(type==='totale'&&ex.some(f=>f.type==='acompte'||f.type==='situation')&&!await ask('Des acomptes ou situations ont déjà été facturés. Une facture de solde les déduirait automatiquement. Créer quand même une facture du montant total ?','Créer'))return;
 const c=calc(D),cl=S.clients[D.clientId]||{};
 const Fn={id:uid(),no:'',type,date:today(),ech:type==='acompte'?0:30,devisId:D.id,clientId:D.clientId,client:{nom:cl.nom||'',tel:cl.tel||'',mail:cl.mail||'',adr:cl.adr||'',pro:!!cl.pro,siren:cl.siren||'',tva:cl.tva||''},obj:D.obj,chantier:D.chantier,remise:0,franchise:D.franchise,lines:[],paiements:[],notes:'',created:Date.now()};
 if(type==='acompte'){const pct=num(D.acompte)||30,ks=Object.keys(c.bb);for(const k of ks)Fn.lines.push({d:`Acompte de ${fmtN(pct)} % sur le devis n° ${D.no}${D.obj?' ('+D.obj+')':''}${ks.length>1?` – part à ${fmtN(k)} % de TVA`:''}`,q:1,u:'forfait',p:r2(c.bb[k]*pct/100),t:num(k)})}
 else if(type==='situation'){const prev=ex.filter(f=>f.type==='situation'),a=sitAmounts();Fn.sit={n:prev.length+1,pcts:sit.pcts,ratio:a.ratio};Fn.remise=D.remise;
  D.lines.forEach((l,i)=>{if(l.k==='sec'){Fn.lines.push({k:'sec',d:l.d});return}if(!priced(l))return;const p=num(sit.pcts[i]);if(p>0)Fn.lines.push({d:`${l.d} – avancement ${fmtN(p)} %`,q:num(l.q)*p/100,u:l.u,p:l.p,t:l.t})});
  for(const A of prev)for(const[k,v]of Object.entries(bbOf(A,l=>!l.rs)))if(Math.abs(v)>0.004)Fn.lines.push({d:`Travaux déjà facturés – situation n° ${A.sit?.n||''} (facture n° ${A.no})`,q:1,u:'forfait',p:-r2(v),t:num(k),ded:true});
  const dr=a.ratio-a.prevRatio;if(dr>0)for(const A of ex.filter(f=>f.type==='acompte'))for(const[k,v]of Object.entries(calc(A).bb))if(Math.abs(v*dr)>0.004)Fn.lines.push({d:`Résorption de l'acompte (facture n° ${A.no}) au prorata de l'avancement : ${fmtN(dr*100)} %`,q:1,u:'forfait',p:-r2(v*dr),t:num(k),ded:true,rs:true})}
 else{Fn.lines=clone(D.lines).filter(l=>!(l.opt&&!l.inc)).map(l=>{if(l.opt){l.d='Option retenue : '+l.d;delete l.opt;delete l.inc}return l});Fn.remise=D.remise;if(type==='solde')for(const A of ex.filter(f=>f.type==='acompte'||f.type==='situation'))for(const[k,v]of Object.entries(calc(A).bb))if(Math.abs(v)>0.004)Fn.lines.push({d:`Déduction ${A.type==='acompte'?'de l\'acompte':'de la situation n° '+(A.sit?.n||'')} – facture n° ${A.no}`,q:1,u:'forfait',p:-r2(v),t:num(k),ded:true})}
 let fno;try{fno=await allocFactNo()}catch(e){toast('Connexion internet nécessaire pour numéroter la facture (numérotation commune à vos appareils)');return}Fn.no=`F-${year()}-${String(fno).padStart(3,'0')}`;S.factures[Fn.id]=Fn;persist();openFact(Fn.id);toast(FTYPE[type]+' '+Fn.no+' créée')}
let sitP=null;
$('#fSi').onclick=()=>{if(!D.clientId){toast('Choisissez d\'abord le client du devis');return}if(!D.lines.length){toast('Le devis est vide');return}
 const prev=facturesOf(D.id).filter(f=>f.type==='situation'),last=prev.at(-1);sitP=D.lines.map((l,i)=>num(last?.sit?.pcts?.[i]));
 $('#sitT').textContent=`Situation n° ${prev.length+1}`;$('#sitPct').value='';renderSit();openOv('ovSit')};
function sitAmounts(){const r=1-num(D.remise)/100,ex=facturesOf(D.id),sits=ex.filter(f=>f.type==='situation'),base=calc(D).base;let cum=0;D.lines.forEach((l,i)=>{if(priced(l))cum+=num(l.q)*num(l.p)*num(sitP[i])/100*r});
 const prev=sits.reduce((s,f)=>s+sumO(bbOf(f,l=>!l.rs)),0),ratio=base?cum/base:0,prevRatio=num(sits.at(-1)?.sit?.ratio),ac=ex.filter(f=>f.type==='acompte').reduce((s,f)=>s+calc(f).base,0),rs=Math.max(0,ratio-prevRatio)*ac;
 return{cum:r2(cum),prev:r2(prev),ratio,prevRatio,rs:r2(rs),net:r2(cum-prev-rs)}}
const sitLine=i=>{const l=D.lines[i],t=num(l.q)*num(l.p);return `${eur(t)} HT au devis · réalisé : ${eur(t*num(sitP[i])/100)}`};
function renderSit(){$('#sitRows').innerHTML=D.lines.map((l,i)=>l.k==='sec'?`<p class="sr" style="font-weight:700;margin:0">${esc(l.d)}</p>`:!priced(l)?'':`<div class="sr"><span>${esc(l.d||'Ligne '+(i+1))}</span><label class="row" style="gap:4px;flex-wrap:nowrap"><input inputmode="decimal" data-s="${i}" value="${fmtN(sitP[i])}" aria-label="Avancement en %">%</label><span class="b" data-sb="${i}">${sitLine(i)}</span></div>`).join('');sitTot()}
function sitTot(){const a=sitAmounts();$('#sitTot').innerHTML=`<div><span>Travaux réalisés, cumul HT</span><span>${eur(a.cum)}</span></div><div><span>Situations déjà facturées HT</span><span>- ${eur(a.prev)}</span></div>${a.rs?`<div><span>Résorption de l'acompte HT</span><span>- ${eur(a.rs)}</span></div>`:''}<div class="big"><span>Cette situation HT</span><span>${eur(a.net)}</span></div>`}
$('#sitRows').addEventListener('input',e=>{const t=e.target;if(t.dataset.s==null)return;const i=+t.dataset.s;sitP[i]=Math.min(100,Math.max(0,num(t.value)));$(`[data-sb="${i}"]`).textContent=sitLine(i);sitTot()});
$('#sitAll').onclick=()=>{sitP=D.lines.map(l=>priced(l)?100:0);renderSit()};
$('#sitSet').onclick=()=>{const v=Math.min(100,Math.max(0,num($('#sitPct').value)));sitP=D.lines.map(l=>priced(l)?v:0);renderSit()};
$('#sitOk').onclick=()=>{const a=sitAmounts();if(a.cum-a.prev<=0.005){toast('Aucun nouvel avancement à facturer');return}$('#ovSit').classList.remove('on');makeFacture('situation',{pcts:sitP.slice()})};
$('#fAc').onclick=()=>makeFacture('acompte');$('#fSo').onclick=()=>makeFacture('solde');$('#fTo').onclick=()=>makeFacture('totale');
/* actions devis */
const devisName=X=>safeName(`Devis ${X.no}${cliName(X.clientId)?' - '+cliName(X.clientId):''}.pdf`);
function devisMsg(X){const c=calc(X),cl=S.clients[X.clientId]||{};return `Bonjour${cl.nom?' '+cl.nom:''},\nVoici mon devis n° ${X.no}${X.obj?' pour : '+X.obj:''}.\nMontant : ${eur(c.ttc)} ${X.franchise?'net':'TTC'}${num(X.acompte)?` (acompte de ${eur(c.ac)} à la signature)`:''}.\nValable jusqu'au ${frDate(addDays(X.date,X.valid))}.\nCordialement,${S.me.nom?'\n'+S.me.nom:''}${S.me.tel?' – '+S.me.tel:''}`}
$('#ePdf').onclick=async()=>{await shareFile(devisName(D),buildPdf('devis',D),'application/pdf',devisMsg(D));if(D.statut==='brouillon'){D.statut='envoye';D.envoyeAt=today();$('#eStat').value='envoye';persistD()}};
$('#eBarSend').onclick=()=>$('#ePdf').click();$('#eBarPdf').onclick=()=>$('#eSave').click();
$('#eSave').onclick=()=>saveFile(devisName(D),buildPdf('devis',D),'application/pdf');
$('#eWa').onclick=()=>openUrl(waLink(S.clients[D.clientId]?.tel,devisMsg(D)));
$('#ePlan').onclick=()=>{const c=S.clients[D.clientId]||{};openEv(null,{type:'chantier',titre:D.obj||'Chantier',clientId:D.clientId,adr:D.chantier||oneLine(c.adr),devisId:D.id})};
$('#eDup').onclick=()=>{const N=newDevis();Object.assign(N,clone({...D,id:N.id,no:N.no,date:N.date,statut:'brouillon',created:N.created}));delete N.sign;delete N.acceptedAt;delete N.envoyeAt;delete N.relances;delete N.remote;persist();D=N;renderEdit();toast('Copie créée : '+N.no)};
$('#eDel').onclick=async()=>{if(facturesOf(D.id).length){toast('Ce devis a des factures : impossible de le supprimer.');return}
 if(!await ask(`Supprimer le devis ${D.no} et ses photos ?`,'Supprimer'))return;
 for(const p of Object.values(S.photos))if(p.devisId===D.id){await imgDel(p.id);delete S.photos[p.id]}
 delete S.devis[D.id];persist();D=null;stack=[];show('devis');toast('Devis supprimé')};

/* ================= v1.6 : accueil, recherche, démarrage ================= */
function renderOnboard(){const me=S.me,items=[[!!me.nom&&!!me.adr,'Nom et adresse de l\'entreprise'],[siren(me.siret).length===9,'SIRET'],[!!me.ass,'Assurance décennale'],[!!me.med,'Médiateur de la consommation'],[num(me.tauxMO)>0,'Coût horaire de main-d\'œuvre (pour les marges)'],[!!(user||S.acct),'Compte en ligne (sauvegarde et ordinateur)']];
 const ko=items.filter(x=>!x[0]).length;if(!ko||S.obDone)return '';
 return `<div class="card ob"><h3>Pour bien démarrer (${items.length-ko}/${items.length}) <button class="ghost" data-ob="x" aria-label="Masquer">✕</button></h3><ul>${items.map(([ok,t])=>`<li class="${ok?'ok':'ko'}">${ok?'✓':'○'} ${esc(t)}</li>`).join('')}</ul><button class="go" data-ob="go" style="width:100%;margin-top:8px">Compléter dans Réglages</button></div>`}
function telOf(e){return S.clients[e.clientId]?.tel||''}
function renderToday(){const t=today(),evs=evOn(t),tm=addDays(t,1),tomorrow=evOn(tm).filter(e=>telOf(e)&&e.rappel!==tm);
 let h='';if(evs.length)h+=`<div class="card"><h3>Aujourd'hui</h3><div class="today">${evs.map(e=>{const c=S.clients[e.clientId]||{},adr=e.adr||oneLine(c.adr);return `<div class="tev"><span class="tm">${esc(e.h1||'—')}</span><span><b>${esc(e.titre||TYPES[e.type])}</b>${c.nom?' · '+esc(c.nom):''}<br><span class="muted">${esc(adr)}</span></span><span class="acts2">${adr?`<a class="btn" href="${esc(mapLink(adr))}" target="_blank" rel="noopener">Itinéraire</a>`:''}${c.tel?`<a class="btn" href="tel:${esc(String(c.tel).replace(/\s/g,''))}">Appeler</a>`:''}<button data-tev="${esc(e.id)}">Ouvrir</button>${e.devisId&&S.devis[e.devisId]?`<button data-tdv="${esc(e.devisId)}">Devis</button>`:''}</span></div>`}).join('')}</div></div>`;
 if(tomorrow.length)h+=`<div class="card"><h3>Rappels à envoyer pour demain (${tomorrow.length})</h3>${tomorrow.map(e=>`<div class="rl"><span><b>${esc(cliName(e.clientId))}</b> · ${esc(e.h1||'')} ${esc(e.titre||TYPES[e.type])}</span><button data-rap="${esc(e.id)}">Envoyer</button><span class="b">${esc(oneLine(e.adr))}</span></div>`).join('')}</div>`;
 return h}
function sendRappel(id){const e=S.rdv[id];if(!e)return;const c=S.clients[e.clientId]||{},tm=addDays(today(),1);
 const msg=`Bonjour${c.nom?' '+c.nom:''}, petit rappel : je passe ${e.date===tm?'demain':'le '+frDate(e.date)} (${pD(e.date).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})})${e.h1?' à '+e.h1.replace(':','h'):''}${e.adr?', '+oneLine(e.adr):''} pour : ${(e.titre||TYPES[e.type]).toLowerCase()}. Merci de me prévenir en cas d'empêchement.${S.me.nom?'\n'+S.me.nom:''}${S.me.tel?' – '+S.me.tel:''}`;
 e.rappel=tm;persist();openUrl(waLink(c.tel,msg));render();toast('Rappel préparé')}
$('#hq').addEventListener('input',()=>{const q=$('#hq').value.trim().toLowerCase(),el=$('#hqRes');if(q.length<2){el.innerHTML='';return}
 const w=q.split(/\s+/),hit=t=>w.every(k=>t.toLowerCase().includes(k)),out=[];
 for(const c of Object.values(S.clients))if(hit([c.nom,c.tel,c.adr,c.mail].join(' ')))out.push(['c',c.id,c.nom,[c.tel,oneLine(c.adr)].filter(Boolean).join(' · ')]);
 for(const d of Object.values(S.devis))if(hit([d.no,d.obj,cliName(d.clientId),d.chantier].join(' ')))out.push(['d',d.id,`Devis ${d.no} · ${cliName(d.clientId)}`,`${d.obj||''} · ${eur(calc(d).ttc)}`]);
 for(const f of Object.values(S.factures))if(hit([f.no,f.obj,f.client?.nom].join(' ')))out.push(['f',f.id,`${f.no} · ${f.client?.nom||''}`,`${FTYPE[f.type]} · ${eur(calc(f).ttc)} · ${FSTAT[fStat(f)]}`]);
 el.innerHTML=out.slice(0,10).map(([k,id,a,b])=>`<button class="hr" data-hk="${k}" data-hid="${esc(id)}"><span><b>${esc(a)}</b></span><span>›</span><span class="b">${esc(b)}</span></button>`).join('')||'<p class="muted">Aucun résultat.</p>'});
$('#hqRes').addEventListener('click',e=>{const b=e.target.closest('[data-hk]');if(!b)return;const k=b.dataset.hk,id=b.dataset.hid;$('#hq').value='';$('#hqRes').innerHTML='';if(k==='c')openClient(id);else if(k==='d')openDevis(id);else openFact(id)});

/* ================= v1.6 : dictée rapide ================= */
const deacc=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const ROOMS=['salle de bains','salle de bain',"salle d'eau",'salle a manger','piece de vie','cuisine','sejour','salon','entree','couloir','degagement','chambre','wc','toilettes','terrasse','garage','buanderie','cellier','veranda','bureau','escalier','douche','balcon','sous-sol','cave','rez-de-chaussee','etage'];
const ALIAS=[[/faience/,['faience']],[/plinthe/,['plinthe']],[/ragreage/,['ragreage']],[/chape (liquide |fluide )?ciment/,['chape','ciment','liquide']],[/chape (liquide|fluide|anhydrite)/,['chape','anhydrite']],[/chape (traditionnelle|tradi|classique)|chape$/,['chape','traditionnelle']],[/etancheite|\bspec\b|\bsel\b/,['etancheite']],[/grand format|60 ?x ?60|120 ?x/,['grand','format']],[/depose/,['depose']],[/primaire/,['primaire']],[/poncage/,['poncage']],[/bande|polyane/,['bande']],[/nettoyage|joints/,['nettoyage']],[/deplacement/,['deplacement']],[/fourniture/,['fourniture']],[/carrelage|carreaux|\bsol\b|pose/,['carrelage','sol']]];
function matchCat(label){const L=deacc(label);for(const[re,keys]of ALIAS)if(re.test(L)){const i=S.cat.findIndex(c=>keys.every(k=>deacc(c.d).includes(k)));if(i>=0)return i}
 const words=L.split(/[^a-z0-9]+/).filter(w=>w.length>=4);let best=-1,bs=0;S.cat.forEach((c,i)=>{const d=deacc(c.d),sc=words.filter(w=>d.includes(w)).length;if(sc>bs){bs=sc;best=i}});return best}
function parseDictee(text){let t=' '+deacc(text)+' ';
 t=t.replace(/(\d),(\d)/g,'$1.$2').replace(/(\d+) virgule (\d+)/g,'$1.$2')
  .replace(/metres? carres?|m ?2\b|m²/g,' m2 ').replace(/metres? cubes?|m ?3\b|m³/g,' m3 ').replace(/metres? lineaires?|\bml\b|metres?\b/g,' ml ').replace(/(\d)\s*(heures?|h)\b/g,'$1 h ').replace(/\s+/g,' ');
 const out=[],re=/(\d+(?:\.\d+)?)\s*(m2|m3|ml|h|forfaits?|u|unites?|pieces?)?/g;let m,last=0,lastCat=-1;
 const pushRoom=lbl=>{for(const r of ROOMS){const i=lbl.indexOf(r);if(i>=0){out.push({k:'sec',d:r.charAt(0).toUpperCase()+r.slice(1).replace('sejour','séjour').replace('entree','entrée').replace('degagement','dégagement').replace('veranda','véranda').replace("salle d'eau","salle d'eau")});return(lbl.slice(0,i)+' '+lbl.slice(i+r.length))}}return lbl};
 while((m=re.exec(t))){let lbl=t.slice(last,m.index);last=re.lastIndex;lbl=pushRoom(lbl).replace(/[:;,.]|\bet\b|\bpuis\b|\ben\b|\bde\b|\bdu\b|\bdes\b|\ble\b|\bla\b|\bles\b/g,' ').replace(/\s+/g,' ').trim();
  const q=+m[1],u0=m[2]||'';let ci=lbl?matchCat(lbl):lastCat;if(ci<0&&!lbl)ci=matchCat('carrelage');
  const unit=u0==='m2'?'m²':u0==='m3'?'m³':u0==='ml'?'ml':u0==='h'?'h':u0.startsWith('forfait')?'forfait':u0?'u':(ci>=0?S.cat[ci].u:'m²');
  if(ci>=0){lastCat=ci;const c=S.cat[ci];out.push({ci,d:c.d,q,u:unit,p:c.p,said:lbl})}else out.push({ci:-1,d:lbl.charAt(0).toUpperCase()+lbl.slice(1),q,u:unit,p:0,said:lbl})}
 pushRoom(t.slice(last));
 return out.filter((x,i,a)=>!(x.k==='sec'&&(i===a.length-1||a[i+1].k==='sec')&&!a.slice(i+1).some(y=>!y.k)))}
let DP=[];
$('#eDict').onclick=()=>{$('#dictT').value='';$('#dictPrev').innerHTML='';$('#dictOk').style.display='none';const can=(isApp&&Android.dictate)||window.webkitSpeechRecognition||window.SpeechRecognition;$('#dictMic').style.display=can?'':'none';openOv('ovDict');$('#dictT').focus()};
$('#dictMic').onclick=()=>{if(isApp&&Android.dictate){Android.dictate();return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;const r=new SR();r.lang='fr-FR';r.interimResults=false;r.onresult=e=>window.onDictation(e.results[0][0].transcript);r.onerror=()=>toast('Micro indisponible');r.start();toast('Parlez maintenant…')};
window.onDictation=txt=>{if(!txt){toast('Rien entendu, réessayez');return}const ta=$('#dictT');ta.value=(ta.value?ta.value+' ':'')+txt;dictAnalyse()};
function dictAnalyse(){DP=parseDictee($('#dictT').value);
 $('#dictPrev').innerHTML=DP.length?DP.map((x,i)=>x.k==='sec'?`<div class="dp sec"><input type="checkbox" data-dp="${i}" checked><span>${esc(x.d)}</span></div>`
  :`<div class="dp"><input type="checkbox" data-dp="${i}" checked><span>${esc(x.d)}${x.ci<0?' <span class="tag">ligne libre</span>':''}</span><b class="num">${esc(fmtN(x.q))} ${esc(x.u)}</b><span class="b">${x.p?eur(x.p)+' / '+esc(x.u)+' · '+eur(x.q*x.p):'prix à compléter'}${x.said?' · compris : « '+esc(x.said)+' »':''}</span></div>`).join('')
  :'<p class="muted">Je n\'ai trouvé aucune quantité. Exemple : « faïence 14 m2 ».</p>';$('#dictOk').style.display=DP.some(x=>!x.k)?'':'none'}
$('#dictGo').onclick=dictAnalyse;
$('#dictOk').onclick=()=>{const keep=new Set($$('#dictPrev [data-dp]').filter(c=>c.checked).map(c=>+c.dataset.dp));let n=0;
 DP.forEach((x,i)=>{if(!keep.has(i))return;if(x.k==='sec'){D.lines.push({k:'sec',d:x.d});return}n++;if(x.ci>=0){const c=S.cat[x.ci];D.lines.push({d:c.d,q:x.q,u:x.u,p:c.p,c:costOf(c),t:c.t,ch:!!c.ch,comp:clone(c.comp||[]),h:num(c.h)})}else D.lines.push({d:x.d,q:x.q,u:x.u,p:0,t:D.lines.find(l=>!l.k)?.t??10})});
 $('#ovDict').classList.remove('on');renderLines('#linesD',D);renderTots('#totsD',D);persistD();toast(n+' ligne(s) ajoutée(s)')};

/* ================= v1.6 : temps passé ================= */
const tPrev=X=>r2((X.lines||[]).filter(priced).reduce((s,l)=>s+num(l.q)*num(l.h),0));
const tReal=X=>r2((X.temps||[]).reduce((s,t)=>s+num(t.h),0));
function renderTemps(){const p=tPrev(D),r=tReal(D),over=p&&r>p;$('#sTps').textContent=r||p?`${fmtN(r)} h / ${fmtN(p)} h prévues`:'';
 $('#eTps').innerHTML=`<div class="mg${over?' low':''}"><span>Réalisé <b>${fmtN(r)} h</b>${p?` sur <b>${fmtN(p)} h</b> prévues`:''}</span><b>${p?Math.round(r/p*100)+' %':''}</b></div>${p?`<div class="bar2${over?' over':''}"><i style="width:${Math.min(100,r/p*100).toFixed(0)}%"></i></div>`:'<p class="muted" style="margin:6px 0">Le temps prévu vient de la composition de vos prestations (Réglages).</p>'}
  ${over?`<p class="danger" style="margin:4px 0">Dépassement de ${fmtN(r-p)} h : pensez-y pour vos prochains prix.</p>`:''}
  ${(D.temps||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<div class="te"><span class="grow">${esc(frDate(t.date))}${t.note?' · '+esc(t.note):''}</span><b class="num">${esc(fmtN(t.h))} h</b><button class="x" data-tdel="${esc(t.id)}" aria-label="Supprimer">✕</button></div>`).join('')}
  <div class="row" style="margin-top:8px"><input type="date" id="tD" value="${today()}" style="width:auto;flex:1"><input id="tH" inputmode="decimal" placeholder="Heures" style="width:90px"></div>
  <div class="row" style="margin-top:6px"><button data-th="4">+ 4 h</button><button data-th="8">+ 8 h (journée)</button><button class="go grow" data-th="x">Ajouter</button></div>`}
function addTemps(dv,date,h,note){if(!(h>0))return false;(dv.temps=dv.temps||[]).push({id:uid(),date,h,note:note||''});return true}
$('#eTps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tdel){D.temps=(D.temps||[]).filter(t=>t.id!==b.dataset.tdel);persistD();renderTemps();return}
 if(b.dataset.th){const h=b.dataset.th==='x'?num($('#tH').value):num(b.dataset.th);if(addTemps(D,$('#tD').value||today(),h)){persistD();renderTemps();toast(fmtN(h)+' h ajoutée(s)')}else toast('Indiquez un nombre d\'heures')}});
$('#evPt').onclick=()=>{readEv();const dv=S.devis[E.devisId];if(!dv){toast('Liez d\'abord un devis à ce chantier');return}
 const [a,b]=[E.h1,E.h2].map(x=>{const[h,m]=(x||'0:0').split(':').map(Number);return h+m/60});let h=r2(Math.max(0,b-a));if(h>=7)h-=1;if(!h)h=8;
 const d=E.date<=today()&&today()<=(E.dateFin||E.date)?today():E.date;addTemps(dv,d,h,E.titre||'');persist();toast(`${fmtN(h)} h pointées sur le devis ${dv.no}`)};

/* ================= v1.6 : réception et rapport de fin de chantier ================= */
function makePad(cv){let x,draw=false,dirty=false;const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 const reset=()=>{const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;x=cv.getContext('2d');x.scale(d,d);x.fillStyle='#fff';x.fillRect(0,0,r.width,r.height);x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#111';dirty=false};
 cv.addEventListener('pointerdown',e=>{draw=true;dirty=true;cv.setPointerCapture(e.pointerId);const[a,b]=pt(e);x.beginPath();x.moveTo(a,b);x.lineTo(a+.1,b+.1);x.stroke()});
 cv.addEventListener('pointermove',e=>{if(!draw)return;const[a,b]=pt(e);x.lineTo(a,b);x.stroke()});['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>draw=false));
 return{reset,dirty:()=>dirty,data:()=>{const w=Math.min(600,cv.width),h=Math.round(cv.height*w/cv.width),c=document.createElement('canvas');c.width=w;c.height=h;const y=c.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,w,h);y.drawImage(cv,0,0,w,h);return c.toDataURL('image/jpeg',0.8)}}}
const recPad=makePad($('#recCv'));let REC=null;
function renderRecep(){const r=D.recep,el=$('#eRec'),avis=!!S.me.avisUrl;
 $('#sRec').textContent=r?`réception le ${frDate(r.date)}`:'';
 if(!r){el.innerHTML=`<p class="muted" style="margin:0 0 8px">Quand les travaux sont terminés : faites signer le procès-verbal de réception au client, puis envoyez-lui le rapport avec les photos.</p><button class="go" id="recGo" style="width:100%">Réception des travaux (procès-verbal)</button>`;return}
 const nr=(r.reserves||[]).length;
 el.innerHTML=`<div class="mg"><span>Réception le <b>${esc(frDate(r.date))}</b><br><span class="muted">${nr?`${nr} réserve(s)${r.levee?` · levées le ${esc(frDate(r.levee))}`:' · à lever'}`:'Sans réserve'} · signé par ${esc(r.sign?.nom||'')}</span></span></div>
  <div class="acts" style="margin:8px 0 0"><button class="go" id="recPdf">Envoyer le PV (PDF)</button><button class="go" id="recRap">Rapport de fin de chantier</button>${nr&&!r.levee?'<button id="recLev" class="wide">Réserves levées aujourd\'hui</button>':''}<button id="recDel" class="danger wide">Annuler la réception</button></div>`}
$('#eRec').addEventListener('click',async e=>{const id=e.target.id;
 if(id==='recGo'){const c=S.clients[D.clientId]||{};REC={date:today(),mode:'sans',reserves:[]};$('#recDate').value=REC.date;$('#recNom').value=c.nom||'';recMode('sans');openOv('ovRec');requestAnimationFrame(recPad.reset)}
 if(id==='recPdf')shareFile(safeName(`PV reception ${D.no}${cliName(D.clientId)?' - '+cliName(D.clientId):''}.pdf`),buildPV(D),'application/pdf',`Procès-verbal de réception des travaux – devis n° ${D.no}`);
 if(id==='recRap'){toast('Préparation du rapport…');const b=await buildRapport(D);shareFile(safeName(`Rapport fin de chantier ${D.no}${cliName(D.clientId)?' - '+cliName(D.clientId):''}.pdf`),b,'application/pdf',`Rapport de fin de chantier – ${D.obj||'devis n° '+D.no}`)}
 if(id==='recLev'){D.recep.levee=today();persistD();renderRecep();toast('Réserves levées')}
 if(id==='recDel'&&await ask('Annuler la réception enregistrée ?','Annuler la réception')){delete D.recep;persistD();renderRecep()}});
function recMode(m){REC.mode=m;$$('#recMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));renderRecRes()}
function renderRecRes(){$('#recRes').innerHTML=REC.mode==='avec'?REC.reserves.map((r,i)=>`<div class="rr"><input data-ri="${i}" data-rf="t" value="${esc(r.t)}" placeholder="Réserve (ex. joint à reprendre douche)"><input type="date" data-ri="${i}" data-rf="d" value="${esc(r.d)}" aria-label="Délai"><button class="x" data-rdel="${i}" aria-label="Retirer">✕</button></div>`).join('')+'<button id="recAdd">+ Réserve</button>':''}
$('#recMode').onclick=e=>{const b=e.target.closest('[data-m]');if(b){recMode(b.dataset.m);if(b.dataset.m==='avec'&&!REC.reserves.length){REC.reserves.push({t:'',d:addDays(today(),30)});renderRecRes()}}};
$('#recRes').addEventListener('input',e=>{const t=e.target;if(t.dataset.ri!=null)REC.reserves[+t.dataset.ri][t.dataset.rf]=t.value});
$('#recRes').addEventListener('click',e=>{if(e.target.id==='recAdd'){REC.reserves.push({t:'',d:addDays(today(),30)});renderRecRes()}const b=e.target.closest('[data-rdel]');if(b){REC.reserves.splice(+b.dataset.rdel,1);renderRecRes()}});
$('#recClr').onclick=()=>recPad.reset();
$('#recOk').onclick=()=>{if(!recPad.dirty()){toast('Le client doit signer dans le cadre');return}const res=REC.mode==='avec'?REC.reserves.filter(r=>r.t.trim()):[];
 D.recep={date:$('#recDate').value||today(),reserves:res,sign:{img:recPad.data(),nom:$('#recNom').value.trim()},at:new Date().toISOString()};persistD();$('#ovRec').classList.remove('on');renderEdit();toast('Réception enregistrée')};
function pdfHead(P,title,sub){const me=S.me,M=15,R=195,grey=[110,104,96];let y=14;
 if(me.logo){const rt=P.imgRatio(me.logo);let h=18,w=h/rt;if(w>50){w=50;h=w*rt}P.image(me.logo,M,y,w,h);y+=h+3}
 P.text(me.nom||'',M,y+5,{size:13,bold:true});y+=10;for(const l of[...String(me.adr||'').split('\n'),me.tel&&'Tél. '+me.tel,me.siret&&'SIRET '+me.siret].filter(Boolean)){P.text(l,M,y,{size:9,color:grey});y+=4.2}
 const tl=P.wrap(title,110,15,true);tl.forEach((t,i)=>P.text(t,R,20+i*6.5,{size:15,bold:true,color:[200,55,30],align:'right'}));if(sub)P.text(sub,R,22+tl.length*6.5,{size:9.5,align:'right'});return Math.max(y,30+tl.length*6.5)+6}
function pdfFoot(P){const me=S.me,n=P.pages.length,foot=[me.nom,me.siret&&'SIRET '+me.siret].filter(Boolean).join(' · ');P.pages.forEach((pg,i)=>{P.c=pg;if(foot)P.text(foot,105,289,{size:7.5,color:[110,104,96],align:'center'});if(n>1)P.text(`${i+1}/${n}`,195,289,{size:7.5,color:[110,104,96],align:'right'})})}
function buildPV(X){const P=new Pdf().page(),M=15,R=195,W=R-M,grey=[110,104,96],r=X.recep,cl=S.clients[X.clientId]||{},me=S.me;let y=pdfHead(P,'PROCÈS-VERBAL DE RÉCEPTION DES TRAVAUX',`Devis n° ${X.no}`);
 const para=(t,o={})=>{const ls=P.wrap(t,W,o.size||10,o.bold);ls.forEach(s=>{if(y>275){P.page();y=20}P.text(s,M,y,{size:o.size||10,bold:o.bold,color:o.color});y+=(o.size||10)*0.45});y+=2.5};
 para(`Entreprise : ${me.nom||''}${me.adr?', '+oneLine(me.adr):''}`);para(`Maître d'ouvrage (client) : ${cl.nom||''}${cl.adr?', '+oneLine(cl.adr):''}`);
 para(`Adresse des travaux : ${X.chantier||oneLine(cl.adr)||'—'}`);para(`Travaux : ${X.obj||'—'} (devis n° ${X.no} du ${frDate(X.date)})`);y+=2;
 para(`Après visite des travaux réalisés, le maître d'ouvrage déclare, à la date du ${frDate(r.date)} :`,{bold:true});
 if(!(r.reserves||[]).length)para('accepter la réception des travaux SANS RÉSERVE.',{bold:true});
 else{para('accepter la réception des travaux AVEC LES RÉSERVES suivantes :',{bold:true});r.reserves.forEach((x,i)=>para(`${i+1}. ${x.t}${x.d?` – à lever avant le ${frDate(x.d)}`:''}`));para('L\'entreprise s\'engage à lever ces réserves dans les délais indiqués.')}
 if(r.levee)para(`Réserves levées le ${frDate(r.levee)}.`,{bold:true});
 y+=2;para('La réception fait courir les garanties légales : garantie de parfait achèvement (1 an), garantie biennale de bon fonctionnement des équipements (2 ans) et garantie décennale (10 ans).',{size:9,color:grey});
 if(me.ass)para(`Assurance décennale de l'entreprise : ${me.ass}`,{size:9,color:grey});
 if(y+42>280){P.page();y=20}y+=4;const bw=(W-8)/2;
 P.rect(M,y,bw,36,{stroke:[180,175,168],dash:true});P.text('Pour l\'entreprise',M+3,y+5,{size:9,color:grey});P.text(me.nom||'',M+3,y+10,{size:9});
 P.rect(M+bw+8,y,bw,36,{stroke:[180,175,168],dash:true});P.text(`Le maître d'ouvrage – ${r.sign?.nom||''}, le ${frDate(r.date)}`,M+bw+11,y+5,{size:9,color:grey});
 if(r.sign?.img){const rt=P.imgRatio(r.sign.img);let h=24,w=h/rt;if(w>bw-6){w=bw-6;h=w*rt}P.image(r.sign.img,M+bw+11,y+8,w,h)}
 pdfFoot(P);return P.bytes()}
async function buildRapport(X){const P=new Pdf().page(),M=15,R=195,W=R-M,grey=[110,104,96],cl=S.clients[X.clientId]||{};let y=pdfHead(P,'RAPPORT DE FIN DE CHANTIER',X.recep?`Réception le ${frDate(X.recep.date)}`:frDate(today()));
 const txt=(t,o={})=>{P.wrap(t,W,o.size||10,o.bold).forEach(s=>{if(y>278){P.page();y=20}P.text(s,M,y,{size:o.size||10,bold:o.bold,color:o.color});y+=(o.size||10)*0.45});y+=1.5};
 txt(`Client : ${cl.nom||''}`,{bold:true});txt(`Chantier : ${X.chantier||oneLine(cl.adr)||'—'}`);txt(`Travaux : ${X.obj||'—'} (devis n° ${X.no})`);y+=3;
 txt('Travaux réalisés',{bold:true,size:11});let sec='';for(const l of X.lines){if(l.k==='sec'){sec=l.d;txt(l.d,{bold:true,size:9.5});continue}if(!priced(l))continue;txt(`• ${l.d} : ${fmtN(l.q)} ${l.u}`,{size:9.5})}
 const ph=Object.values(S.photos).filter(p=>p.devisId===X.id).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 for(const[tag,label]of[['avant','Avant les travaux'],['pendant','Pendant les travaux'],['apres','Travaux terminés']]){const L=ph.filter(p=>p.tag===tag).slice(0,6);if(!L.length)continue;
  y+=4;if(y>240){P.page();y=20}txt(label,{bold:true,size:11});const cw=(W-6)/2;let col=0,rowH=0;
  for(const p of L){const img=await imgGet(p.id)||p.thumb;let rt=P.imgRatio(img),w=cw,h=w*rt;if(h>80){h=80;w=h/rt}if(col===0&&y+h>280){P.page();y=20}
   P.image(img,M+col*(cw+6)+(cw-w)/2,y,w,h);if(p.note)P.text(p.note.slice(0,60),M+col*(cw+6),y+h+4,{size:8,color:grey});rowH=Math.max(rowH,h+(p.note?7:3));col++;if(col===2){col=0;y+=rowH+3;rowH=0}}
  if(col)y+=rowH+3}
 if(!ph.length){y+=3;txt('Aucune photo n\'a été prise pour ce chantier.',{color:grey,size:9})}
 if(X.recep){y+=4;txt(`Réception des travaux le ${frDate(X.recep.date)}${(X.recep.reserves||[]).length?` avec ${X.recep.reserves.length} réserve(s)${X.recep.levee?', levées le '+frDate(X.recep.levee):''}`:', sans réserve'}.`,{bold:true})}
 y+=2;txt('Conseils d\'entretien : nettoyez les sols carrelés à l\'eau claire additionnée d\'un détergent neutre ; évitez les produits acides sur les joints ciment. Pour une chape ou un carrelage neuf, attendez le temps de séchage indiqué avant d\'y installer des meubles lourds.',{size:9,color:grey});
 txt(`Merci pour votre confiance.${S.me.nom?' – '+S.me.nom:''}`,{size:10});
 pdfFoot(P);return P.bytes()}

/* ================= v1.6 : notification quotidienne (Android) ================= */
let dailyT;function syncDaily(){if(!(isApp&&Android.setDailySummary))return;clearTimeout(dailyT);dailyT=setTimeout(()=>{const out={},R=toRelance().length;
 for(let i=0;i<7;i++){const d=addDays(today(),i),ev=evOn(d),rap=evOn(addDays(d,1)).filter(e=>telOf(e)).length,parts=[];
  if(ev.length)parts.push(`${ev.length} rendez-vous : `+ev.slice(0,3).map(e=>`${e.h1||''} ${cliName(e.clientId)||e.titre||''}`.trim()).join(', '));
  if(i===0&&R)parts.push(`${R} relance(s) à faire`);if(rap)parts.push(`${rap} rappel(s) client à envoyer pour demain`);out[d]=parts.join(' · ')}
 try{Android.setDailySummary(JSON.stringify(out))}catch(e){}},1500)}

/* ================= import de clients (export Tolteck ou tout fichier Excel/CSV) ================= */
let CIMP=[];
$('#cImp').onclick=()=>{$('#fileCli').value='';$('#fileCli').click()};
function fmtAdr(a){a=String(a||'').trim().replace(/,\s*France\s*$/i,'');const m=a.match(/^(.*?),?\s*(\d{5}\s+[^,]+)$/);return m&&m[1]?m[1].trim()+'\n'+m[2].trim():a}
function mapClients(rows){
 const KC={type:/^type/i,civ:/civilit/i,pre:/pr[ée]nom/i,nom:/^nom$|^nom du client|^nom et pr[ée]nom/i,ent:/entreprise|soci[ée]t[ée]|raison sociale/i,fisc:/fiscal|siret|siren|tva/i,mail:/mail/i,tel:/t[ée]l[ée]?phone|^t[ée]l|portable|mobile/i,adr:/^adresse/i,cp:/code postal|^cp$/i,ville:/^ville|commune/i,notes:/^note|comment/i};
 let h=-1,best=0;for(let i=0;i<Math.min(20,rows.length);i++){const sc=Object.values(KC).filter(re=>rows[i].some(c=>re.test(String(c||'').trim()))).length;if(sc>best){best=sc;h=i}}
 if(h<0||best<2)return null;
 const head=rows[h].map(c=>String(c||'').trim()),col={};for(const k in KC)col[k]=head.findIndex(c=>KC[k].test(c)&&!(k!=='mail'&&/mail/i.test(c))&&!(k==='adr'&&/t[ée]l/i.test(c)));
 if(col.nom<0)col.nom=head.findIndex(c=>/^nom/i.test(c)&&!KC.ent.test(c));
 const out=[];
 for(const r of rows.slice(h+1)){const g=k=>col[k]>=0?String(r[col[k]]??'').trim():'';
  const pro=/entreprise|professionnel|soci/i.test(g('type'))||(!g('nom')&&!!g('ent'));
  const nom=(pro&&g('ent'))?g('ent'):[g('civ'),g('pre'),g('nom')].filter(Boolean).join(' ')||g('ent');if(!nom)continue;
  const list=(v,re)=>v.split(re).map(x=>x.trim()).filter(Boolean),mails=list(g('mail'),/[\n;,]+/),tels=list(g('tel'),/[\n;]+/),adrs=list(g('adr'),/\n+/);
  let adr=adrs.length?fmtAdr(adrs[0]):'';if(g('cp')||g('ville'))adr=(adr?adr+'\n':'')+[g('cp'),g('ville')].filter(Boolean).join(' ');
  const f=g('fisc').replace(/\s/g,''),fd=f.replace(/\D/g,'');
  const notes=[g('notes'),mails.length>1&&'Autres e-mails : '+mails.slice(1).join(', '),tels.length>1&&'Autres téléphones : '+tels.slice(1).join(', '),adrs.length>1&&'Autres adresses :\n'+adrs.slice(1).map(x=>x.replace(/,\s*France\s*$/i,'')).join('\n'),pro&&g('nom')&&'Contact : '+[g('civ'),g('pre'),g('nom')].filter(Boolean).join(' ')].filter(Boolean).join('\n');
  out.push({nom,pro,tel:tels[0]||'',mail:mails[0]||'',adr,notes,tva:/^[A-Z]{2}/i.test(f)?f.toUpperCase():'',siren:/^[A-Z]{2}/i.test(f)?fd.slice(-9):(fd.length>=9?fd.slice(0,9):'')})}
 return out}
$('#fileCli').onchange=async e=>{const f=e.target.files[0];if(!f)return;toast('Lecture du fichier…');let rows;
 try{const buf=await f.arrayBuffer(),u=new Uint8Array(buf);rows=(u[0]===0x50&&u[1]===0x4b)?await readXlsx(buf):parseCSV(decodeText(buf))}catch(err){toast('Fichier illisible. Utilisez un fichier .xlsx ou .csv.');return}
 const L=mapClients(rows.map(r=>r.map(c=>String(c??''))));if(!L||!L.length){toast('Aucun client reconnu dans ce fichier');return}
 const ex=new Set(Object.values(S.clients).map(c=>c.nom.trim().toLowerCase()));CIMP=L.map(c=>({...c,dup:ex.has(c.nom.trim().toLowerCase())}));
 const nNew=CIMP.filter(c=>!c.dup).length,nPro=CIMP.filter(c=>c.pro).length;
 $('#cimpInfo').textContent=`${CIMP.length} clients trouvés dans « ${f.name} » : ${nNew} nouveaux${CIMP.length-nNew?`, ${CIMP.length-nNew} déjà présents (ignorés)`:''}. Dont ${nPro} entreprise(s).`;
 $('#cimpList').innerHTML=CIMP.slice(0,30).map(c=>`<div class="it" style="cursor:default${c.dup?';opacity:.5':''}"><span class="a">${esc(c.nom)}</span><span class="tag">${c.dup?'déjà présent':c.pro?'entreprise':'particulier'}</span><span class="b" style="grid-column:1/-1">${esc([c.tel,c.mail,oneLine(c.adr)].filter(Boolean).join(' · ')||'—')}</span></div>`).join('')+(CIMP.length>30?`<p class="muted">… et ${CIMP.length-30} autres.</p>`:'');
 $('#cimpOk').textContent=`Importer ${nNew} client(s)`;$('#cimpOk').disabled=!nNew;openOv('ovCimp')};
$('#cimpOk').onclick=()=>{let n=0;for(const c of CIMP){if(c.dup)continue;const id=uid();const{dup,...rest}=c;S.clients[id]={id,...rest,created:Date.now()};n++}persist();$('#ovCimp').classList.remove('on');show('clients');toast(n+' clients importés')};

/* ================= factures ================= */
let filtF='tous',F=null;
function renderFactList(){title('Factures');renderChart();const L=Object.values(S.factures).sort((a,b)=>b.no.localeCompare(a.no)),m=today().slice(0,7),y=String(year());
 let due=0,late=0,nl=0,pm=0,fy=0;for(const f of L){const t=calc(f).ttc,p=paid(f)+credited(f),s=fStat(f);if(s==='avoir'){if(f.date.startsWith(y))fy-=t;continue}if(s!=='payee')due+=t-p;if(s==='retard'){late+=t-p;nl++}if(f.date.startsWith(y))fy+=t;for(const x of f.paiements||[])if((x.date||'').startsWith(m))pm+=num(x.montant)}
 $('#stDue').textContent=eur(due);$('#stLate').textContent=eur(late);$('#stLateN').textContent=nl?`${nl} facture(s) en retard`:'aucun retard';$('#stLateBox').classList.toggle('alert',nl>0);$('#stPaid').textContent=eur(pm);$('#stYear').textContent=eur(fy);$('#stYearN').textContent=`facturé en ${y} (TTC)`;
 $('#chipsF').innerHTML=['tous',...Object.keys(FSTAT)].map(k=>`<button data-f="${k}" class="${filtF===k?'on':''}">${k==='tous'?'Toutes':FSTAT[k]} (${k==='tous'?L.length:L.filter(f=>fStat(f)===k).length})</button>`).join('');
 const q=$('#qF').value.trim().toLowerCase(),R=L.filter(f=>(filtF==='tous'||fStat(f)===filtF)&&(!q||[f.no,f.obj,f.client?.nom].join(' ').toLowerCase().includes(q)));
 $('#listF').innerHTML=R.length?R.map(f=>{const s=fStat(f);return `<button class="it" data-id="${esc(f.id)}"><span class="a">${esc(f.client?.nom||'')}</span><span class="m">${eur(calc(f).ttc)}</span><span class="b">${esc(f.no)} · ${esc(FTYPE[f.type])} · ${esc(frDate(f.date))}</span><span class="tag ${s}">${FSTAT[s]}</span></button>`}).join('')
  :`<div class="empty">${L.length?'Aucune facture ne correspond.':'Aucune facture pour l\'instant.'}</div>`}
$('#qF').oninput=renderFactList;
$('#chipsF').onclick=e=>{const b=e.target.closest('[data-f]');if(b){filtF=b.dataset.f;renderFactList()}};
$('#listF').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openFact(b.dataset.id)};
function renderChart(){const F=Object.values(S.factures),el=$('#chartF');if(!F.length){el.style.display='none';return}el.style.display='';
 const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(iso(d).slice(0,7))}
 const fa=months.map(m=>F.filter(f=>f.date.startsWith(m)).reduce((s,f)=>s+sgn(f)*calc(f).base,0)),en=months.map(m=>F.reduce((s,f)=>s+(f.paiements||[]).filter(p=>(p.date||'').startsWith(m)).reduce((a,p)=>a+num(p.montant),0),0)),mx=Math.max(1,...fa,...en);
 el.innerHTML=`<h3>6 derniers mois</h3><p class="muted" style="margin:0">Rouge : facturé HT · vert : encaissé</p><div class="bars">${months.map((m,i)=>`<div class="bar"><span>${esc(pD(m+'-01').toLocaleDateString('fr-FR',{month:'short'}))}</span><span><i style="width:${(fa[i]/mx*100).toFixed(1)}%"></i><i class="p" style="width:${(en[i]/mx*100).toFixed(1)}%"></i></span><span>${eur(fa[i])}</span></div>`).join('')}</div>`}
function openFact(id){F=S.factures[id];if(!F)return;show('fact','push')}
function renderFact(){if(!F||!S.factures[F.id]){show('factures');return}title(F.no);const s=fStat(F);
 $('#fNo').textContent=`${F.no} · ${FTYPE[F.type]}`;const st=$('#fStat');st.className='tag '+s;st.textContent=FSTAT[s];
 const c=F.client||{};$('#fCli').innerHTML=`<div class="cli"><b>${esc(c.nom)}</b><span class="muted">${esc(oneLine(c.adr))}</span></div>`;
 const dv=S.devis[F.devisId],avs=Object.values(S.factures).filter(a=>a.type==='avoir'&&a.refId===F.id);$('#fRef').textContent=[dv&&`Devis n° ${dv.no}`,F.type==='avoir'&&`Avoir sur la facture n° ${F.ref}`,avs.length&&`Avoir(s) : ${avs.map(a=>a.no).join(', ')}`].filter(Boolean).join(' · ');$('#fDevis').style.display=dv?'':'none';
 const isAv=F.type==='avoir';$('#fAv').style.display=isAv?'none':'';$('#fPay').closest('.card').style.display=isAv?'none':'';
 $$('#v-fact [data-x]').forEach(e=>e.value=F[e.dataset.x]??'');
 renderLines('#linesF',F);renderTots('#totsF',F);
 renderEinv();
 $('#fPays').innerHTML=(F.paiements||[]).map((p,i)=>`<div class="row" style="border-bottom:1px solid var(--line);padding:4px 0"><span class="grow">${esc(frDate(p.date))} · ${esc(p.mode)}</span><b class="num">${eur(num(p.montant))}</b><button class="x" data-pdel="${i}" aria-label="Supprimer le paiement">✕</button></div>`).join('')||'<p class="muted" style="margin:0">Aucun paiement enregistré.</p>'}
$('#v-fact').addEventListener('input',e=>{const t=e.target;if(!t.dataset.x)return;F[t.dataset.x]=t.type==='number'?num(t.value):t.value;if(t.dataset.x==='date'||t.dataset.x==='ech'){const s=fStat(F),st=$('#fStat');st.className='tag '+s;st.textContent=FSTAT[s]}persist()});
$('#fLine').onclick=()=>{F.lines.push({d:'',q:1,u:'forfait',p:0,t:F.lines.at(-1)?.t??10});renderLines('#linesF',F);renderTots('#totsF',F);persist()};
$('#fPay').onclick=()=>{const reste=r2(calc(F).ttc-paid(F));$('#p_mt').value=fmtN(Math.max(0,reste));$('#p_date').value=today();openOv('ovPay')};
$('#payF').onsubmit=e=>{e.preventDefault();const m=num($('#p_mt').value);if(!m)return;(F.paiements=F.paiements||[]).push({date:$('#p_date').value,montant:m,mode:$('#p_mode').value});persist();$('#ovPay').classList.remove('on');renderFact();toast(fStat(F)==='payee'?'Facture payée':'Paiement enregistré')};
$('#fPays').onclick=async e=>{const b=e.target.closest('[data-pdel]');if(!b)return;if(!await ask('Supprimer ce paiement ?','Supprimer'))return;F.paiements.splice(+b.dataset.pdel,1);persist();renderFact()};
const factName=X=>safeName(`Facture ${X.no}${X.client?.nom?' - '+X.client.nom:''}.pdf`);
function factMsg(X){const c=calc(X),r=r2(c.ttc-paid(X));return `Bonjour${X.client?.nom?' '+X.client.nom:''},\nVoici la facture n° ${X.no}${X.obj?' ('+X.obj+')':''} d'un montant de ${eur(c.ttc)} ${X.franchise?'net':'TTC'}${paid(X)?`, reste à payer ${eur(r)}`:''}, à régler avant le ${frDate(addDays(X.date,X.ech))}.${S.me.iban?`\nIBAN : ${S.me.iban}`:''}\nMerci et cordialement,${S.me.nom?'\n'+S.me.nom:''}`}
$('#fPdf').onclick=()=>shareFile(factName(F),buildPdf('facture',F),'application/pdf',factMsg(F));
$('#fSave').onclick=()=>saveFile(factName(F),buildPdf('facture',F),'application/pdf');
$('#fWa').onclick=()=>openUrl(waLink(F.client?.tel,factMsg(F)));
$('#fDevis').onclick=()=>openDevis(F.devisId);
$('#fDel').onclick=async()=>{const av=F.type==='avoir',key=av?'seqA':'seqF',last=`${av?'AV':'F'}-${year()}-${String(S[key]||0).padStart(3,'0')}`;
 if(F.no!==last){toast(`Seule ${av?'le dernier avoir':'la dernière facture'} peut être supprimé(e) : la numérotation doit rester continue. ${av?'':'Faites plutôt un avoir.'}`);return}
 if(!av&&credited(F)){toast('Cette facture a un avoir : supprimez d\'abord l\'avoir.');return}
 if(!await ask(`Supprimer ${F.no} ? Le numéro sera réutilisé pour le prochain document.`,'Supprimer'))return;
 if(user){try{await withTimeout(fdb.runTransaction(async tx=>{const ref=uref('meta').doc('counters'),d=await tx.get(ref);if((d.data()?.[key]||0)!==S[key])throw new Error('Un document plus récent existe sur un autre appareil');tx.set(ref,{[key]:S[key]-1},{merge:true})}),15000)}catch(e){toast(e.message==='délai dépassé'?'Connexion internet nécessaire':e.message);return}}
 delete S.factures[F.id];S[key]--;persist();F=null;stack=[];show('factures');toast('Document supprimé')};
$('#fAv').onclick=async()=>{const o=F;if(!await ask(`Créer un avoir sur la facture ${o.no} ? Il reprend toutes ses lignes : modifiez-les ensuite si l'avoir n'est que partiel.`,'Créer l\'avoir'))return;
 const A={id:uid(),no:'',type:'avoir',date:today(),ech:0,devisId:o.devisId,clientId:o.clientId,client:clone(o.client||{}),obj:`Avoir sur la facture n° ${o.no}${o.obj?' ('+o.obj+')':''}`,chantier:o.chantier,remise:o.remise,franchise:o.franchise,lines:clone(o.lines),paiements:[],notes:'',ref:o.no,refId:o.id,refDate:o.date,created:Date.now()};
 let n;try{n=await allocFactNo('seqA')}catch(e){toast('Connexion internet nécessaire pour numéroter l\'avoir');return}A.no=`AV-${year()}-${String(n).padStart(3,'0')}`;S.factures[A.id]=A;persist();openFact(A.id);toast('Avoir '+A.no+' créé')};

/* ================= facture électronique (EN 16931, syntaxe CII) ================= */
const xe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const a2=n=>r2(num(n)).toFixed(2);
const UNITS={'m²':'MTK','m2':'MTK','ml':'MTR','m':'MTR','m³':'MTQ','m3':'MTQ','h':'HUR','heure':'HUR','jour':'DAY','j':'DAY','forfait':'LS','kg':'KGM','t':'TNE','l':'LTR','u':'H87','pièce':'H87','sac':'H87'};
const unitCode=u=>UNITS[String(u||'').trim().toLowerCase()]||'C62';
const siren=v=>String(v||'').replace(/\D/g,'').slice(0,9);
function addrParts(t){const ls=String(t||'').split(/\n|,/).map(x=>x.trim()).filter(Boolean);let pc='',city='';const i=ls.findIndex(l=>/^\d{5}\b/.test(l));if(i>=0){const m=ls[i].match(/^(\d{5})\s*(.*)$/);pc=m[1];city=m[2];ls.splice(i,1)}return{l1:ls[0]||'',l2:ls.slice(1).join(', '),pc,city}}
function xParty(tag,p){const a=addrParts(p.adr),sn=siren(p.siren||p.siret),tva=String(p.tva||'').replace(/\s/g,'');
 return `<ram:${tag}><ram:Name>${xe(p.nom)}</ram:Name>${sn.length===9?`<ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">${sn}</ram:ID></ram:SpecifiedLegalOrganization>`:''}<ram:PostalTradeAddress>${a.pc?`<ram:PostcodeCode>${xe(a.pc)}</ram:PostcodeCode>`:''}${a.l1?`<ram:LineOne>${xe(a.l1)}</ram:LineOne>`:''}${a.l2?`<ram:LineTwo>${xe(a.l2)}</ram:LineTwo>`:''}${a.city?`<ram:CityName>${xe(a.city)}</ram:CityName>`:''}<ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress>${sn.length===9?`<ram:URIUniversalCommunication><ram:URIID schemeID="0225">${sn}</ram:URIID></ram:URIUniversalCommunication>`:p.mail?`<ram:URIUniversalCommunication><ram:URIID schemeID="EM">${xe(p.mail)}</ram:URIID></ram:URIUniversalCommunication>`:''}${tva?`<ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${xe(tva)}</ram:ID></ram:SpecifiedTaxRegistration>`:''}</ram:${tag}>`}
const d102=s=>String(s||today()).replace(/-/g,'');
function einvChecks(X){const me=S.me,c=X.client||{},out=[];
 out.push([siren(me.siret).length===9,'SIRET de votre entreprise (Réglages)']);
 out.push([!!addrParts(me.adr).pc,'Code postal de votre adresse (Réglages)']);
 out.push([X.franchise||!!String(me.tva||'').trim(),'Votre n° de TVA intracommunautaire (Réglages)']);
 out.push([!!c.nom,'Nom du client']);
 out.push([!!addrParts(c.adr).pc,'Adresse du client avec code postal']);
 if(c.pro)out.push([siren(c.siren).length===9,'SIREN du client professionnel (fiche client, puis « Reprendre la fiche client »)']);
 out.push([(X.lines||[]).length>0,'Au moins une ligne']);
 return out}
function buildCII(X){const me=S.me,c=calc(X),fr=!!X.franchise,dv=S.devis[X.devisId],pd=paid(X),due=r2(c.ttc-pd),ech=addDays(X.date,X.ech);
 const cat=k=>fr?'E':num(k)>0?'S':'Z';
 const lines=(X.lines||[]).filter(priced).map((l,i)=>{const p=num(l.p),q=num(l.q)*(p<0?-1:1),t=r2(num(l.q)*p),k=fr?0:num(l.t);
  return `<ram:IncludedSupplyChainTradeLineItem><ram:AssociatedDocumentLineDocument><ram:LineID>${i+1}</ram:LineID></ram:AssociatedDocumentLineDocument><ram:SpecifiedTradeProduct><ram:Name>${xe(l.d||'Prestation')}</ram:Name></ram:SpecifiedTradeProduct><ram:SpecifiedLineTradeAgreement><ram:NetPriceProductTradePrice><ram:ChargeAmount>${Math.abs(p).toFixed(2)}</ram:ChargeAmount></ram:NetPriceProductTradePrice></ram:SpecifiedLineTradeAgreement><ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="${unitCode(l.u)}">${+q.toFixed(4)}</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery><ram:SpecifiedLineTradeSettlement><ram:ApplicableTradeTax><ram:TypeCode>VAT</ram:TypeCode><ram:CategoryCode>${cat(k)}</ram:CategoryCode><ram:RateApplicablePercent>${k}</ram:RateApplicablePercent></ram:ApplicableTradeTax><ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>${t.toFixed(2)}</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation></ram:SpecifiedLineTradeSettlement></ram:IncludedSupplyChainTradeLineItem>`}).join('');
 const ks=Object.keys(c.R).sort((a,b)=>a-b),lineTot=r2(ks.reduce((a,k)=>a+c.R[k].ls,0));
 const taxes=ks.map(k=>`<ram:ApplicableTradeTax><ram:CalculatedAmount>${a2(c.R[k].tax)}</ram:CalculatedAmount><ram:TypeCode>VAT</ram:TypeCode>${fr?'<ram:ExemptionReason>TVA non applicable, art. 293 B du CGI</ram:ExemptionReason>':''}<ram:BasisAmount>${a2(c.R[k].base)}</ram:BasisAmount><ram:CategoryCode>${cat(k)}</ram:CategoryCode>${fr?'':'<ram:DueDateTypeCode>72</ram:DueDateTypeCode>'}<ram:RateApplicablePercent>${num(k)}</ram:RateApplicablePercent></ram:ApplicableTradeTax>`).join('');
 const allow=ks.filter(k=>c.R[k].al>0).map(k=>`<ram:SpecifiedTradeAllowanceCharge><ram:ChargeIndicator><udt:Indicator>false</udt:Indicator></ram:ChargeIndicator><ram:ActualAmount>${a2(c.R[k].al)}</ram:ActualAmount><ram:Reason>Remise ${xe(fmtN(X.remise))} %</ram:Reason><ram:CategoryTradeTax><ram:TypeCode>VAT</ram:TypeCode><ram:CategoryCode>${cat(k)}</ram:CategoryCode><ram:RateApplicablePercent>${num(k)}</ram:RateApplicablePercent></ram:CategoryTradeTax></ram:SpecifiedTradeAllowanceCharge>`).join('');
 const notes=[['PMD','En cas de retard de paiement, pénalités au taux de 3 fois le taux d\'intérêt légal.'],['PMT','Indemnité forfaitaire pour frais de recouvrement en cas de retard de paiement : 40 euros.'],['AAB','Pas d\'escompte pour paiement anticipé.']];
 if(me.ass)notes.push(['AAI','Assurance décennale : '+me.ass]);if(X.notes)notes.push(['AAI',X.notes]);
 const ship=X.chantier?(()=>{const a=addrParts(X.chantier);return `<ram:ShipToTradeParty><ram:Name>Chantier</ram:Name><ram:PostalTradeAddress>${a.pc?`<ram:PostcodeCode>${xe(a.pc)}</ram:PostcodeCode>`:''}${a.l1?`<ram:LineOne>${xe(a.l1)}</ram:LineOne>`:''}${a.l2?`<ram:LineTwo>${xe(a.l2)}</ram:LineTwo>`:''}${a.city?`<ram:CityName>${xe(a.city)}</ram:CityName>`:''}<ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress></ram:ShipToTradeParty>`})():'';
 const iban=String(me.iban||'').replace(/\s/g,'');
 return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100" xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100">
<rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>urn:cen.eu:en16931:2017</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>
<rsm:ExchangedDocument><ram:ID>${xe(X.no)}</ram:ID><ram:TypeCode>${X.type==='avoir'?381:X.type==='acompte'?386:380}</ram:TypeCode><ram:IssueDateTime><udt:DateTimeString format="102">${d102(X.date)}</udt:DateTimeString></ram:IssueDateTime>${notes.map(([k,v])=>`<ram:IncludedNote><ram:Content>${xe(v)}</ram:Content><ram:SubjectCode>${k}</ram:SubjectCode></ram:IncludedNote>`).join('')}</rsm:ExchangedDocument>
<rsm:SupplyChainTradeTransaction>${lines}<ram:ApplicableHeaderTradeAgreement>${xParty('SellerTradeParty',me)}${xParty('BuyerTradeParty',X.client||{})}${dv?`<ram:ContractReferencedDocument><ram:IssuerAssignedID>${xe(dv.no)}</ram:IssuerAssignedID></ram:ContractReferencedDocument>`:''}</ram:ApplicableHeaderTradeAgreement><ram:ApplicableHeaderTradeDelivery>${ship}</ram:ApplicableHeaderTradeDelivery><ram:ApplicableHeaderTradeSettlement><ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>${iban?`<ram:SpecifiedTradeSettlementPaymentMeans><ram:TypeCode>58</ram:TypeCode><ram:PayeePartyCreditorFinancialAccount><ram:IBANID>${xe(iban)}</ram:IBANID></ram:PayeePartyCreditorFinancialAccount></ram:SpecifiedTradeSettlementPaymentMeans>`:''}${taxes}${allow}<ram:SpecifiedTradePaymentTerms><ram:Description>À régler avant le ${frDate(ech)}</ram:Description><ram:DueDateDateTime><udt:DateTimeString format="102">${d102(ech)}</udt:DateTimeString></ram:DueDateDateTime></ram:SpecifiedTradePaymentTerms><ram:SpecifiedTradeSettlementHeaderMonetarySummation><ram:LineTotalAmount>${a2(lineTot)}</ram:LineTotalAmount>${c.rem?`<ram:AllowanceTotalAmount>${a2(c.rem)}</ram:AllowanceTotalAmount>`:''}<ram:TaxBasisTotalAmount>${a2(c.base)}</ram:TaxBasisTotalAmount><ram:TaxTotalAmount currencyID="EUR">${a2(c.tva)}</ram:TaxTotalAmount><ram:GrandTotalAmount>${a2(c.ttc)}</ram:GrandTotalAmount>${pd?`<ram:TotalPrepaidAmount>${a2(pd)}</ram:TotalPrepaidAmount>`:''}<ram:DuePayableAmount>${a2(due)}</ram:DuePayableAmount></ram:SpecifiedTradeSettlementHeaderMonetarySummation>${X.type==='avoir'&&X.ref?`<ram:InvoiceReferencedDocument><ram:IssuerAssignedID>${xe(X.ref)}</ram:IssuerAssignedID>${X.refDate?`<ram:FormattedIssueDateTime><qdt:DateTimeString format="102">${d102(X.refDate)}</qdt:DateTimeString></ram:FormattedIssueDateTime>`:''}</ram:InvoiceReferencedDocument>`:''}</ram:ApplicableHeaderTradeSettlement></rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`}
function renderEinv(){const ch=einvChecks(F),ko=ch.filter(x=>!x[0]);
 $('#fEinv').innerHTML=`<ul class="chkl">${ch.map(([ok,t])=>`<li class="${ok?'ok':'ko'}">${ok?'✓':'✗'} ${esc(t)}</li>`).join('')}</ul>${F.client?.pro?'':'<p class="muted" style="margin:6px 0 0">Client particulier : pas de facture électronique obligatoire. Votre plateforme agréée s\'occupera de la déclaration (e-reporting).</p>'}`;
 $('#fXml').disabled=ko.length>0}
$('#fXml').onclick=()=>{const bytes=new TextEncoder().encode(buildCII(F));shareFile(safeName(`Facture ${F.no} - electronique.xml`),bytes,'application/xml',`Facture électronique n° ${F.no} (EN 16931, CII)`)};
$('#fCliUp').onclick=()=>{const c=S.clients[F.clientId];if(!c){toast('Fiche client introuvable');return}F.client={nom:c.nom||'',tel:c.tel||'',mail:c.mail||'',adr:c.adr||'',pro:!!c.pro,siren:c.siren||'',tva:c.tva||''};persist();renderFact();toast('Coordonnées du client mises à jour')};

/* ================= PDF ================= */
function buildPdf(kind,X){
 const me=S.me,c=calc(X),P=new Pdf().page(),M=15,W=210,R=W-M,grey=[110,104,96],red=[200,55,30],dark=[60,56,52];
 const cl=kind==='devis'?(S.clients[X.clientId]||{}):(X.client||{});
 let y=14;
 if(me.logo){const rt=P.imgRatio(me.logo);let h=20,w=h/rt;if(w>55){w=55;h=w*rt}P.image(me.logo,M,y,w,h);y+=h+3}
 P.text(me.nom||'',M,y+5,{size:14,bold:true});y+=10;
 for(const l of[...String(me.adr||'').split('\n'),me.tel&&'Tél. '+me.tel,me.mail,me.siret&&'SIRET '+me.siret,me.tva&&'TVA intracom. '+me.tva].filter(Boolean)){P.text(l,M,y,{size:9,color:grey});y+=4.2}
 const T=kind==='devis'?'DEVIS':X.type==='avoir'?'AVOIR':X.type==='acompte'?'FACTURE D\'ACOMPTE':X.type==='situation'?`SITUATION N° ${X.sit?.n||''}`:'FACTURE';
 P.text(T,R,22,{size:T.length>8?17:24,bold:true,color:red,align:'right'});
 const dv=kind==='facture'?S.devis[X.devisId]:null;
 const meta=X.type==='avoir'?[['N°',X.no],['Date',frDate(X.date)],['Facture d\'origine',X.ref||'']]:kind==='devis'?[['N°',X.no],['Date',frDate(X.date)],['Valable jusqu\'au',frDate(addDays(X.date,X.valid))]]:[['N°',X.no],['Date',frDate(X.date)],['Échéance',frDate(addDays(X.date,X.ech))],...(dv?[['Réf. devis',dv.no]]:[])];
 let ry=30;for(const[a,b]of meta){P.text(a+' : '+b,R,ry,{size:10,align:'right'});ry+=5}
 const cy=Math.max(y,ry)+4,bx=110,bw=R-bx,cls=[...String(cl.adr||'').split('\n').filter(Boolean),cl.tel&&'Tél. '+cl.tel,cl.mail,cl.siren&&'SIREN '+cl.siren,cl.tva&&'TVA '+cl.tva].filter(Boolean),ch=14+cls.length*4.5;
 P.rect(bx,cy,bw,ch,{stroke:[210,205,198]});P.text('CLIENT',bx+4,cy+5.5,{size:7.5,bold:true,color:grey});P.text(cl.nom||'',bx+4,cy+10.5,{size:10.5,bold:true});
 let yy=cy+15.5;for(const l of cls){P.text(l,bx+4,yy,{size:9.5});yy+=4.5}
 y=cy+ch+8;
 if(X.chantier){P.text('Adresse du chantier : '+X.chantier,M,y,{size:9.5});y+=5}
 if(X.obj)for(const l of P.wrap('Objet : '+X.obj,R-M,10,true)){P.text(l,M,y,{size:10,bold:true});y+=5}
 y+=2;
 const fr=X.franchise,Cc=fr?{d:M+2,dw:90,q:124,u:127,pu:162,tot:R-2}:{d:M+2,dw:78,q:112,u:115,pu:148,tv:163,tot:R-2};
 const head=()=>{P.rect(M,y,R-M,7.5,{fill:[20,18,16]});const o={size:8.5,bold:true,color:[255,255,255]},hy=y+5;P.text('Désignation',Cc.d,hy,o);P.text('Qté',Cc.q,hy,{...o,align:'right'});P.text('Unité',Cc.u,hy,o);P.text('PU HT',Cc.pu,hy,{...o,align:'right'});if(!fr)P.text('TVA',Cc.tv,hy,{...o,align:'right'});P.text('Total HT',Cc.tot,hy,{...o,align:'right'});y+=7.5};
 const newPage=()=>{P.page();y=18};
 head();
 let sec=null,secT=0,secN=0;const soft=[244,242,238];
 const subTot=()=>{if(sec!==null&&secN){if(y+7>272){newPage();head()}P.text(`Sous-total ${sec}`.slice(0,70),Cc.pu,y+4.8,{size:9,bold:true,align:'right'});P.text(eur(secT),Cc.tot,y+4.8,{size:9,bold:true,align:'right'});y+=7;P.line(M,y,R,y,{color:[200,195,187],w:.3})}sec=null;secT=0;secN=0};
 for(const l of X.lines){
  if(l.k==='sec'){subTot();if(y+16>272){newPage();head()}y+=1.5;P.rect(M,y,R-M,7,{fill:soft});P.text(l.d||'',Cc.d,y+4.9,{size:9.5,bold:true});y+=7;sec=l.d||'';continue}
  if(l.k==='txt'){const ls=P.wrap(l.d||'',R-M-4,8.8);if(y+ls.length*4+3>272){newPage();head()}ls.forEach((t,i)=>P.text(t,Cc.d,y+4.6+i*4,{size:8.8,color:grey}));y+=ls.length*4+3;continue}
  const oo=l.opt&&!l.inc,pre=l.opt?(l.inc?'Option retenue : ':'Option (non incluse) : '):'',col=oo?grey:[20,18,16];
  const ls=P.wrap(pre+(l.d||''),Cc.dw,9),h=ls.length*4.1+3.6;if(y+h>272){newPage();head()}
  const by=y+4.8;ls.forEach((t,i)=>P.text(t,Cc.d,by+i*4.1,{size:9,color:col}));const o={size:9,align:'right',color:col};
  P.text(fmtN(l.q),Cc.q,by,o);P.text(l.u||'',Cc.u,by,{size:9,color:col});P.text(eur(num(l.p)),Cc.pu,by,o);if(!fr)P.text(fmtN(l.t)+' %',Cc.tv,by,o);P.text(oo?'('+eur(num(l.q)*num(l.p))+')':eur(num(l.q)*num(l.p)),Cc.tot,by,o);
  if(priced(l)&&sec!==null){secT+=r2(num(l.q)*num(l.p));secN++}
  y+=h;P.line(M,y,R,y,{color:[220,215,207],w:.2})}
 subTot();
 y+=7;const rows=[['Total HT',eur(c.ht)]];if(c.rem)rows.push([`Remise ${fmtN(X.remise)} %`,'- '+eur(c.rem)]);if(c.ded)rows.push(['Déjà facturé (HT)',eur(c.ded)]);if(c.rem||c.ded)rows.push(['Total HT net',eur(c.base)]);
 if(!fr)for(const k of Object.keys(c.tv).sort((a,b)=>a-b))rows.push([`TVA ${fmtN(k)} %`,eur(c.tv[k])]);
 if(y+rows.length*5.5+26>280)newPage();
 const tx=112;for(const[a,b]of rows){P.text(a,tx,y,{size:9.5});P.text(b,R,y,{size:9.5,align:'right'});y+=5.5}
 P.line(tx,y-2.5,R,y-2.5,{w:.6});y+=3.5;P.text(fr?'Net à payer':'Total TTC',tx,y,{size:12,bold:true});P.text(eur(c.ttc),R,y,{size:12,bold:true,align:'right'});y+=7;
 if(kind==='devis'&&num(X.acompte)){P.text(`Acompte ${fmtN(X.acompte)} % à la signature`,tx,y,{size:9,color:grey});P.text(eur(c.ac),R,y,{size:9,color:grey,align:'right'});y+=5}
 if(kind==='facture'){const p=paid(X);if(p){P.text('Déjà réglé',tx,y,{size:9.5});P.text('- '+eur(p),R,y,{size:9.5,align:'right'});y+=5.5;P.text('Reste à payer',tx,y,{size:11,bold:true});P.text(eur(Math.max(0,c.ttc-p)),R,y,{size:11,bold:true,align:'right'});y+=6}}
 if(fr){P.text('TVA non applicable, art. 293 B du CGI',R,y,{size:8.5,color:grey,align:'right'});y+=5}
 if(c.opt){P.text(`Options proposées, non incluses dans le total : ${eur(c.opt)} HT`,R,y,{size:8.5,color:grey,align:'right'});y+=5}
 y+=4;
 const block=(t,v)=>{if(!v)return;const ls=P.wrap(v,R-M,8.8);if(y+6+ls.length*4>282)newPage();P.text(t,M,y,{size:9,bold:true});y+=4.6;ls.forEach(s=>{P.text(s,M,y,{size:8.8,color:dark});y+=4});y+=2.5};
 if(kind==='devis'){const tr=[X.debut&&`Début des travaux prévu le ${frDate(X.debut)}`,X.duree&&`Durée estimée : ${X.duree}`].filter(Boolean).join(' · ');block('Travaux',tr);block('Conditions de paiement',X.cond);block('Remarques',X.notes);block('Mentions',me.mentDev);if(me.med&&!(S.clients[X.clientId]?.pro))block('Médiation de la consommation',`En cas de litige, le client consommateur peut recourir gratuitement au médiateur de la consommation : ${me.med}`)}
 else if(X.type==='avoir'){block('Avoir',`Avoir sur la facture n° ${X.ref} du ${frDate(X.refDate)}. Ce montant vient en déduction de la facture ou est remboursé au client.`);block('Remarques',X.notes)}
 else{block('Règlement',`À régler avant le ${frDate(addDays(X.date,X.ech))}${me.iban?` par virement (IBAN ${me.iban}) ou par chèque`:''}.\nPas d'escompte pour paiement anticipé. En cas de retard de paiement, pénalités au taux de 3 fois le taux d'intérêt légal.${X.client?.pro?' Indemnité forfaitaire pour frais de recouvrement : 40 €.':''}`);block('Remarques',X.notes)}
 block('Assurance décennale',me.ass);
 if(kind==='devis'){y-=1;if(y+33>285)newPage();const sx=108,sw=R-sx;P.rect(sx,y,sw,32,{stroke:[180,175,168],dash:true});
  if(X.sign){P.text(`Bon pour accord – ${X.sign.nom||''}, le ${frDate(X.sign.date)}${X.sign.remote?' (signé en ligne)':''}`,sx+3,y+5,{size:8.5,color:grey});const rt=P.imgRatio(X.sign.img);let h=22,w=h/rt;if(w>sw-6){w=sw-6;h=w*rt}P.image(X.sign.img,sx+3,y+8,w,h)}
  else P.wrap('Bon pour accord : date et signature du client, précédées de la mention « Bon pour accord »',sw-6,8.5).forEach((s,i)=>P.text(s,sx+3,y+5+i*4,{size:8.5,color:grey}));
  P.text('Pour l\'entreprise',M,y+5,{size:8.5,color:grey});y+=34}
 const n=P.pages.length,foot=[me.nom,me.siret&&'SIRET '+me.siret,me.tva&&'TVA '+me.tva].filter(Boolean).join(' · ');
 P.pages.forEach((pg,i)=>{P.c=pg;if(foot)P.text(foot,W/2,289,{size:7.5,color:grey,align:'center'});if(n>1)P.text(`${i+1}/${n}`,R,289,{size:7.5,color:grey,align:'right'})});
 return P.bytes()}

/* ================= réglages ================= */
function renderReg(){title('Réglages');renderAcct();renderAutoBk();renderLibInfo();$('#ver').textContent=APP_VER+(isApp?' (Android)':' (web)');
 $$('[data-m]').forEach(e=>e.value=S.me[e.dataset.m]||'');const li=$('#logoImg');li.src=S.me.logo||'';li.style.display=S.me.logo?'':'none';$('#logoDel').style.display=S.me.logo?'':'none';
 $('#m_marge').checked=showM();
 $('#catEd').innerHTML=S.cat.map((c,i)=>`<div class="ce"><input class="cn" data-k="${i}" data-y="d" value="${esc(c.d)}" aria-label="Prestation" placeholder="Nom de la prestation"><label>Unité<input data-k="${i}" data-y="u" value="${esc(c.u)}" list="units2"></label><label>Vente HT<input data-k="${i}" data-y="p" inputmode="decimal" value="${esc(fmtN(c.p))}" style="text-align:right"></label><label>Coût HT${hasComp(c)?' (calc.)':''}<input data-k="${i}" data-y="c" inputmode="decimal" value="${esc(fmtN(costOf(c)))}" style="text-align:right"${hasComp(c)?' readonly':''}></label><label>TVA<select data-k="${i}" data-y="t">${[20,10,5.5,0].map(v=>`<option value="${v}"${num(c.t)===v?' selected':''}>${fmtN(v)} %</option>`).join('')}</select></label><button class="x" data-rm="${i}" aria-label="Supprimer">✕</button><button class="cb" data-comp="${i}"><span>Composition : ${(c.comp||[]).length} matériau(x)${num(c.h)?` + ${fmtN(c.h)} h de main-d'œuvre`:''}</span><span>›</span></button></div>`).join('')+'<datalist id="units2"><option value="m²"><option value="ml"><option value="m³"><option value="u"><option value="h"><option value="forfait"></datalist>';
 const nb=Object.keys(S.devis).length,nf=Object.keys(S.factures).length,np=Object.keys(S.photos).length;$('#bkInfo').textContent=`${Object.keys(S.clients).length} clients · ${nb} devis · ${nf} factures · ${np} photos${S.lastBackup?` · dernière sauvegarde le ${frDate(S.lastBackup)}`:' · jamais sauvegardé'}`}
$('#v-reg').addEventListener('input',e=>{const t=e.target;if(t.dataset.m){S.me[t.dataset.m]=t.value;persist()}else if(t.dataset.y){const c=S.cat[+t.dataset.k];c[t.dataset.y]=t.dataset.y==='p'||t.dataset.y==='t'||t.dataset.y==='c'?num(t.value):t.value;persist()}});
$('#m_marge').onchange=e=>{S.me.showMarge=e.target.checked;persist()};
$('#catEd').addEventListener('click',e=>{const cb=e.target.closest('[data-comp]');if(cb){openComp(+cb.dataset.comp);return}const b=e.target.closest('[data-rm]');if(!b)return;S.cat.splice(+b.dataset.rm,1);persist();renderReg()});
let CI=null;
function openComp(i){CI=S.cat[i];if(!CI.comp)CI.comp=[];$('#compT').textContent=CI.d||'Composition';$('#compU').textContent=CI.u||'unité';$$('.compU2').forEach(e=>e.textContent=CI.u||'unité');$('#compH').value=fmtN(CI.h||0);renderCompRows();openOv('ovComp')}
function renderCompRows(){$('#compRows').innerHTML=CI.comp.map((m,i)=>`<div class="cm"><input class="cn" data-ci="${i}" data-cf="n" value="${esc(m.n)}" placeholder="Matériau (ex. Colle C2 sac 25 kg)" aria-label="Matériau"><button class="lk" data-clib="${i}">Tarif</button><label>Unité d'achat<input data-ci="${i}" data-cf="u" value="${esc(m.u)}" placeholder="sac"></label><label>Conso / ${esc(CI.u||'unité')}<input data-ci="${i}" data-cf="k" inputmode="decimal" value="${esc(fmtN(m.k))}"></label><label>Prix d'achat HT<input data-ci="${i}" data-cf="pu" inputmode="decimal" value="${esc(fmtN(m.pu))}"></label><button class="x" data-cdel="${i}" aria-label="Retirer">✕</button></div>`).join('')||'<p class="muted">Aucun matériau.</p>';compTot()}
function compTot(){const mc=matCost(CI),mo=num(CI.h)*num(S.me.tauxMO);$('#compTot').innerHTML=`<span>Matériaux ${eur(mc)} + main-d'œuvre ${num(S.me.tauxMO)?eur(mo):'(indiquez votre coût horaire dans Mon entreprise)'}</span><b>${eur(mc+mo)} / ${esc(CI.u||'unité')}</b>`}
$('#compRows').addEventListener('input',e=>{const t=e.target;if(t.dataset.cf==null)return;const m=CI.comp[+t.dataset.ci];m[t.dataset.cf]=(t.dataset.cf==='k'||t.dataset.cf==='pu')?num(t.value):t.value;persist();compTot()});
$('#compRows').addEventListener('click',e=>{const lb=e.target.closest('[data-clib]');if(lb){const i=+lb.dataset.clib;if(!LIB.length){toast('Importez d\'abord un tarif fournisseur (Réglages)');return}
  openLib(x=>{Object.assign(CI.comp[i],{n:x.n,u:x.u||CI.comp[i].u,pu:x.pu,ref:x.r,f:x.f});persist();renderCompRows();toast('Vérifiez la consommation par rapport à l\'unité d\'achat')},(String(CI.comp[i].n||'').toLowerCase().match(/[a-zàâçéèêëîïôûùüÿœ]{3,}/)||[''])[0]);return}
 const b=e.target.closest('[data-cdel]');if(!b)return;CI.comp.splice(+b.dataset.cdel,1);persist();renderCompRows()});
$('#compAdd').onclick=()=>{CI.comp.push({n:'',u:'sac',k:0,pu:0});persist();renderCompRows();$$('#compRows [data-cf="n"]').at(-1)?.focus()};
$('#compH').oninput=e=>{CI.h=num(e.target.value);persist();compTot()};
$('#ovComp').addEventListener('click',e=>{if(e.target===$('#ovComp')||e.target.closest('[data-close]'))renderReg()});
$('#catAdd').onclick=()=>{S.cat.push({d:'',u:'m²',p:0,t:10,c:0,h:0,comp:[]});persist();renderReg();$$('#catEd [data-y="d"]').at(-1)?.focus()};
$('#logoBtn').onclick=()=>{$('#fileLogo').value='';$('#fileLogo').click()};
$('#fileLogo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{S.me.logo=toJpeg(await loadImg(f),600,0.85);persist();renderReg()}catch(err){toast('Image illisible')}};
$('#logoDel').onclick=()=>{delete S.me.logo;persist();renderReg()};
$('#bkOut').onclick=async()=>{toast('Préparation de la sauvegarde…');S.lastBackup=today();persist(true,true);const u=new TextEncoder().encode(await backupJson());
 await shareFile(`sauvegarde-carrelage-${today()}.json`,u,'application/json','Sauvegarde de l\'application Carrelage & Chapes');renderReg()};
$('#bkIn').onclick=()=>{$('#fileBk').value='';$('#fileBk').click()};
$('#fileBk').onchange=async e=>{const f=e.target.files[0];if(!f)return;let B;try{B=JSON.parse(await f.text())}catch(err){toast('Ce fichier n\'est pas une sauvegarde valide');return}
 if(B?.app!=='carrelage'||!B.state){toast('Ce fichier n\'est pas une sauvegarde de l\'application');return}
 if(!await ask(`Restaurer la sauvegarde du ${new Date(B.date).toLocaleDateString('fr-FR')} ? Toutes les données actuelles du téléphone seront remplacées.`,'Restaurer'))return;
 if(IDB.db)await IDB.clear('img');for(const[id,v]of Object.entries(B.images||{}))await imgPut(id,v);
 S=Object.assign({me:{},cat:[],seqD:0,seqF:0,clients:{},devis:{},factures:{},rdv:{},photos:{}},B.state);persist(true);stack=[];show('agenda');toast('Sauvegarde restaurée')};

/* ================= tarifs fournisseurs (Excel .xlsx ou .csv) ================= */
let LIB=[];
async function libLoad(){try{if(IDB.db)LIB=(await IDB.get('kv','lib'))||[]}catch(e){LIB=[]}}
async function libSave(){try{if(IDB.db)await IDB.put('kv','lib',LIB)}catch(e){toast('Enregistrement du tarif impossible : '+e.message)}}
const colIdx=s=>[...s].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1;
async function unzip(buf){const dv=new DataView(buf),u8=new Uint8Array(buf);let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};
 for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);files[new TextDecoder().decode(u8.subarray(p+46,p+46+nl))]={meth,csz,off};p+=46+nl+xl+cl}
 return{names:Object.keys(files),async get(name){const f=files[name];if(!f)return null;const s=f.off+30+dv.getUint16(f.off+26,true)+dv.getUint16(f.off+28,true),data=u8.subarray(s,s+f.csz);
  if(f.meth===0)return new TextDecoder().decode(data);const out=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();return new TextDecoder().decode(out)}}}
async function readXlsx(buf){const z=await unzip(buf),ss=[],P=x=>new DOMParser().parseFromString(x,'application/xml');
 const sst=await z.get('xl/sharedStrings.xml');if(sst)for(const si of P(sst).getElementsByTagName('si'))ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''));
 let sh='xl/worksheets/sheet1.xml';if(!z.names.includes(sh))sh=z.names.find(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n));if(!sh)throw new Error('feuille');
 const rows=[];for(const r of P(await z.get(sh)).getElementsByTagName('row')){const row=[];let k=0;
  for(const c of r.getElementsByTagName('c')){const ref=(c.getAttribute('r')||'').replace(/\d+/g,''),col=ref?colIdx(ref):k,t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0]?.textContent??'';
   row[col]=t==='s'?(ss[+v]??''):t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):v;k=col+1}
  rows.push(Array.from(row,x=>x??''))}return rows}
function decodeText(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1252').decode(buf)}}
function parseCSV(t){t=t.replace(/^\uFEFF/,'');const first=t.split('\n')[0];const d=[';','\t',',','|'].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===d){row.push(f);f=''}else if(ch==='\n'){row.push(f);rows.push(row);row=[];f=''}else if(ch!=='\r')f+=ch}
 if(f||row.length){row.push(f);rows.push(row)}return rows}
const KW={n:/d[ée]sign|libell|descri|produit|article|nom/i,r:/r[ée]f|code|ean|gencod/i,p:/prix|tarif|net|p\.?u\.?|montant/i,u:/unit|u\.?v\.?|cond|udv/i};
let IMP=null;
$('#libImp').onclick=()=>{$('#fileLib').value='';$('#fileLib').click()};
$('#fileLib').onchange=async e=>{const f=e.target.files[0];if(!f)return;toast('Lecture du fichier…');let rows;
 try{const buf=await f.arrayBuffer(),u=new Uint8Array(buf);rows=(u[0]===0x50&&u[1]===0x4b)?await readXlsx(buf):parseCSV(decodeText(buf))}catch(err){toast('Fichier illisible. Enregistrez-le en .xlsx ou en .csv.');return}
 rows=rows.map(r=>r.map(c=>String(c??'').trim())).filter(r=>r.some(c=>c));if(rows.length<2){toast('Le fichier semble vide');return}
 let h=0,best=-1;for(let i=0;i<Math.min(15,rows.length);i++){const sc=Object.values(KW).filter(re=>rows[i].some(c=>re.test(c)&&c.length<40)).length;if(sc>best){best=sc;h=i}}
 const head=rows[h],data=rows.slice(h+1),ncol=Math.max(...rows.slice(h,h+50).map(r=>r.length)),names=Array.from({length:ncol},(_,i)=>head[i]||('Colonne '+(i+1)));
 const guess=k=>{if(k==='n'){const j=names.findIndex(n=>/d[ée]sign|libell/i.test(n));if(j>=0)return j;return names.findIndex(n=>KW.n.test(n)&&!KW.r.test(n))}
  if(k==='r'){const j=names.findIndex(n=>/r[ée]f/i.test(n));if(j>=0)return j}
  let i=names.findIndex(n=>KW[k].test(n));if(k==='p'){const j=names.findIndex(n=>/net/i.test(n)&&KW.p.test(n));if(j>=0)i=j}return i};
 const sample=data.slice(0,30),isNum=v=>/^-?[\d\s]+([.,]\d+)?\s*€?$/.test(v||'');
 let gp=guess('p');if(gp<0)gp=names.findIndex((_,i)=>sample.filter(r=>isNum(r[i])).length>sample.length/2);
 let gn=guess('n');if(gn<0)gn=names.findIndex((_,i)=>sample.filter(r=>(r[i]||'').length>12).length>sample.length/2);
 IMP={data};const opt=(sel,none)=>(none?'<option value="-1">— aucune —</option>':'')+names.map((n,i)=>`<option value="${i}"${i===sel?' selected':''}>${esc(n)}</option>`).join('');
 $('#impN').innerHTML=opt(Math.max(gn,0));$('#impP').innerHTML=opt(Math.max(gp,0));$('#impR').innerHTML=opt(guess('r'),true);$('#impU').innerHTML=opt(guess('u'),true);
 $('#impF').value=f.name.replace(/\.(xlsx|csv|txt)$/i,'').replace(/[_-]+/g,' ').slice(0,40);
 $('#impInfo').textContent=`${f.name} : ${data.length} lignes. Vérifiez que les bonnes colonnes sont choisies.`;renderImpPrev();openOv('ovImp')};
function renderImpPrev(){const c=['impN','impR','impP','impU'].map(id=>+$('#'+id).value);
 $('#impPrev').innerHTML=`<div class="prev"><table><tr><td>Désignation</td><td>Réf.</td><td>Prix HT</td><td>Unité</td></tr>${IMP.data.slice(0,6).map(r=>`<tr>${c.map((i,k)=>`<td>${esc(i<0?'':k===2?eur(num(r[i])):r[i]||'')}</td>`).join('')}</tr>`).join('')}</table></div>`}
['impN','impR','impP','impU'].forEach(id=>$('#'+id).onchange=renderImpPrev);
$('#impOk').onclick=async()=>{const[n,r,p,u]=['impN','impR','impP','impU'].map(id=>+$('#'+id).value),f=$('#impF').value.trim()||'Fournisseur',d=today(),items=[];
 for(const row of IMP.data){const nm=row[n],pr=num(row[p]);if(!nm||!(pr>0))continue;items.push({f,r:r>=0?row[r]||'':'',n:nm,u:u>=0?row[u]||'':'',pu:pr,d})}
 if(!items.length){toast('Aucune ligne avec une désignation et un prix');return}
 LIB=LIB.filter(x=>x.f!==f).concat(items);await libSave();
 let up=0;const byRef=new Map(items.filter(x=>x.r).map(x=>[x.r,x])),byName=new Map(items.map(x=>[x.n.toLowerCase(),x]));
 for(const c of S.cat)for(const m of c.comp||[]){const hit=(m.ref&&m.f===f&&byRef.get(m.ref))||byName.get(String(m.n||'').toLowerCase());if(hit&&hit.pu!==num(m.pu)){m.pu=hit.pu;m.ref=hit.r;m.f=f;up++}}
 persist();$('#ovImp').classList.remove('on');renderReg();toast(`${items.length} articles importés${up?` · ${up} prix mis à jour dans vos compositions`:''}`)};
function renderLibInfo(){const by={};for(const x of LIB){by[x.f]=by[x.f]||{n:0,d:x.d};by[x.f].n++}const ks=Object.keys(by);
 $('#libInfo').innerHTML=ks.length?ks.map(k=>`<div class="row" style="border-bottom:1px solid var(--line);padding:4px 0"><span class="grow"><b>${esc(k)}</b> · ${by[k].n} articles · importé le ${esc(frDate(by[k].d))}</span><button class="x" data-libdel="${esc(k)}" aria-label="Supprimer ce tarif">✕</button></div>`).join(''):'<p class="muted" style="margin:0">Aucun tarif importé.</p>';
 $('#libSearch').style.display=LIB.length?'':'none'}
$('#libInfo').addEventListener('click',async e=>{const b=e.target.closest('[data-libdel]');if(!b)return;if(!await ask(`Supprimer le tarif « ${b.dataset.libdel} » ? Les prix déjà repris dans vos compositions restent.`,'Supprimer'))return;LIB=LIB.filter(x=>x.f!==b.dataset.libdel);await libSave();renderLibInfo()});
let libCb=null;
function openLib(cb,q){libCb=cb;$('#qLib').value=q||'';renderLib();openOv('ovLib');$('#qLib').focus()}
function renderLib(){const w=$('#qLib').value.toLowerCase().split(/\s+/).filter(Boolean),R=[];for(let i=0;i<LIB.length;i++){const x=LIB[i];if(!w.length||w.every(k=>(x.n+' '+x.r).toLowerCase().includes(k)))R.push(i)}
 $('#libHint').textContent=LIB.length?`${R.length} résultat(s)${R.length>60?', les 60 premiers sont affichés':''}${libCb?'. Touchez un article pour le choisir.':''}`:'Importez d\'abord un tarif fournisseur dans Réglages.';
 $('#libList').innerHTML=R.slice(0,60).map(i=>{const x=LIB[i];return `<button class="li" data-li="${i}"><span>${esc(x.n)}</span><span class="p">${eur(x.pu)}${x.u?' / '+esc(x.u):''}</span><span class="b">${esc([x.f,x.r&&'réf. '+x.r].filter(Boolean).join(' · '))}</span></button>`}).join('')}
$('#qLib').oninput=renderLib;
$('#libList').onclick=e=>{const b=e.target.closest('[data-li]');if(!b||!libCb)return;const x=LIB[+b.dataset.li],cb=libCb;libCb=null;$('#ovLib').classList.remove('on');cb(x)};
$('#libSearch').onclick=()=>openLib(null);

/* ================= compte en ligne et synchronisation (Firebase) ================= */
const FB_CONFIG={apiKey:"AIzaSyDNGgZXNsjtEOayV-Yg5c8omGKweN5LGcA",authDomain:"carrelage-pecclet.firebaseapp.com",projectId:"carrelage-pecclet",storageBucket:"carrelage-pecclet.firebasestorage.app",messagingSenderId:"232749044805",appId:"1:232749044805:web:9cf52278ed97231a9bff2c"};
const FB_V='10.14.1',WEB_URL='https://tomprocp25-jpg.github.io/carrelage-web/';
const SCOLS=['clients','devis','factures','rdv'];
let fdb=null,fauth=null,user=null,SH={},sUnsub=[],syncT=null,syncState='',cfgReady=false,pushing=false,fbLoading=null;
const fhash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const hOf=o=>fhash(JSON.stringify(o));
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('délai dépassé')),ms))]);
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{s.remove();rej(new Error('Connexion internet nécessaire'))};document.head.append(s)})}
function fbLoad(){if(fbLoading)return fbLoading;fbLoading=(async()=>{for(const m of['app','auth','firestore'])await loadScript(`https://www.gstatic.com/firebasejs/${FB_V}/firebase-${m}-compat.js`);
 firebase.initializeApp(FB_CONFIG);fauth=firebase.auth();fdb=firebase.firestore();try{fdb.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(e){}
 fauth.onAuthStateChanged(u=>{const was=user?.uid;user=u;if(u){S.acct=u.email;persist(false,true);if(u.uid!==was)startSync()}else stopSync();if(V==='reg')renderReg()})})();
 fbLoading.catch(()=>{fbLoading=null});return fbLoading}
function setSyncState(t){syncState=t;const el=$('#syncSt');if(el)el.textContent=syncText()}
const syncText=()=>syncState==='ok'?'À jour':syncState||'';
function syncErrFb(e){console.warn(e);setSyncState('Problème de synchronisation : '+(e.code||e.message))}
const uref=p=>fdb.collection(`users/${user.uid}/${p}`);
async function shLoad(){try{const x=IDB.db&&await IDB.get('kv','sh');SH=(x&&x.uid===user.uid)?x.map:{}}catch(e){SH={}}}
let shT;function shSave(){clearTimeout(shT);shT=setTimeout(()=>{if(IDB.db&&user)IDB.put('kv','sh',{uid:user.uid,map:SH}).catch(()=>{})},600)}
const cfgOf=()=>({me:S.me,cat:S.cat,seqD:S.seqD||0,catV:S.catV||2,tpl:S.tpl||{}});
function startSync(){stopSync();cfgReady=false;(async()=>{await shLoad();setSyncState('Synchronisation…');
 sUnsub.push(uref('meta').doc('config').onSnapshot(d=>{if(!d.metadata.hasPendingWrites&&applyRemoteCfg(d.exists?d.data():null)){persist(false,true);render()}cfgReady=true;scheduleSync(300)},syncErrFb));
 for(const col of SCOLS)sUnsub.push(uref(col).onSnapshot(q=>{let ch=0;for(const c of q.docChanges()){if(c.type==='removed'||c.doc.metadata.hasPendingWrites)continue;if(applyRemote(col,c.doc.id,c.doc.data()))ch++}
  if(ch){persist(false,true);if(!$('.ov.on')&&!(V==='reg'&&$('#v-reg').contains(document.activeElement)))render()}if(syncState==='Synchronisation…')setSyncState('ok');shSave()},syncErrFb));
 sUnsub.push(fdb.collection('sign').where('owner','==',user.uid).onSnapshot(q=>{for(const d of q.docs)applySign(d.id,d.data())},e=>console.warn(e)))})()}
function stopSync(){sUnsub.forEach(f=>f());sUnsub=[];clearTimeout(syncT)}
function applyRemote(col,id,r){const loc=S[col][id],key=col+'/'+id,dirty=loc?hOf(loc)!==SH[key]:false;
 if(r.del){SH[key]=-1;if(loc&&!dirty){delete S[col][id];return true}return false}
 if(loc&&dirty&&(loc.upd||0)>=(r.upd||0))return false;
 if(loc&&!dirty&&(loc.upd||0)===(r.upd||0))return false;
 S[col][id]=r;SH[key]=hOf(r);
 if(col==='devis'&&D&&D.id===id)D=r;if(col==='factures'&&F&&F.id===id)F=r;return true}
function applyRemoteCfg(r){const first=SH.cfg===undefined;
 if(!r)return false;
 if(first){const ln=!!S.me?.nom,rn=!!r.me?.nom;if(ln&&!rn)return false;if(ln&&rn&&(S.cfgUpd||0)>(r.upd||0))return false}
 else if(hOf(cfgOf())!==SH.cfg&&(S.cfgUpd||0)>=(r.upd||0))return false;
 S.me=r.me||{};S.cat=r.cat||[];S.seqD=Math.max(S.seqD||0,r.seqD||0);S.catV=r.catV||2;S.tpl=r.tpl||{};S.cfgUpd=r.upd||0;SH.cfg=hOf(cfgOf());return true}
function scheduleSync(ms=2000){if(!user)return;clearTimeout(syncT);syncT=setTimeout(pushAll,ms)}
async function pushAll(){if(!user||pushing)return;pushing=true;const done={};let changed=false;
 try{const ops=[];
  for(const col of SCOLS){for(const id in S[col]){const r=S[col][id],key=col+'/'+id;if(hOf(r)!==SH[key]){r.upd=Date.now();changed=true;ops.push([uref(col).doc(id),clone(r)]);done[key]=hOf(r)}}
   for(const key in SH){if(!key.startsWith(col+'/'))continue;const id=key.slice(col.length+1);if(!S[col][id]&&SH[key]!==-1){ops.push([uref(col).doc(id),{del:true,upd:Date.now()}]);done[key]=-1}}}
  if(cfgReady){const cf=cfgOf();if(hOf(cf)!==SH.cfg){S.cfgUpd=Date.now();changed=true;ops.push([uref('meta').doc('config'),{...clone(cf),upd:S.cfgUpd}]);done.cfg=hOf(cf)}}
  if(changed)persist(false,true);
  if(ops.length){setSyncState('Envoi en cours…');const commits=[];for(let i=0;i<ops.length;i+=400){const b=fdb.batch();ops.slice(i,i+400).forEach(([ref,data])=>b.set(ref,data));commits.push(b.commit())}
   await withTimeout(Promise.all(commits),30000);Object.assign(SH,done);shSave()}
  setSyncState('ok')}
 catch(e){setSyncState(navigator.onLine===false?'Hors connexion : envoi dès le retour du réseau':'Envoi en attente ('+(e.code||e.message)+')');scheduleSync(30000)}
 finally{pushing=false}}
window.addEventListener('online',()=>scheduleSync(500));
async function allocFactNo(key='seqF'){if(!user){S[key]=(S[key]||0)+1;return S[key]}
 const ref=uref('meta').doc('counters');
 const v=await withTimeout(fdb.runTransaction(async tx=>{const d=await tx.get(ref),n=Math.max(d.exists?(d.data()[key]||0):0,S[key]||0)+1;tx.set(ref,{[key]:n},{merge:true});return n}),15000);
 S[key]=v;return v}
function renderAcct(){const el=$('#acct');
 if(!user){el.innerHTML=`<p style="margin:0 0 6px">Avec un compte, vos clients, devis, factures et rendez-vous sont <b>sauvegardés en ligne</b> et disponibles <b>sur ordinateur</b>, et vos clients peuvent <b>signer vos devis à distance</b>. Les photos restent sur le téléphone.</p>
  <label class="f" for="acMail">E-mail</label><input id="acMail" type="email" autocomplete="username" value="${esc(S.acct||'')}"><label class="f" for="acPw">Mot de passe (6 caractères minimum)</label><input id="acPw" type="password" autocomplete="current-password">
  <div class="acts" style="margin:10px 0 0"><button class="go" id="acIn">Se connecter</button><button id="acNew">Créer mon compte</button><button class="ghost wide" id="acReset">Mot de passe oublié</button></div>`;return}
 el.innerHTML=`<div class="mg"><span>Connecté : <b>${esc(user.email)}</b><br><span class="muted" id="syncSt">${esc(syncText())}</span></span></div>
  <p style="margin:10px 0 4px">Sur ordinateur, ouvrez cette adresse et connectez-vous avec le même e-mail :</p><p style="margin:0 0 8px"><a href="${WEB_URL}" target="_blank" rel="noopener">${WEB_URL}</a></p>
  <div class="acts" style="margin:0"><button id="acSync">Synchroniser maintenant</button><button id="acOut" class="danger">Se déconnecter</button></div>`}
const AUTH_ERR={'auth/invalid-credential':'E-mail ou mot de passe incorrect','auth/wrong-password':'Mot de passe incorrect','auth/user-not-found':'Aucun compte avec cet e-mail','auth/email-already-in-use':'Un compte existe déjà avec cet e-mail : utilisez « Se connecter »','auth/weak-password':'Mot de passe trop court (6 caractères minimum)','auth/invalid-email':'Adresse e-mail invalide','auth/network-request-failed':'Pas de connexion internet','auth/too-many-requests':'Trop d\'essais, réessayez dans quelques minutes'};
$('#acct').addEventListener('click',async e=>{const id=e.target.id;if(!['acIn','acNew','acReset','acOut','acSync'].includes(id))return;
 const mail=$('#acMail')?.value.trim(),pw=$('#acPw')?.value;
 try{if(id==='acSync'){scheduleSync(0);toast('Synchronisation lancée');return}
  if(id==='acOut'){if(await ask('Se déconnecter ? Les données restent sur ce téléphone, mais ne seront plus synchronisées.','Se déconnecter')){await fauth.signOut();toast('Déconnecté')}return}
  if(!mail){toast('Indiquez votre e-mail');return}
  toast('Connexion…');await fbLoad();
  if(id==='acReset'){await fauth.sendPasswordResetEmail(mail);toast('E-mail de réinitialisation envoyé');return}
  if(!pw){toast('Indiquez votre mot de passe');return}
  if(id==='acNew')await fauth.createUserWithEmailAndPassword(mail,pw);else await fauth.signInWithEmailAndPassword(mail,pw);
  toast('Connecté : vos données se synchronisent')}
 catch(err){toast(AUTH_ERR[err.code]||('Erreur : '+(err.message||err)))}});

/* ================= signature à distance ================= */
function randTok(){const a=new Uint8Array(20),c='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';crypto.getRandomValues(a);return Array.from(a,b=>c[b%62]).join('')}
async function sendRemoteSign(){
 if(!user){toast('Connectez-vous d\'abord : Réglages → Compte en ligne');return}
 if(!D.clientId){toast('Choisissez d\'abord le client');return}if(!D.lines.length){toast('Le devis est vide');return}
 const c=calc(D),cl=S.clients[D.clientId]||{},tok=D.remote?.status==='pending'?D.remote.token:randTok(),me=S.me;
 const snap={owner:user.uid,status:'pending',devisId:D.id,no:D.no,date:D.date,valid:num(D.valid),obj:D.obj||'',chantier:D.chantier||'',
  me:{nom:me.nom||'',adr:me.adr||'',tel:me.tel||'',mail:me.mail||'',siret:me.siret||'',tva:me.tva||'',ass:me.ass||'',logo:me.logo||''},client:{nom:cl.nom||'',adr:cl.adr||''},
  lines:D.lines.map(l=>({d:l.d||'',q:num(l.q),u:l.u||'',p:num(l.p),t:num(l.t),k:l.k||'',opt:!!l.opt,inc:!!l.inc})),franchise:!!D.franchise,remise:num(D.remise),acompte:num(D.acompte),
  tots:{ht:c.ht,rem:c.rem,base:c.base,tv:c.tv,ttc:c.ttc,ac:c.ac,opt:c.opt},cond:D.cond||'',notes:D.notes||'',created:firebase.firestore.FieldValue.serverTimestamp()};
 try{toast('Création du lien…');await withTimeout(fdb.collection('sign').doc(tok).set(snap),15000)}catch(e){toast('Envoi impossible : vérifiez la connexion internet');return}
 D.remote={token:tok,at:today(),status:'pending'};if(D.statut==='brouillon'){D.statut='envoye';D.envoyeAt=today()}persistD();renderEdit();
 const msg=`Bonjour${cl.nom?' '+cl.nom:''},\nVoici mon devis n° ${D.no}${D.obj?' ('+D.obj+')':''} d'un montant de ${eur(c.ttc)} ${D.franchise?'net':'TTC'}.\nVous pouvez le consulter et le signer en ligne ici :\n${WEB_URL}signer.html#${tok}\nCordialement,${me.nom?'\n'+me.nom:''}${me.tel?' – '+me.tel:''}`;
 if(cl.tel)openUrl(waLink(cl.tel,msg));else shareText(msg)}
async function cancelRemoteSign(){if(!D.remote)return;if(!await ask('Annuler le lien de signature ? Le client ne pourra plus signer avec ce lien.','Annuler le lien'))return;
 try{if(user)await withTimeout(fdb.collection('sign').doc(D.remote.token).delete(),15000)}catch(e){toast('Connexion nécessaire pour annuler le lien');return}D.remote=null;persistD();renderSig()}
function applySign(id,s){const d=Object.values(S.devis).find(x=>x.remote?.token===id);if(!d||d.remote.status!=='pending')return;
 if(s.status==='signed'){const at=s.answeredAt&&s.answeredAt.toDate?s.answeredAt.toDate():new Date();d.sign={img:s.sig?.img||'',nom:s.sig?.nom||'',date:iso(at),remote:true,at:at.toISOString()};d.statut='accepte';d.acceptedAt=iso(at);d.remote.status='signed';persist();render();toast(`Le devis ${d.no} vient d'être signé par le client !`)}
 else if(s.status==='refused'){d.statut='refuse';d.remote.status='refused';persist();render();toast(`Le client ne donne pas suite au devis ${d.no}`)}}

/* ================= migration des données ================= */
function migrate(){if((S.catV||1)<2){for(const c of S.cat){const d=DEFAULT_CAT.find(x=>x.d===c.d);if(d&&!c.comp&&c.h==null){c.comp=clone(d.comp);c.h=d.h}}S.catV=2;persist(false,true)}}

/* ================= sauvegarde automatique (Google Drive ou autre) ================= */
const canAuto=()=>isApp&&!!Android.chooseBackupFile;
let bkBusy=false,bkRev=0,bkManual=false;
async function backupJson(){const images={};for(const id of Object.keys(S.photos)){const v=await imgGet(id);if(v)images[id]=v}return JSON.stringify({app:'carrelage',v:1,date:new Date().toISOString(),state:S,images})}
async function autoBackup(force){if(!canAuto()||bkBusy||!Android.backupTarget())return;
 if(!force&&(S.autoAt===today()||(S.rev||0)===S.autoRev))return;
 bkBusy=true;bkManual=!!force;bkRev=S.rev||0;try{Android.writeBackup(await backupJson())}catch(e){bkBusy=false;toast('Sauvegarde impossible : '+e.message)}}
window.onAutoBackup=(ok,msg)=>{bkBusy=false;if(ok){S.autoAt=today();S.autoRev=bkRev;S.lastBackup=today();persist(true,true);if(bkManual)toast('Sauvegarde envoyée')}else toast('Sauvegarde automatique impossible : '+msg);if(V==='reg')renderReg();if(V==='agenda')renderHome()};
window.onBackupTarget=name=>{if(!name)toast('Aucun emplacement choisi');else if(name[0]==='!')toast('Cet emplacement ne permet pas la sauvegarde automatique. Choisissez Google Drive ou un dossier du téléphone.');else{toast('Sauvegarde automatique vers « '+name+' »');autoBackup(true)}renderReg()};
function renderAutoBk(){const el=$('#autoBk');if(!canAuto()){el.innerHTML='<p class="muted" style="margin:0">La sauvegarde automatique fonctionne dans l\'application Android.</p>';return}
 const t=Android.backupTarget();
 el.innerHTML=t?`<div class="mg"><span>Sauvegarde automatique activée : <b>${esc(t)}</b>${S.autoAt?`<br><span class="muted">Dernière : ${esc(frDate(S.autoAt))}</span>`:''}</span></div><div class="acts" style="margin:8px 0 0"><button id="abNow">Sauvegarder maintenant</button><button id="abCh">Changer d'emplacement</button><button id="abOff" class="danger wide">Désactiver</button></div>`
  :`<p style="margin:0 0 8px">Choisissez <b>une seule fois</b> un fichier sur votre Google Drive : l'appli le mettra à jour toute seule chaque jour où vous l'utilisez.</p><button class="go" id="abOn" style="width:100%">Activer la sauvegarde automatique</button>`}
$('#autoBk').addEventListener('click',async e=>{const id=e.target.id;
 if(id==='abOn'||id==='abCh'){toast('Choisissez « Drive », puis un dossier, puis Enregistrer');Android.chooseBackupFile()}
 else if(id==='abNow'){toast('Sauvegarde en cours…');autoBackup(true)}
 else if(id==='abOff'){if(await ask('Désactiver la sauvegarde automatique ? Le fichier déjà enregistré reste sur votre Drive.','Désactiver')){Android.clearBackupTarget();renderReg()}}});

/* ================= démarrage ================= */
(async()=>{
 try{await IDB.open();const st=await IDB.get('kv','state');if(st)S=Object.assign(S,st);await libLoad()}
 catch(e){IDB.db=null;try{const x=JSON.parse(localStorage.getItem('carrelage.state'));if(x)S=Object.assign(S,x)}catch(_){}toast('Stockage limité : faites des sauvegardes')}
 migrate();render();setTimeout(()=>autoBackup(false),4000);if(S.acct)fbLoad().catch(()=>setSyncState('Hors connexion'));
})();
}
