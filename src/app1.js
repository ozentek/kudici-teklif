// ---------- Yardımcılar ----------
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o??null));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayStr=()=>dstr(new Date());
const pdate=s=>{const [y,m,d]=String(s||todayStr()).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=pdate(s);d.setDate(d.getDate()+Number(n||0));return dstr(d)};
const fdate=s=>{if(!s)return '';const d=pdate(s);return pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear()};
const num=v=>{if(typeof v==='number')return isFinite(v)?v:0;let s=String(v??'').trim().replace(/\s/g,'');if(!s)return 0;
 if(s.includes(',')){s=s.replace(/\./g,'').replace(',','.')}else if(/^\d{1,3}(\.\d{3})+$/.test(s)){s=s.replace(/\./g,'')}
 const n=parseFloat(s.replace(/[^\d.\-]/g,''));return isFinite(n)?n:0};
const r2=x=>Math.round((Number(x)+Number.EPSILON)*100)/100;
const loc=l=>l==='en'?'en-US':'tr-TR';
const money=(v,cur='TRY',l='tr')=>{try{return new Intl.NumberFormat(loc(l),{style:'currency',currency:cur,minimumFractionDigits:2,maximumFractionDigits:2}).format(v||0)}catch{return (v||0).toFixed(2)+' '+cur}};
const nf=(v,l='tr',d=2)=>new Intl.NumberFormat(loc(l),{minimumFractionDigits:0,maximumFractionDigits:d}).format(v||0);
const tx=(o,l='tr')=>o==null?'':(typeof o==='string'?o:(o[l]||o.tr||o.en||''));
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const fnameSafe=s=>String(s).replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
const IC={
 home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 down:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 up:'<path d="m6 15 6-6 6 6"/>',dn:'<path d="m6 9 6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',wa:'<path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',sec:'<path d="M4 6h16M4 12h10M4 18h7"/>',
 rev:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',print:'<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
 pct:'<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',up2:'<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>'
};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const SOC={web:{tr:'Web sitesi',en:'Website'},instagram:{tr:'Instagram',en:'Instagram'},facebook:{tr:'Facebook',en:'Facebook'},linkedin:{tr:'LinkedIn',en:'LinkedIn'},youtube:{tr:'YouTube',en:'YouTube'},tiktok:{tr:'TikTok',en:'TikTok'},x:{tr:'X',en:'X'},whatsapp:{tr:'WhatsApp',en:'WhatsApp'},email:{tr:'E-posta',en:'E-mail'},phone:{tr:'Telefon',en:'Phone'},maps:{tr:'Konum',en:'Location'},catalog:{tr:'Katalog',en:'Catalogue'},other:{tr:'Bağlantı',en:'Link'}};
const UNITS={adet:{tr:'adet',en:'pcs'},'takım':{tr:'takım',en:'set'},m2:{tr:'m²',en:'m²'},'mtül':{tr:'mtül',en:'lm'},m3:{tr:'m³',en:'m³'},kg:{tr:'kg',en:'kg'},paket:{tr:'paket',en:'pack'},sefer:{tr:'sefer',en:'trip'}};
const L={
 tr:{title:'FİYAT TEKLİFİ',no:'Teklif No',date:'Tarih',valid:'Geçerlilik',rev:'Rev.',cust:'Müşteri',det:'Teklif Detayı',company:'Firma',contact:'Yetkili',phone:'Telefon',email:'E-posta',addr:'Adres',tax:'V.D. / No',country:'Ülke',project:'Proje',subject:'Konu',prep:'Hazırlayan',delivery:'Teslim süresi',payment:'Ödeme',inco:'Teslim şekli',place:'Teslim yeri',cur:'Para birimi',img:'Görsel',prod:'Ürün / Açıklama',qty:'Miktar',unitp:'Birim Fiyat',disc:'İsk.',amount:'Tutar',gross:'Ara Toplam',lineDisc:'Satır İskontosu',sub:'Ara Toplam',gdisc:'Genel İskonto',ship:'Nakliye',inst:'Montaj',vat:'KDV',total:'GENEL TOPLAM',clauses:'Teklif Şartları',bank:'Banka Bilgileri',notes:'Notlar',sigA:'Teklifi Veren',sigB:'Müşteri Onayı',sigBn:'Kaşe / İmza / Tarih',color:'Renk',approx:'Yaklaşık',rate:'Kur',dims:'Ölçü',iban:'IBAN',holder:'Hesap sahibi'},
 en:{title:'PRICE QUOTATION',no:'Quotation No',date:'Date',valid:'Valid until',rev:'Rev.',cust:'Customer',det:'Quotation Details',company:'Company',contact:'Contact',phone:'Phone',email:'E-mail',addr:'Address',tax:'Tax Office / No',country:'Country',project:'Project',subject:'Subject',prep:'Prepared by',delivery:'Lead time',payment:'Payment',inco:'Incoterms',place:'Delivery place',cur:'Currency',img:'Image',prod:'Product / Description',qty:'Qty',unitp:'Unit Price',disc:'Disc.',amount:'Amount',gross:'Subtotal',lineDisc:'Line discounts',sub:'Subtotal',gdisc:'Discount',ship:'Freight',inst:'Installation',vat:'VAT',total:'GRAND TOTAL',clauses:'Terms & Conditions',bank:'Bank Details',notes:'Notes',sigA:'Issued by',sigB:'Customer Approval',sigBn:'Stamp / Signature / Date',color:'Colour',approx:'Approx.',rate:'Rate',dims:'Size',iban:'IBAN',holder:'Account holder'}
};
// ---------- Sayıyı yazıya çevir ----------
function trWords(n){const b=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],o=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'],g=['','bin','milyon','milyar','trilyon'];
 if(!n)return 'sıfır';const p=[];let i=0;while(n>0){const k=n%1000;if(k){const y=Math.floor(k/100),t=Math.floor(k%100/10),u=k%10;
 let s=[y?(y>1?b[y]+' ':'')+'yüz':'',o[t],b[u]].filter(Boolean).join(' ');if(i===1&&k===1)s='';p.unshift([s,g[i]].filter(Boolean).join(' '))}n=Math.floor(n/1000);i++}return p.join(' ')}
