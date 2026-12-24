(function(){
const SB='https://gjvxwijhowbyhfwlybvt.supabase.co/rest/v1/', KEY='sb_publishable_MApC_iB8eu_2nHWhnE3iaA_PzRLqS2y';
const T={
FR:{nom:'Votre nom',org:'Votre association (facultatif)',nomAsbl:"Nom de l'ASBL",mail:'Adresse courriel',mailAsbl:"Adresse courriel de l'ASBL (la sienne)",com:'Votre commentaire ou le texte proposé',c:'Commenter',a:'Amender',verif:'Claude vérifie chaque commentaire avant sa publication.',merci:'Merci. Votre texte apparaîtra après vérification.',err:"L'envoi n'a pas fonctionné. Réessayez.",champs:'Écrivez votre nom et votre texte.',champsI:'Écrivez votre nom et une adresse courriel valide.',vide:'Aucun commentaire pour le moment sur ce paragraphe.',kc:'commentaire',ka:'amendement',insc:"S'inscrire",ok:'Merci, votre inscription est enregistrée.',asbl:"Confirmez depuis l'adresse de l'ASBL",priv:'Votre adresse sert seulement à vous recontacter pour Sortir du squat. Pour la retirer : francois@ballal.be'},
NL:{nom:'Uw naam',org:'Uw vereniging (niet verplicht)',nomAsbl:'Naam van de vzw',mail:'E-mailadres',mailAsbl:'E-mailadres van de vzw (haar eigen adres)',com:'Uw reactie of voorgestelde tekst',c:'Reageren',a:'Amenderen',verif:'Claude controleert elke reactie vóór publicatie.',merci:'Dank u. Uw tekst verschijnt na controle.',err:'Verzenden is mislukt. Probeer opnieuw.',champs:'Vul uw naam en uw tekst in.',champsI:'Vul uw naam en een geldig e-mailadres in.',vide:'Nog geen reacties op deze alinea.',kc:'reactie',ka:'amendement',insc:'Inschrijven',ok:'Dank u, uw inschrijving is geregistreerd.',asbl:'Bevestig vanaf het adres van de vzw',priv:'Uw adres dient alleen om u te contacteren over dit project. Verwijderen: francois@ballal.be'},
DE:{nom:'Ihr Name',org:'Ihr Verein (freiwillig)',nomAsbl:'Name des Vereins',mail:'E-Mail-Adresse',mailAsbl:'E-Mail-Adresse des Vereins (seine eigene)',com:'Ihr Kommentar oder Textvorschlag',c:'Kommentieren',a:'Änderung vorschlagen',verif:'Claude prüft jeden Kommentar vor der Veröffentlichung.',merci:'Danke. Ihr Text erscheint nach der Prüfung.',err:'Das Senden ist fehlgeschlagen. Bitte erneut versuchen.',champs:'Bitte Name und Text eingeben.',champsI:'Bitte Name und gültige E-Mail-Adresse eingeben.',vide:'Noch keine Kommentare zu diesem Absatz.',kc:'Kommentar',ka:'Änderung',insc:'Anmelden',ok:'Danke, Ihre Anmeldung ist gespeichert.',asbl:'Von der Adresse des Vereins bestätigen',priv:'Ihre Adresse dient nur dazu, Sie zu diesem Projekt zu kontaktieren. Löschen: francois@ballal.be'},
EN:{nom:'Your name',org:'Your organisation (optional)',nomAsbl:'Name of the non-profit',mail:'Email address',mailAsbl:"The non-profit's own email address",com:'Your comment or proposed wording',c:'Comment',a:'Amend',verif:'Claude checks every comment before it is published.',merci:'Thank you. Your text will appear once checked.',err:'Sending failed. Please try again.',champs:'Please enter your name and your text.',champsI:'Please enter your name and a valid email address.',vide:'No comments on this paragraph yet.',kc:'comment',ka:'amendment',insc:'Sign up',ok:'Thank you, your sign-up is recorded.',asbl:"Confirm from the non-profit's address",priv:'Your address is only used to contact you about this project. To remove it: francois@ballal.be'}};
class DCLogic{setState(o){Object.assign(this.state,o);draw();}}
window.DCLogic=DCLogic;
let comp,tpl,mode,cache={},brouillon={};
const root=document.getElementById('app');
const get=(p,c)=>p.trim().split('.').reduce((o,k)=>o==null?o:o[k],c);
function walk(n,c){
 if(n.nodeType===3){if(n.nodeValue.includes('{{'))n.nodeValue=n.nodeValue.replace(/{{([^}]*)}}/g,(m,p)=>get(p,c)??'');return}
 if(n.nodeType!==1)return;
 const t=n.localName;
 if(t==='x-if'){const v=n.getAttribute('value').replace(/[{}]/g,'');if(get(v,c)){[...n.childNodes].forEach(k=>walk(k,c));n.replaceWith(...n.childNodes)}else n.remove();return}
 if(t==='x-for'){const l=get(n.getAttribute('list').replace(/[{}]/g,''),c)||[],as=n.getAttribute('as'),out=[];for(const it of l)for(const k of n.childNodes){const d=document.createElement('div');d.appendChild(k.cloneNode(true));walk(d.firstChild,{...c,[as]:it});out.push(...d.childNodes)}n.replaceWith(...out);return}
 for(const a of [...n.attributes]){if(!a.value.includes('{{'))continue;
  if(a.name.startsWith('on')){const f=get(a.value.replace(/[{}]/g,''),c);n.removeAttribute(a.name);if(typeof f==='function'){(n._h||(n._h={}))[a.name.slice(2)]=f}continue}
  n.setAttribute(a.name,a.value.replace(/{{([^}]*)}}/g,(m,p)=>{const v=get(p,c);return typeof v==='function'?'':v??''}))}
 [...n.childNodes].forEach(k=>walk(k,c));
}
function morph(a,b){
 const A=[...a.childNodes],B=[...b.childNodes];
 B.forEach((y,i)=>{const x=A[i];
  if(!x){a.appendChild(y);return}
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(y.nodeType===1&&((y.getAttribute('style')||'').includes('tourner')&&x.textContent!==y.textContent||x.getAttribute('data-sds')!==y.getAttribute('data-sds')))){a.replaceChild(y,x);return}
  if(x.nodeType===3){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;return}
  if(x.nodeType!==1)return;
  for(const at of [...x.attributes])if(!y.hasAttribute(at.name))x.removeAttribute(at.name);
  for(const at of y.attributes)if(x.getAttribute(at.name)!==at.value){x.setAttribute(at.name,at.value);if(at.name==='value'&&x!==document.activeElement)x.value=at.value}
  x._h=y._h;
  if(!x.hasAttribute('data-sds'))morph(x,y);
 });
 for(let i=A.length-1;i>=B.length;i--)A[i].remove();
}
function draw(){
 const v=comp.renderVals(),f=tpl.content.cloneNode(true),d=document.createElement('div');d.appendChild(f);
 [...d.childNodes].forEach(k=>walk(k,v));morph(root,d);
 const s=comp.state;document.documentElement.lang=s.lang.toLowerCase();try{localStorage.setItem('sds-lang',s.lang)}catch(e){}
 root.querySelectorAll('[data-sds="fil"]').forEach(fil);root.querySelectorAll('[data-sds="insc"]').forEach(insc);if(window.SDSGalaxie)root.querySelectorAll('[data-sds="galaxie"]').forEach(b=>SDSGalaxie(b,v,s));
}
for(const ev of ['click','input'])root.addEventListener(ev,e=>{let n=e.target;while(n&&n!==root){const f=n._h&&n._h[ev];if(f){f({currentTarget:n,target:e.target,preventDefault(){e.preventDefault()}});return}n=n.parentNode}});
function el(tag,attrs,...kids){const n=document.createElement(tag);for(const k in attrs||{})k==='style'?n.style.cssText=attrs[k]:n.setAttribute(k,attrs[k]);n.append(...kids);return n}
const CH='min-height:44px;box-sizing:border-box;width:100%;border:1px solid #6B7079;border-radius:6px;padding:8px 10px;font:inherit;font-weight:400;font-size:16px;background:#fff';
function champ(lib,key,type){const i=el(type==='area'?'textarea':'input',{style:CH,...(type==='area'?{rows:3,maxlength:5000}:{type:type||'text',maxlength:160})});i.value=brouillon[key]||'';i.addEventListener('input',()=>brouillon[key]=i.value);return [el('label',{style:'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;flex:1;min-width:0'},lib,i),i]}
const piege=()=>el('input',{type:'text',tabindex:'-1',autocomplete:'off','aria-hidden':'true',name:'site',style:'position:absolute;left:-9999px'});
async function post(table,body){const r=await fetch(SB+table,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(body)});if(!r.ok)throw new Error(r.status)}
function fil(box){
 const s=comp.state,k=s.open,l=T[s.lang];if(!k)return;const id=k+s.lang;if(box.dataset.id===id)return;box.dataset.id=id;
 const liste=el('div',{style:'display:flex;flex-direction:column;gap:8px'});
 const montre=rows=>{liste.textContent='';if(!rows.length){liste.append(el('p',{style:'margin:0;font-size:13px;color:#4B5059'},l.vide));return}
  for(const r of rows)liste.append(el('div',{style:'display:flex;flex-direction:column;gap:4px;padding:12px;background:#fff;border:1px solid #D9DCE1;border-radius:6px'},el('div',{style:'font-size:12px;font-weight:700'},r.nom+(r.organisation?' ('+r.organisation+')':''),el('span',{style:'font-weight:400;color:#4B5059'},' · '+(r.genre==='amendement'?l.ka:l.kc))),el('div',{style:'font-size:13px;line-height:1.45;white-space:pre-wrap;'+(r.genre==='amendement'?'background:#FFF3C4':'')},r.texte)))};
 if(cache[k])montre(cache[k]);else fetch(SB+'sds_amendements?select=genre,texte,nom,organisation&bloc=eq.p'+k+'&order=id',{headers:{apikey:KEY}}).then(r=>r.ok?r.json():[]).then(j=>{cache[k]=j;montre(j)}).catch(()=>montre([]));
 const [ln,n]=champ(l.nom,'nom'),[lo,o]=champ(l.org,'org'),[lt,t]=champ(l.com,'t'+k,'area'),h=piege(),msg=el('p',{role:'status',style:'margin:0;font-size:13px;font-weight:700'});
 const btn=(txt,genre,st)=>{const b=el('button',{type:'button',style:st},txt);b.addEventListener('click',async()=>{if(h.value)return;if(n.value.trim().length<2||t.value.trim().length<2){msg.textContent=l.champs;return}b.disabled=true;
   try{await post('sds_amendements',{langue:s.lang.toLowerCase(),bloc:'p'+k,genre,texte:t.value.trim(),nom:n.value.trim().slice(0,120),organisation:o.value.trim()||null});t.value='';delete brouillon['t'+k];msg.textContent=l.merci}catch(e){msg.textContent=l.err}b.disabled=false});return b};
 box.replaceChildren(liste,ln,lo,lt,h,el('p',{style:'margin:0;font-size:12px;line-height:1.45;color:#4B5059'},l.verif),el('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},btn(l.c,'commentaire','min-height:44px;padding:0 16px;background:#1F3FD6;color:#fff;border:0;border-radius:6px;font:inherit;font-size:14px;font-weight:700;cursor:pointer'),btn(l.a,'amendement','min-height:44px;padding:0 8px;background:none;border:0;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer')),msg);
}
function insc(box){
 const s=comp.state,l=T[s.lang],id=s.role+s.lang;if(box.dataset.id===id)return;box.dataset.id=id;
 const asbl=s.role===2,[ln,n]=champ(asbl?l.nomAsbl:l.nom,asbl?'asbl':'nom'),[lm,m]=champ(asbl?l.mailAsbl:l.mail,asbl?'mailAsbl':'mail','email'),h=piege(),msg=el('div',{role:'status',style:'font-size:14px;font-weight:700;display:flex;flex-direction:column;gap:8px'});
 const b=el('button',{type:'button',style:'min-height:48px;padding:0 26px;background:#1F3FD6;color:#fff;border:0;border-radius:6px;font:inherit;font-size:16px;font-weight:700;cursor:pointer'},l.insc);
 b.addEventListener('click',async()=>{if(h.value)return;const nom=n.value.trim(),mail=m.value.trim();if(nom.length<2||!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(mail)){msg.textContent=l.champsI;return}b.disabled=true;
  try{await post('sds_inscriptions',{genre:['citoyen','chercheur','asbl'][s.role],nom,organisation:asbl?nom:null,email:mail,langue:s.lang.toLowerCase()});msg.textContent=l.ok;
   if(asbl)msg.append(el('a',{href:'mailto:francois@ballal.be?subject='+encodeURIComponent('Sortir du squat — '+nom)+'&body='+encodeURIComponent(nom+' <'+mail+'>')},l.asbl))}catch(e){msg.textContent=l.err}b.disabled=false});
 box.replaceChildren(ln,lm,h,b,msg,el('p',{style:'margin:0;font-size:12px;color:#4B5059;line-height:1.45'},l.priv));
}
const fit=()=>{const w=document.documentElement.clientWidth,m=w<760?'mobile':'desktop',base=m==='mobile'?390:1440;root.style.width=base+'px';root.style.zoom=Math.min(w/base,m==='mobile'?1.4:1);root.style.margin='0 auto';return m};
const script=src=>new Promise((ok,ko)=>{const s=el('script',{src});s.onload=ok;s.onerror=ko;document.head.append(s)});
async function start(){
 const m=fit();if(m===mode)return;mode=m;const old=comp&&comp.state;
 await script(m+'.js');const B=window.BOARDS[m];
 tpl=document.createElement('template');tpl.innerHTML=B.tpl;comp=new (B.make(DCLogic))();
 let lang=(new URLSearchParams(location.search).get('lang')||'').toUpperCase();
 if(!T[lang]){try{lang=localStorage.getItem('sds-lang')}catch(e){}}
 if(!T[lang])lang=(navigator.language||'fr').slice(0,2).toUpperCase();
 comp.state.lang=T[lang]?lang:'FR';if(old)Object.assign(comp.state,old);
 root.textContent='';root.hidden=false;draw();const lec=document.getElementById('lecture');if(lec)lec.remove();
}
let tm;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(start,150)});
start();
})();