function enWords(n){const a=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],t=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'],g=['','thousand','million','billion','trillion'];
 if(!n)return 'zero';const h=k=>{let s='';if(k>=100){s+=a[Math.floor(k/100)]+' hundred';k%=100;if(k)s+=' and '}if(k>=20){s+=t[Math.floor(k/10)];if(k%10)s+='-'+a[k%10]}else if(k)s+=a[k];return s};
 const p=[];let i=0;while(n>0){const k=n%1000;if(k)p.unshift(h(k)+(g[i]?' '+g[i]:''));n=Math.floor(n/1000);i++}return p.join(' ')}
function words(v,cur,l){v=Math.max(0,v||0);const i=Math.floor(v+1e-9),c=Math.round((v-i)*100),cn=CURS[cur]||CURS.TRY;
 if(l==='en')return 'Say: '+cap(enWords(i))+' '+cn.en+(c?' and '+enWords(c)+' '+cn.sub.en:'')+' only.';
 return 'Yalnız: '+trWords(i)+' '+cn.tr+(c?' '+trWords(c)+' '+cn.sub.tr:'')+'.'}

// ---------- Depolama (bulut db / yerel) ----------
const LKEY='kudici_teklif_v1',CKEY='kudici_cache_v1';
let S={settings:null,users:null,products:{},customers:{},quotes:{}};
// mode: init | local (bu cihaz) | gs (ortak Google tablosu) | connecting/db (Claude bulutu)
const ST={mode:'init',db:null,synced:false,wait:new Set(['products','customers','quotes','settings','users']),dl:null,desk:null};
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const norm=o=>({settings:o?.settings||null,users:o?.users||null,products:o?.products||{},customers:o?.customers||{},quotes:o?.quotes||{}});
let persistT;function persist(){if(ST.mode==='gs'){clearTimeout(persistT);persistT=setTimeout(()=>{if(SES)lsSet(GCACHE,{S,own:QOWN,rev:GREV,me:SES})},300);return}clearTimeout(persistT);persistT=setTimeout(()=>lsSet(ST.mode==='db'?CKEY:LKEY,S),300)}
const WQ={};
function queue(k,fn){const p=(WQ[k]||Promise.resolve()).then(fn,fn);WQ[k]=p.catch(()=>{});return p}
function canWrite(){if(ST.mode==='db'&&!ST.synced){toast('Bulut verileri henüz yükleniyor. Birkaç saniye sonra tekrar deneyin.');return false}return ST.mode==='db'||ST.mode==='local'||(ST.mode==='gs'&&!!SES)}
async function put(col,id,obj){
 if(!canWrite())throw new Error('notready');
 obj=clone(obj);
 const one={settings:'app/settings',users:'app/users'}[col];
 if(one)S[col]=obj;else S[col][id]=obj;
 persist();
 if(ST.mode==='gs'){try{const j=await queue(col+'/'+id,()=>gs('put',{col,id,data:obj,ozet:gsOzet(col,obj)}));if(j.rev===GREV+1)GREV=j.rev}
  catch(e){toast('Kaydedilemedi: '+e.message,{ms:6000});gsLoad(true).then(()=>remote('all')).catch(()=>{});throw e}return}
 if(ST.mode==='db'){const ref=one?ST.db.doc(one):ST.db.collection(col).doc(id);
  try{await queue(ref.path,()=>ref.set(obj))}catch(e){
   if(e?.code==='unavailable'){await sleep(600+Math.random()*900);try{await ref.set(obj);return}catch(e2){e=e2}}
   toast('Buluta kaydedilemedi ('+(e?.code||'hata')+'). '+(e?.code==='quota_exceeded'?'Depolama sınırı dolu: eski teklifleri silin.':'Bağlantınızı kontrol edin.'));throw e}}
}
async function del(col,id){
 if(!canWrite())throw new Error('notready');
 delete S[col][id];persist();
 if(ST.mode==='gs'){try{const j=await queue(col+'/'+id,()=>gs('del',{col,id}));if(j.rev===GREV+1)GREV=j.rev}
  catch(e){toast('Silinemedi: '+e.message,{ms:6000});gsLoad(true).then(()=>remote('all')).catch(()=>{});throw e}return}
 if(ST.mode==='db'){const ref=ST.db.collection(col).doc(id);try{await queue(ref.path,()=>ref.delete())}catch(e){toast('Silinemedi ('+(e?.code||'hata')+')');throw e}}
}
function setSync(kind,text){const el=$('#sync');el.className=kind;el.querySelector('span').textContent=text;const t=$('#sync2');t.textContent=kind==='ok'?'Bulut ✓':kind==='loc'?'Yerel':'Bağlanıyor';}
function startLocal(fallback){S=norm(lsGet(LKEY));ST.mode='local';ST.synced=true;
 // src/ayarlar.json'daki firma/banka ayarları: her cihazda, yeni sürümü ilk görüldüğünde bir kez yüklenir.
 if(typeof AYAR!=='undefined'&&AYAR&&lsGet('kudici_ayar_v')!==AYAR_V){S.settings=clone(AYAR);persist();lsSet('kudici_ayar_v',AYAR_V)}setSync('loc',fallback?'Yerel mod: veriler bu cihazda':'Veriler bu cihazda kayıtlı');route()}
// ---------- Ortak veritabanı: Google Tablolar (google/Kod.gs) ----------
const GSCFG=window.KUDICI_GS&&window.KUDICI_GS.url?window.KUDICI_GS:null;
const GTOK='kudici_gs_token',GCACHE='kudici_gs_cache';let QOWN={},POLL=null,GREV=0;
async function gs(a,p={}){let r;
 try{r=await fetch(GSCFG.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a,t:lsGet(GTOK),...p}),redirect:'follow'})}
 catch{throw new Error('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.')}
 let j;try{j=await r.json()}catch{throw new Error('Sunucudan geçersiz yanıt geldi ('+r.status+'). Google dağıtım ayarlarını kontrol edin.')}
 if(!j.ok){const e=new Error(j.err||'Sunucu hatası');e.code=j.code;if(j.code==='auth'&&a!=='login'&&SES)gsKicked(j.err);throw e}return j}
function gsKicked(msg){clearInterval(POLL);try{localStorage.removeItem(GTOK);localStorage.removeItem(GCACHE)}catch{}SES=null;ED=null;GREV=0;QOWN={};
 S={settings:null,users:null,products:{},customers:{},quotes:{}};setSync('','Giriş bekleniyor');route();if(msg)toast(msg,{ms:6000})}
function gsApply(j){if(j.me&&SES){SES={...SES,...j.me}}
 if(j.users)S.profiles=j.users;if(j.same)return false;GREV=j.rev;const d=j.data||{};
 S={settings:d.settings||null,users:null,products:d.products||{},customers:d.customers||{},quotes:d.quotes||{},profiles:j.users||S.profiles||[]};QOWN=d.owners||{};persist();return true}
async function gsLoad(force){return gsApply(await gs('load',{rev:force?0:GREV}))}
async function gsAfterLogin(me){if(me)SES={...me};const j=await gs('load',{rev:0});SES={...(SES||{}),...j.me};gsApply(j);
 // İlk kurulum: ortak tabloda henüz ayar yoksa firma/banka ayarlarını src/ayarlar.json'dan yükle.
 if(!S.settings&&SES.role==='admin'&&typeof AYAR!=='undefined'&&AYAR){try{await put('settings','settings',AYAR)}catch{}}
 setSync('ok','Ortak tablo bağlı (Google)');clearInterval(POLL);POLL=setInterval(gsPoll,45000);setTimeout(gsMigrate,800);return true}
async function gsPoll(){if(document.hidden||!SES||ST.mode!=='gs')return;try{if(await gsLoad(false))remote('all');else if(curView()==='ayarlar'&&!SD.dirty&&!$('.mb'))remote('users');setSync('ok','Ortak tablo bağlı (Google)')}catch(e){if(e.code!=='auth')setSync('','Bağlantı bekleniyor…')}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)gsPoll()});
const ownerName=qid=>{const u=QOWN[qid];if(!u)return'';const p=(S.profiles||[]).find(x=>x.u===u);return p?(p.name||p.u):u};
const can=k=>!!SES&&(SES.role==='admin'||(ST.mode==='gs'?!!SES.perms?.[k]:k==='cust'));
// Teklifi değiştirebilir mi: yönetici, hazırlayan ya da "başkalarının tekliflerini değiştirebilir" izni olan.
const canEditQ=q=>ST.mode!=='gs'||!S.quotes[q.id]||SES?.role==='admin'||QOWN[q.id]===SES?.u||can('editAll');
const canDelQ=q=>ST.mode!=='gs'||SES?.role==='admin'||can('del')&&(QOWN[q.id]===SES?.u||can('editAll'));
const gsOzet=(col,obj)=>col==='quotes'?{total:r2(calc(obj).total)}:undefined;
async function gsPutMany(items,onStep){let n=0;const errs=[];for(let i=0;i<items.length;i+=25){const part=items.slice(i,i+25);
  const j=await gs('putMany',{items:part.map(x=>({...x,ozet:gsOzet(x.col,x.data)}))});n+=j.n;errs.push(...(j.errors||[]));onStep&&onStep(n)}
 await gsLoad(true);return {n,errs}}
// Bu cihazda daha önce yerel modda hazırlanmış teklif/müşteri varsa ortak tabloya aktarmayı öner (bir kez).
async function gsMigrate(){const L=lsGet(LKEY);if(!SES||!L||lsGet('kudici_gs_aktarildi'))return;
 const items=[];for(const col of ['quotes','customers'])for(const [id,o] of Object.entries(L[col]||{}))if(!S[col][id])items.push({col,id,data:o});
 if(SES.role==='admin')for(const [id,o] of Object.entries(L.products||{}))if(!S.products[id])items.push({col:'products',id,data:o});
 if(!items.length){lsSet('kudici_gs_aktarildi',true);return}
 const nq=items.filter(x=>x.col==='quotes').length,nc=items.filter(x=>x.col==='customers').length;
 if(!await ask('Bu cihazdaki kayıtlar aktarılsın mı?',`Bu cihazda daha önce hazırlanmış ${nq} teklif ve ${nc} müşteri var. Ortak tabloya aktarılırsa herkes görebilir. Aktarılmazsa bu cihazda saklanmaya devam eder; sonra Ayarlar > Yedekleme ile de aktarabilirsiniz.`,'Aktar'))return;
 try{const r=await gsPutMany(items,n=>toast(n+' kayıt aktarıldı…',{ms:1500}));lsSet('kudici_gs_aktarildi',true);renderView();toast(r.n+' kayıt ortak tabloya aktarıldı'+(r.errs.length?' ('+r.errs.length+' kayıt yetki nedeniyle aktarılamadı)':''),{ms:6000})}catch(e){toast('Aktarım yarıda kaldı: '+e.message,{ms:6000})}}
async function initStore(){
 if(GSCFG){ST.mode='gs';ST.synced=true;SES=null;
  const c=lsGet(GCACHE);
  if(lsGet(GTOK)&&c&&c.me){S=norm(c.S);S.profiles=c.S?.profiles||[];QOWN=c.own||{};GREV=c.rev||0;SES={...c.me};setSync('','Sunucuya bağlanıyor…');route()}
  else setSync('','Giriş bekleniyor');
  if(lsGet(GTOK)){try{await gsAfterLogin(null);route()}
   catch(e){if(e.code!=='auth'){toast(e.message,{ms:6000});setSync('','Bağlantı bekleniyor…');clearInterval(POLL);POLL=setInterval(gsPoll,45000)}}}
  if(!SES)route();return}
 const hasC=typeof window.claude==='object'&&window.claude&&typeof window.claude.use==='function';
 if(!hasC){startLocal(false);return}
 const cache=lsGet(CKEY);if(cache)S=norm(cache);
 ST.mode='connecting';setSync('','Buluta bağlanıyor…');route();
 claude.use('downloads').then(d=>{ST.dl=d}).catch(()=>{});
 claude.use('desktop').then(async d=>{ST.desk=d;try{const s=await d?.install?.state();if(s==='available'){const b=$('#instBtn');b.hidden=false;b.textContent='Masaüstü uygulaması olarak kur';b.onclick=()=>d.install.request().catch(()=>{})}else if(s==='installed'&&d.install.open){const b=$('#instBtn');b.hidden=false;b.textContent='Masaüstü uygulamasını aç';b.onclick=()=>d.install.open()}}catch{}}).catch(()=>{});
 let db=null;try{db=await Promise.race([claude.use('db'),sleep(25000).then(()=>null)])}catch{}
 if(!db){startLocal(true);return}
 ST.db=db;ST.mode='db';
 const timer=setTimeout(()=>{if(!ST.synced)setSync('','Bağlantı yavaş, bekleniyor…')},10000);
 const done=k=>{ST.wait.delete(k);if(!ST.wait.size&&!ST.synced){ST.synced=true;clearTimeout(timer);setSync('ok','Bulut senkron açık: tüm cihazlarda aynı veri')}};
 for(const col of ['products','customers','quotes']){
  db.collection(col).onSnapshot(snap=>{const m={};for(const d of snap.docs)m[d.id]=clone(d.data());S[col]=m;if(!snap.metadata.fromCache)done(col);persist();remote(col)},
   err=>{done(col);toast('Senkron hatası: '+(err?.code||''))});
 }
 db.doc('app/users').onSnapshot(snap=>{S.users=snap.exists?clone(snap.data()):null;if(!snap.metadata.fromCache)done('users');persist();remote('users')},err=>{done('users')});
 db.doc('app/settings').onSnapshot(snap=>{S.settings=snap.exists?clone(snap.data()):null;if(!snap.metadata.fromCache)done('settings');persist();remote('settings')},err=>{done('settings')});
}
let remoteT;function remote(col){clearTimeout(remoteT);remoteT=setTimeout(()=>{
 const v=curView();
 if(v==='teklif'){schedulePV();return}
 if(v==='ayarlar'&&SD.dirty)return;
 if($('.mb')){REN.pending=true;return}
 const a=document.activeElement;if(a&&$('#main').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){REN.pending=true;return}
 renderView()},120)}
const REN={pending:false};
document.addEventListener('focusout',()=>setTimeout(()=>{if(REN.pending&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))){REN.pending=false;renderView()}},50));

// ---------- Ayar ve ürün erişimi ----------
function cfg(){const s=S.settings||{},d=DEF_SETTINGS;
 return {...d,...s,company:{...d.company,...(s.company||{}),slogan:{...d.company.slogan,...(s.company?.slogan||{})}},show:{...d.show,...(s.show||{})},rates:{...d.rates,...(s.rates||{})},
  delivery:{...d.delivery,...(s.delivery||{})},payment:{...d.payment,...(s.payment||{})},footer:{...d.footer,...(s.footer||{})}}}
const DEF_IDS=new Set(DEF_PRODUCTS.map(p=>p.id));
function products(all){const o=S.products||{},out=[];
 for(const p of DEF_PRODUCTS){const ov=o[p.id];if(ov){if(!ov.deleted)out.push(ov)}else out.push(p)}
 for(const id in o)if(!DEF_IDS.has(id)&&!o[id].deleted)out.push(o[id]);
 const cats=cfg().cats.map(c=>c.id);
 const ci=x=>{const i=cats.indexOf(x);return i<0?99:i};
 return out.filter(p=>all||p.active!==false).sort((a,b)=>ci(a.cat)-ci(b.cat)||(a.order??999)-(b.order??999)||tx(a.name).localeCompare(tx(b.name),'tr'))}
function getP(id){if(!id)return null;const o=S.products?.[id];if(o)return o.deleted?null:o;return DEF_PRODUCTS.find(p=>p.id===id)||null}
const isDefault=id=>DEF_IDS.has(id);
const imgSrc=k=>!k?'':String(k).startsWith('data:')?k:(IMG[k]||'');
const logoSrc=()=>cfg().logo||IMG.logo;
const catName=(id,l='tr')=>tx(cfg().cats.find(c=>c.id===id),l)||id||'';
const colorOf=id=>cfg().colors.find(c=>c.id===id);
function rateOf(c,q){if(c==='TRY')return 1;return num(q?.rates?.[c])||num(cfg().rates[c])||1}
const conv=(v,from,to,q)=>from===to?num(v):r2(num(v)*rateOf(from,q)/rateOf(to,q));
function abbr(f,l){return l==='en'?({U:'L',G:'W',D:'D',Y:'H',C:'Ø',UC:'Ø',AC:'Ø'}[f]||f):({U:'U',G:'G',D:'D',Y:'Y',C:'Ç',UC:'Ç',AC:'Ç'}[f]||f)}
function dimText(fields,d,l='tr'){if(!d)return '';const fs=(fields&&fields.length?fields:Object.keys(d)).filter(f=>d[f]!==''&&d[f]!=null);
 const sz=[],ex=[],lb=[];
 for(const f of fs){const v=nf(num(d[f]),l,1);
  if(f==='W')ex.push(v+' kg');else if(f==='V')ex.push(v+(l==='en'?' L':' lt'));else if(f==='K')ex.push((l==='en'?'wall ':'et ')+v+' cm');
  else{lb.push(abbr(f,l));sz.push(f==='C'?'Ø'+v:f==='UC'?'Ø'+v+(l==='en'?' top':' üst'):f==='AC'?'Ø'+v+(l==='en'?' bottom':' alt'):v)}}
 let s=sz.length?sz.join(' × ')+' cm':'';if(sz.length>1&&!(fs.includes('C')&&sz.length===2))s+=' ('+lb.join('×')+')';else if(sz.length===2&&fs.includes('C'))s=sz.join(' × ')+' cm ('+(l==='en'?'Ø×H':'Ç×Y')+')';
 return [s,...ex].filter(Boolean).join(' · ')}
function socialURL(s){const v=String(s.val||'').trim();if(!v)return '';const http=/^https?:\/\//i.test(v);const h=v.replace(/^@/,'');
 switch(s.type){case 'instagram':return http?v:'https://instagram.com/'+h;case 'facebook':return http?v:'https://facebook.com/'+h;case 'linkedin':return http?v:'https://linkedin.com/company/'+h;
 case 'youtube':return http?v:'https://youtube.com/@'+h;case 'tiktok':return http?v:'https://tiktok.com/@'+h;case 'x':return http?v:'https://x.com/'+h;
 case 'whatsapp':return http?v:'https://wa.me/'+v.replace(/\D/g,'');case 'email':return 'mailto:'+v;case 'phone':return 'tel:+'+v.replace(/\D/g,'');
 case 'maps':return http?v:'https://maps.google.com/?q='+encodeURIComponent(v);default:return http?v:'https://'+v}}
function socialShort(s){const v=String(s.val||'').trim();if(s.type==='whatsapp'||s.type==='phone')return '+'+v.replace(/\D/g,'');return v.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'').slice(0,28)}
const QRC={};
function qrURL(t){if(!t)return '';if(QRC[t])return QRC[t];try{const q=qrcode(0,'M');q.addData(t);q.make();return QRC[t]=q.createDataURL(4,2)}catch{return ''}}
function waPhone(p){let d=String(p||'').replace(/\D/g,'');if(!d)return '';if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='90'+d.slice(1);else if(d.length===10&&d.startsWith('5'))d='90'+d;return d}

// ---------- Teklif hesapları ----------
const lineTot=it=>r2(num(it.qty)*num(it.price)*(1-num(it.disc)/100));
function calc(q){let gross=0,sub=0;for(const it of q.items||[]){if(it.type!=='item')continue;gross+=r2(num(it.qty)*num(it.price));sub+=lineTot(it)}
 gross=r2(gross);sub=r2(sub);const lineDisc=r2(gross-sub);const gd=q.discType==='amt'?r2(num(q.discVal)):r2(sub*num(q.discVal)/100);
 const net=r2(sub-gd),ship=r2(num(q.shipping)),inst=r2(num(q.install)),base=r2(net+ship+inst),vat=r2(base*num(q.vat)/100),total=r2(base+vat);
 return {gross,lineDisc,sub,gd,net,ship,inst,base,vat,total}}
const qTRY=q=>conv(calc(q).total,q.cur,'TRY',q);
const validUntil=q=>addDays(q.date,q.validDays);
function nextNo(){const y=new Date().getFullYear(),pre=(cfg().prefix||'KP')+'-'+y+'-';let mx=0;
 for(const q of Object.values(S.quotes||{})){if(String(q.no||'').startsWith(pre)){const n=parseInt(String(q.no).slice(pre.length),10);if(n>mx)mx=n}}
 return pre+String(mx+1).padStart(4,'0')}
function newQuote(cust){const c=cfg(),l=c.lang;
 return {id:uid(),no:nextNo(),rev:0,date:todayStr(),validDays:c.validityDays,status:'draft',lang:l,cur:c.cur,rates:{...c.rates},
  custId:cust?.id||'',cust:cust?{name:cust.name||'',contact:cust.contact||'',phone:cust.phone||'',email:cust.email||'',address:cust.address||'',city:cust.city||'',country:cust.country||'',taxOffice:cust.taxOffice||'',taxNo:cust.taxNo||''}:{name:'',contact:'',phone:'',email:'',address:'',city:'',country:'',taxOffice:'',taxNo:''},
  project:'',subject:'',preparedBy:c.preparedBy||SES?.name||'',delivery:tx(c.delivery,l),payment:tx(c.payment,l),incoterm:c.incoterm||'',place:'',
  items:[],discType:'pct',discVal:0,shipping:0,install:0,vat:c.vat,clauses:c.clauses.filter(x=>x.on).map(x=>({id:x.id,tr:x.tr,en:x.en})),notes:'',show:{...c.show},created:Date.now(),updated:Date.now()}}
const custLabel=q=>q.cust?.name||q.cust?.contact||'—';
const stName=id=>STATUSES.find(s=>s.id===id)?.tr||id;
const stPill=id=>`<span class="pill st-${esc(id)}">${esc(stName(id))}</span>`;

// ---------- A4 belge ----------
function itemImg(it){const p=getP(it.pid);const v=p?.variants?.[it.vi];return imgSrc(v?.img||it.img||p?.img||'')}
function docHTML(q){const c=cfg(),l=q.lang||'tr',T=L[l],sh={...c.show,...(q.show||{}),bank:true},t=calc(q),cur=q.cur,M=v=>money(v,cur,l);
 const cu=q.cust||{},co=c.company,items=q.items||[];
 const anyDisc=sh.disc&&items.some(i=>i.type==='item'&&num(i.disc)>0);const showImg=sh.img;
 const cols=3+(showImg?1:0)+(anyDisc?1:0)+2;
 let n=0;const rows=items.map(it=>{
  if(it.type==='sec')return `<tr class="sc"><td colspan="${cols}">${esc(it.title||'')}</td></tr>`;
  n++;const im=showImg?itemImg(it):'';const col=it.colorId?colorOf(it.colorId):null;const colName=tx(it.color,l)||tx(col,l);
  const meta=[it.code,dimText(it.fields,it.d,l)||tx(it.dimsText,l),colName?(T.color+': '+colName):''].filter(Boolean).map(esc).join(' · ');
  const opts=(it.opts||[]).map(o=>'+ '+esc(tx(o,l))).join('<br>');
  return `<tr><td>${n}</td>${showImg?`<td style="width:60px">${im?`<img src="${im}" alt="">`:''}</td>`:''}<td><div class="pn">${esc(tx(it.name,l))}</div><div class="pd">${meta}${opts?'<br>'+opts:''}${it.note?'<br><i>'+esc(it.note)+'</i>':''}</div></td>
  <td class="n">${nf(num(it.qty),l,2)} ${esc(tx(UNITS[it.unit]||it.unit,l))}</td><td class="n">${M(num(it.price))}</td>${anyDisc?`<td class="n">${num(it.disc)?'%'+nf(num(it.disc),l):''}</td>`:''}<td class="n"><b>${M(lineTot(it))}</b></td></tr>`}).join('');
 const kv=a=>a.filter(x=>x[1]).map(x=>`<span>${esc(x[0])}</span><b>${esc(x[1])}</b>`).join('');
 const socials=sh.qr?(c.socials||[]).filter(s=>s.on&&s.val):[];
 const banks=sh.bank?(c.banks||[]).filter(b=>b.iban):[];
 const cls=sh.clauses?(q.clauses||[]).map(x=>tx(x,l)).filter(Boolean):[];
 const alt=sh.alt&&cur!=='TRY';
 return `<div class="doc" style="--dc:${esc(c.docColor||'#24382c')}">
 <div class="dh"><img src="${logoSrc()}" alt=""><div class="co"><b>${esc(co.name)}</b>${co.legal?esc(co.legal)+'<br>':''}${esc(co.address)}<br>${[co.phone,co.email].filter(Boolean).map(esc).join(' · ')}<br>${esc(co.web||'')}${co.taxOffice||co.taxNo?'<br>'+esc(T.tax)+': '+esc([co.taxOffice,co.taxNo].filter(Boolean).join(' / ')):''}</div></div>
 <div class="ti"><div><h1>${T.title}</h1><div class="sub">${esc(tx(co.slogan,l))}</div></div>
 <div class="meta"><span>${T.no}</span><b>${esc(q.no)}${q.rev?' · '+T.rev+q.rev:''}</b><span>${T.date}</span><b>${fdate(q.date)}</b><span>${T.valid}</span><b>${fdate(validUntil(q))}</b></div></div>
 <div class="bx"><div><h4>${T.cust}</h4><div class="kv">${kv([[T.company,cu.name],[T.contact,cu.contact],[T.phone,cu.phone],[T.email,cu.email],[T.addr,[cu.address,cu.city].filter(Boolean).join(', ')],[T.country,cu.country],[T.tax,[cu.taxOffice,cu.taxNo].filter(Boolean).join(' / ')]])||'<span>—</span>'}</div></div>
 <div><h4>${T.det}</h4><div class="kv">${kv([[T.project,q.project],[T.subject,q.subject],[T.prep,q.preparedBy],[T.delivery,q.delivery],[T.payment,q.payment],[T.inco,[q.incoterm,q.place].filter(Boolean).join(' ')],[T.cur,cur+(cur!=='TRY'&&alt?' ('+T.rate+': '+nf(rateOf(cur,q),l,4)+' TL)':'')]])}</div></div></div>
 <table class="it2"><thead><tr><th style="width:22px">#</th>${showImg?`<th>${T.img}</th>`:''}<th>${T.prod}</th><th class="n">${T.qty}</th><th class="n">${T.unitp}</th>${anyDisc?`<th class="n">${T.disc}</th>`:''}<th class="n">${T.amount}</th></tr></thead><tbody>${rows||`<tr><td colspan="${cols}" style="text-align:center;color:#999;padding:20px">—</td></tr>`}</tbody></table>
 <div class="sumw avoid"><div class="words">${sh.words?esc(words(t.total,cur,l)):''}</div><div class="st">
 ${t.lineDisc?`<div><span>${T.gross}</span><b>${M(t.gross)}</b></div><div><span>${T.lineDisc}</span><b>-${M(t.lineDisc)}</b></div>`:''}
 <div><span>${T.sub}</span><b>${M(t.sub)}</b></div>
 ${t.gd?`<div><span>${T.gdisc}${q.discType!=='amt'?' (%'+nf(num(q.discVal),l)+')':''}</span><b>-${M(t.gd)}</b></div>`:''}
 ${t.ship?`<div><span>${T.ship}</span><b>${M(t.ship)}</b></div>`:''}${t.inst?`<div><span>${T.inst}</span><b>${M(t.inst)}</b></div>`:''}
 <div><span>${T.vat} (%${nf(num(q.vat),l)})</span><b>${M(t.vat)}</b></div>
 <div class="g"><span>${T.total}</span><span>${M(t.total)}</span></div>
 ${alt?`<div class="alt"><span>${T.approx} TL</span><span>${money(conv(t.total,cur,'TRY',q),'TRY',l)}</span></div>`:''}</div></div>
 ${q.notes?`<h3 class="dt">${T.notes}</h3><div class="note">${esc(q.notes)}</div>`:''}
 ${cls.length?`<h3 class="dt">${T.clauses}</h3><ol class="cls">${cls.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
 ${banks.length?`<div class="avoid"><h3 class="dt">${T.bank}</h3><div class="bank">${banks.map(b=>`<div><b>${esc(b.bank)}</b> (${esc(b.cur)})<br>${esc(b.holder)}<br>${T.iban}: <b>${esc(b.iban)}</b></div>`).join('')}</div></div>`:''}
 ${sh.sig?`<div class="sig avoid"><div><b>${T.sigA}</b><br>${esc(q.preparedBy||co.name)}${c.stamp?`<img src="${c.stamp}" alt="">`:''}</div><div><b>${T.sigB}</b><br><span style="color:#888">${T.sigBn}</span></div></div>`:''}
 <div class="df avoid"><div class="qrs">${socials.map(s=>{const u=qrURL(socialURL(s));return u?`<figure><img src="${u}" alt=""><figcaption>${esc(tx(SOC[s.type],l))}<br>${esc(socialShort(s))}</figcaption></figure>`:''}).join('')}</div>
 <div class="slog"><b>${esc(co.name)}</b>${esc(tx(c.footer,l))}</div></div></div>`}
