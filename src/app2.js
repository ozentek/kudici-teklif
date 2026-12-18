// ---------- Arayüz: toast, modal ----------
function toast(msg,opt={}){const t=document.createElement('div');t.className='tst';t.innerHTML=`<span style="flex:1"></span>`;t.firstChild.textContent=msg;
 if(opt.undo){const b=document.createElement('button');b.textContent='Geri al';b.onclick=()=>{opt.undo();t.remove()};t.append(b)}
 $('#toast').append(t);setTimeout(()=>t.remove(),opt.ms||(opt.undo?7000:3800))}
let MODAL=null;
function openModal({title,body,foot='',wide=false,mount}){closeModal();const mb=document.createElement('div');mb.className='mb';
 mb.innerHTML=`<div class="md${wide?' w':''}" role="dialog" aria-modal="true"><div class="mh"><h2></h2><span class="sp"></span><button class="btn i" data-act="closeM" aria-label="Kapat">${icon('x')}</button></div><div class="mc">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div>`;
 mb.querySelector('h2').textContent=title;mb.addEventListener('mousedown',e=>{if(e.target===mb)closeModal()});document.body.append(mb);MODAL=mb;mount&&mount(mb);
 const f=mb.querySelector('input:not([type=checkbox]):not([type=file]),textarea');if(f&&matchMedia('(min-width:700px)').matches)f.focus();return mb}
function closeModal(){if(MODAL){MODAL.remove();MODAL=null;if(REN.pending){REN.pending=false;renderView()}}}
function ask(title,msg,ok='Tamam',danger){return new Promise(res=>{const m=openModal({title,body:`<p style="margin:0"></p>`,foot:`<button class="btn" data-x="0">Vazgeç</button><button class="btn ${danger?'d':'p'}" data-x="1">${esc(ok)}</button>`});
 m.querySelector('p').textContent=msg;m.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{closeModal();res(b.dataset.x==='1')});})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&MODAL)closeModal()});
const ACT={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const f=ACT[b.dataset.act];if(f){e.preventDefault();f(b.dataset.arg,b,e)}});
ACT.closeM=closeModal;
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-act]')){e.preventDefault();e.target.click()}});

// ---------- Yönlendirme ----------
const VIEWS=[['panel','Panel','home'],['teklif','Yeni Teklif','plus'],['teklifler','Teklifler','list'],['urunler','Ürünler','box'],['musteriler','Müşteriler','users'],['ayarlar','Ayarlar','gear']];
const curView=()=>{const h=location.hash.slice(1);return VIEWS.some(v=>v[0]===h)?h:'panel'};
function navHTML(){const v=curView();return VIEWS.map(([id,n,ic])=>`<a href="#${id}" class="${v===id?'on':''}">${icon(ic)}<span>${id==='teklif'&&ED?'Teklif':n}</span></a>`).join('')}
function route(){$('#sidenav').innerHTML=navHTML();$('#nav').innerHTML=navHTML();renderView();const w=$('#who');if(w)w.innerHTML=SES?`<span>${esc(SES.name||SES.u)} · ${SES.role==='admin'?'Yönetici':'Kullanıcı'}</span> <a href="#" data-act="logout" style="color:#fff">Çıkış</a>`:''}
window.addEventListener('hashchange',()=>{if(ED&&ED.dirty)saveQ();route();window.scrollTo(0,0)});
function renderView(){const v=curView(),m=$('#main');
 if(ST.mode==='init'||(ST.mode==='connecting'&&!lsGet(CKEY))){m.innerHTML=`<div class="loading"><b>Kudici Prekast Teklif Programı</b><span>Veriler yükleniyor…</span></div>`;return}
 checkSession();document.body.classList.toggle('locked',!SES);
 if(!SES){vLogin(m);return}
 ({panel:vPanel,teklif:vEditor,teklifler:vQuotes,urunler:vProducts,musteriler:vCustomers,ayarlar:vSettings})[v](m)}

// ---------- Panel ----------
function vPanel(m){const qs=Object.values(S.quotes||{});const now=new Date(),ym=now.getFullYear()+'-'+pad(now.getMonth()+1);
 const month=qs.filter(q=>String(q.date).startsWith(ym));const won=qs.filter(q=>q.status==='won'),lost=qs.filter(q=>q.status==='lost');
 const open=qs.filter(q=>q.status==='sent'||q.status==='rev');const sum=a=>a.reduce((s,q)=>s+qTRY(q),0);
 const conv=won.length+lost.length?Math.round(won.length*100/(won.length+lost.length)):0;
 const months=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);const k=d.getFullYear()+'-'+pad(d.getMonth()+1);
  const a=qs.filter(q=>String(q.date).startsWith(k));months.push({k,lbl:d.toLocaleDateString('tr-TR',{month:'short'}),all:sum(a),won:sum(a.filter(q=>q.status==='won'))})}
 const mx=Math.max(1,...months.map(x=>x.all));
 const soon=open.filter(q=>validUntil(q)<=addDays(todayStr(),3)).sort((a,b)=>validUntil(a).localeCompare(validUntil(b)));
 const recent=qs.sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,6);
 const mosaic=['kpdd_k','fp_karen_m','tkb50','fp_kilyos_m','kt61','fp_elis_l'];
 m.innerHTML=`<section class="hero"><div><h1>Fiyat teklifini dakikalar içinde hazırlayın</h1><p>Ürünü seçin; ölçü, renk ve kayıtlı birim fiyat kendiliğinden gelsin. TL, USD veya EUR, Türkçe veya İngilizce teklifi PDF olarak indirip WhatsApp ya da e-postayla gönderin.</p>
 <div class="row"><a class="btn p" href="#teklif" data-act="newQ">${icon('plus')}Yeni teklif</a><a class="btn g" href="#urunler">${icon('box')}Fiyat listesi</a></div></div>
 <div class="mosaic">${mosaic.map(k=>`<img src="${IMG[k]}" alt="">`).join('')}</div></section>
 <div class="kpis"><div class="kpi"><span>Bu ay teklif</span><b>${month.length}</b><span>${money(sum(month),'TRY')}</span></div>
 <div class="kpi"><span>Bekleyen teklif</span><b>${open.length}</b><span>${money(sum(open),'TRY')}</span></div>
 <div class="kpi"><span>Onaylanan</span><b>${won.length}</b><span>${money(sum(won),'TRY')}</span></div>
 <div class="kpi"><span>Kazanma oranı</span><b>%${conv}</b><span>${won.length} onay / ${lost.length} kayıp</span></div></div>
 <div class="g2" style="align-items:start">
 <div class="card"><div class="hd"><h2>Son teklifler</h2><span class="sp"></span><a href="#teklifler" class="sm">Tümü</a></div>
 ${recent.length?`<div class="list">${recent.map(qRow).join('')}</div>`:`<div class="empty">Henüz teklif yok. İlk teklifinizi oluşturun.</div>`}</div>
 <div style="display:grid;gap:16px">
 <div class="card"><h2>Son 6 ay (TL karşılığı)</h2><div style="display:grid;gap:8px">${months.map(x=>`<div style="display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:13px"><span class="mut">${esc(x.lbl)}</span>
 <div style="background:var(--pan2);border-radius:6px;height:22px;position:relative;overflow:hidden"><div style="position:absolute;inset:0 auto 0 0;width:${x.all/mx*100}%;background:light-dark(#cfe3d5,#2b4a35)"></div><div style="position:absolute;inset:0 auto 0 0;width:${x.won/mx*100}%;background:var(--pri)"></div></div>
 <b>${x.all?nf(x.all/1000,'tr',0)+' bin':'—'}</b></div>`).join('')}</div><p class="sm mut" style="margin:10px 0 0">Koyu yeşil: onaylanan · Açık yeşil: verilen toplam teklif</p></div>
 ${soon.length?`<div class="card"><h2>Süresi dolmak üzere</h2><div class="list">${soon.slice(0,5).map(qRow).join('')}</div></div>`:''}
 </div></div>`}
function qRow(q){const t=calc(q);return `<div class="li" data-act="openQ" data-arg="${esc(q.id)}" role="button" tabindex="0"><div><div class="t">${esc(custLabel(q))}</div><div class="s">${esc(q.no)}${q.rev?' R'+q.rev:''} · ${fdate(q.date)}${q.project?' · '+esc(q.project):''}</div></div><div class="a">${money(t.total,q.cur,'tr')}<div style="margin-top:3px">${stPill(q.status)}</div></div></div>`}

// ---------- Teklif listesi ----------
const QF={s:'',st:'',own:''};
function vQuotes(m){m.innerHTML=`<div class="ph"><div><h1>Teklifler</h1><p>Tüm teklif geçmişi: arayın, açın, kopyalayın, revize edin.</p></div><span class="sp"></span><a class="btn p" href="#teklif" data-act="newQ">${icon('plus')}Yeni teklif</a></div>
 <div class="row" style="margin-bottom:10px"><input id="qs" placeholder="Müşteri, teklif no veya proje ara…" value="${esc(QF.s)}" style="max-width:420px"></div>
 ${ST.mode==='gs'?`<div class="row" style="margin-bottom:10px"><select id="qo" style="max-width:420px"><option value="">Hazırlayan: herkes</option>${SES?`<option value="${esc(SES.u)}" ${QF.own===SES.u?'selected':''}>Benim tekliflerim</option>`:''}${(S.profiles||[]).filter(p=>p.u!==SES?.u).map(p=>`<option value="${esc(p.u)}" ${QF.own===p.u?'selected':''}>${esc(p.name||p.u)}</option>`).join('')}</select></div>`:''}<div class="chips" style="margin-bottom:12px">${[{id:'',tr:'Tümü'},...STATUSES].map(s=>`<button class="chip ${QF.st===s.id?'on':''}" data-act="qst" data-arg="${s.id}">${s.tr}</button>`).join('')}</div><div id="ql"></div>`;
 $('#qs').oninput=e=>{QF.s=e.target.value;drawQL()};if($('#qo'))$('#qo').onchange=e=>{QF.own=e.target.value;drawQL()};drawQL()}
ACT.qst=a=>{QF.st=a;renderView()};
function drawQL(){const s=QF.s.toLocaleLowerCase('tr');const qs=Object.values(S.quotes||{}).filter(q=>(!QF.st||q.status===QF.st)&&(!QF.own||QOWN[q.id]===QF.own)&&(!s||[q.no,q.cust?.name,q.cust?.contact,q.project,q.subject].join(' ').toLocaleLowerCase('tr').includes(s))).sort((a,b)=>String(b.no).localeCompare(String(a.no))||(b.rev||0)-(a.rev||0));
 $('#ql').innerHTML=qs.length?`<div class="list">${qs.map(q=>`<div class="card" style="padding:12px"><div class="li" style="border:0;padding:0;background:none" data-act="openQ" data-arg="${esc(q.id)}" role="button" tabindex="0"><div><div class="t">${esc(custLabel(q))}</div><div class="s">${esc(q.no)}${q.rev?' R'+q.rev:''} · ${fdate(q.date)} · ${(q.items||[]).filter(i=>i.type==='item').length} kalem${q.project?' · '+esc(q.project):''}${ST.mode==='gs'&&ownerName(q.id)?' · Hazırlayan: '+esc(ownerName(q.id)):''}</div></div><div class="a">${money(calc(q).total,q.cur,'tr')}<div style="margin-top:3px">${stPill(q.status)}</div></div></div>
 <div class="row" style="margin-top:8px;gap:6px"><button class="btn s" data-act="openQ" data-arg="${esc(q.id)}">${icon('edit')}Aç</button><button class="btn s" data-act="pdfQ" data-arg="${esc(q.id)}">${icon('down')}PDF</button><button class="btn s" data-act="dupQ" data-arg="${esc(q.id)}">${icon('copy')}Kopyala</button><button class="btn s" data-act="revQ" data-arg="${esc(q.id)}">${icon('rev')}Revize</button><span class="sp"></span>${canDelQ(q)?`<button class="btn s d" data-act="delQ" data-arg="${esc(q.id)}">${icon('trash')}</button>`:''}</div></div>`).join('')}</div>`:`<div class="empty">Kayıt bulunamadı.</div>`}
ACT.newQ=(a,b,e)=>{if(ED&&ED.dirty)saveQ();ED={q:newQuote(),dirty:false,v:'e'};if(curView()==='teklif')route();else location.hash='teklif'};
ACT.openQ=id=>{const q=S.quotes[id];if(!q)return;if(ED&&ED.dirty)saveQ();ED={q:clone(q),dirty:false,v:'e'};if(curView()==='teklif')route();else location.hash='teklif'};
ACT.dupQ=async id=>{const o=S.quotes[id];if(!o)return;const q=clone(o);Object.assign(q,{id:uid(),no:nextNo(),noFixed:false,rev:0,date:todayStr(),status:'draft',created:Date.now(),updated:Date.now(),rates:{...cfg().rates}});
 try{await put('quotes',q.id,q);toast(q.no+' oluşturuldu');ACT.openQ(q.id)}catch{}};
ACT.revQ=async id=>{const o=S.quotes[id];if(!o)return;const mx=Math.max(...Object.values(S.quotes).filter(x=>x.no===o.no).map(x=>x.rev||0));
 const q=clone(o);Object.assign(q,{id:uid(),rev:mx+1,date:todayStr(),status:'draft',created:Date.now(),updated:Date.now()});
 try{await put('quotes',q.id,q);toast(q.no+' Rev.'+q.rev+' oluşturuldu');ACT.openQ(q.id)}catch{}};
ACT.delQ=async id=>{const o=S.quotes[id];if(!o)return;if(!canDelQ(o)){toast('Bu teklifi silme yetkiniz yok.');return}if(!await ask('Teklif silinsin mi?',`${o.no} · ${custLabel(o)} silinecek.`,'Sil',true))return;
 try{await del('quotes',id);renderView();toast('Teklif silindi',{undo:()=>put('quotes',id,o).then(renderView)})}catch{}};
ACT.pdfQ=id=>{const q=S.quotes[id];if(q)exportPDF(q)};

// ---------- Teklif düzenleyici ----------
let ED=null;
function setQ(path,val){let o=ED.q;const ks=path.split('.');for(let i=0;i<ks.length-1;i++){o[ks[i]]=o[ks[i]]||{};o=o[ks[i]]}o[ks.at(-1)]=val}
function getQ(path){return path.split('.').reduce((o,k)=>o?.[k],ED.q)}
function touch(){if(!ED)return;ED.dirty=true;ED.q.updated=Date.now();saveState('Kaydediliyor…');clearTimeout(ED.t);ED.t=setTimeout(saveQ,1200);drawTotals();schedulePV()}
function meaningful(q){return (q.items||[]).length||q.cust?.name||q.cust?.contact||q.project}
let SAVING=null;
async function saveQ(){while(SAVING)await SAVING;SAVING=doSaveQ();try{await SAVING}finally{SAVING=null}}
async function doSaveQ(){if(!ED)return;clearTimeout(ED.t);const q=ED.q;if(!meaningful(q)){saveState('Ürün veya müşteri ekleyince kaydedilir');return}
 if(ST.mode==='db'&&!ST.synced){ED.t=setTimeout(saveQ,2500);saveState('Bulut bekleniyor…');return}
 if(ST.mode==='gs'&&!canEditQ(q)){ED.dirty=false;saveState('Salt okunur: yalnızca hazırlayan ('+ownerName(q.id)+') veya yönetici değiştirebilir');return}
 if(ST.mode==='gs'&&!q.noFixed){const k=(cfg().prefix||'KP')+'-'+new Date().getFullYear();let data,error;try{data=(await gs('nextNo',{key:k})).n}catch(e){error=e}
  if(error){saveState('Numara alınamadı, tekrar denenecek');ED.t=setTimeout(saveQ,4000);return}q.no=k+'-'+String(data).padStart(4,'0');q.noFixed=true;const e=$('.qno');if(e)e.textContent=q.no+(q.rev?' · Rev.'+q.rev:'');schedulePV()}
 try{await put('quotes',q.id,q);ED.dirty=false;saveState('Kaydedildi ✓')}catch{saveState('Kaydedilemedi')}}
function saveState(t){const e=$('#svst');if(e)e.textContent=t}
const inp=(k,lbl,attrs='')=>`<label>${lbl}<input data-k="${k}" value="${esc(getQ(k)??'')}" ${attrs}></label>`;
function vEditor(m){if(!ED)ED={q:newQuote(),dirty:false,v:'e'};const q=ED.q,c=cfg();
 const custs=Object.values(S.customers||{}).sort((a,b)=>String(a.name).localeCompare(String(b.name),'tr'));
 m.innerHTML=`<div class="bar"><div><div class="qno">${esc(q.no)}${q.rev?' · Rev.'+q.rev:''}</div><div class="sm mut" id="svst">${S.quotes[q.id]?(canEditQ(q)?'Kaydedildi ✓'+(ST.mode==='gs'&&ownerName(q.id)?' · Hazırlayan: '+esc(ownerName(q.id)):''):'Salt okunur · Hazırlayan: '+esc(ownerName(q.id))):ST.mode==='gs'?'Yeni teklif · numara kayıtta kesinleşir':'Yeni teklif'}</div></div><span class="sp"></span>
 <select data-k="status" style="width:auto;min-height:40px">${STATUSES.map(s=>`<option value="${s.id}" ${q.status===s.id?'selected':''}>${s.tr}</option>`).join('')}</select>
 <button class="btn p" data-act="pdfE">${icon('down')}PDF</button><button class="btn" data-act="shareE">${icon('share')}Gönder</button>${ST.mode==='local'||ST.mode==='gs'?`<button class="btn" data-act="printE">${icon('print')}Yazdır</button>`:''}<button class="btn i" data-act="newQ" title="Yeni teklif">${icon('plus')}</button></div>
 <div class="seg"><button data-act="seg" data-arg="e" class="${ED.v!=='p'?'on':''}">Düzenle</button><button data-act="seg" data-arg="p" class="${ED.v==='p'?'on':''}">Önizleme</button></div>
 <div class="ed" data-v="${ED.v||'e'}"><div class="form">
 <div class="card"><div class="hd"><h2>Müşteri</h2><span class="sp"></span><button class="btn s" data-act="saveCustE">${icon('users')}Müşteri kaydına ekle</button></div>
  <label style="margin-bottom:10px">Kayıtlı müşteri seç<select id="custSel"><option value="">— Yeni / seçilmedi —</option>${custs.map(x=>`<option value="${esc(x.id)}" ${q.custId===x.id?'selected':''}>${esc(x.name||x.contact)}${x.country?' · '+esc(x.country):''}</option>`).join('')}</select></label>
  <div class="g2">${inp('cust.name','Firma adı')}${inp('cust.contact','Yetkili kişi')}${inp('cust.phone','Telefon','inputmode="tel"')}${inp('cust.email','E-posta','inputmode="email"')}${inp('cust.address','Adres')}${inp('cust.city','Şehir')}${inp('cust.country','Ülke')}${inp('cust.taxOffice','Vergi dairesi')}${inp('cust.taxNo','Vergi no / VAT ID')}</div></div>
 <div class="card"><h2>Teklif bilgileri</h2><div class="g2">
  ${inp('date','Teklif tarihi','type="date"')}<label>Geçerlilik (gün)<input data-k="validDays" data-n="1" inputmode="numeric" value="${esc(q.validDays)}"></label>
  <label>Dil<select data-k="lang"><option value="tr" ${q.lang==='tr'?'selected':''}>Türkçe</option><option value="en" ${q.lang==='en'?'selected':''}>English</option></select></label>
  <label>Para birimi<select data-k="cur">${Object.keys(CURS).map(k=>`<option ${q.cur===k?'selected':''}>${k}</option>`).join('')}</select></label>
  <label>Kur (1 ${esc(q.cur==='TRY'?'USD':q.cur)} = ? TL)<input id="rateIn" inputmode="decimal" value="${esc(nf(rateOf(q.cur==='TRY'?'USD':q.cur,q),'tr',4))}"></label>
  ${inp('project','Proje adı')}${inp('subject','Konu')}${inp('preparedBy','Hazırlayan')}${inp('delivery','Teslim süresi')}${inp('payment','Ödeme şekli')}
  <label>Teslim şekli (Incoterms)<select data-k="incoterm">${INCOTERMS.map(k=>`<option value="${k}" ${q.incoterm===k?'selected':''}>${k||'—'}</option>`).join('')}</select></label>${inp('place','Teslim yeri')}</div></div>
 <div class="card"><div class="hd"><h2>Ürünler</h2><span class="sp"></span><button class="btn s" data-act="addSec">${icon('sec')}Bölüm başlığı</button><button class="btn s" data-act="addFree">${icon('edit')}Serbest satır</button><button class="btn p" data-act="pick">${icon('plus')}Ürün ekle</button></div>
  <div class="items" id="items"></div></div>
 <div class="card"><h2>Toplamlar</h2><div class="g2">
  <label>Genel iskonto<div class="row" style="flex-wrap:nowrap;gap:6px"><select data-k="discType" style="width:84px"><option value="pct" ${q.discType!=='amt'?'selected':''}>%</option><option value="amt" ${q.discType==='amt'?'selected':''}>${esc(q.cur)}</option></select><input data-k="discVal" data-n="1" inputmode="decimal" value="${esc(q.discVal||'')}"></div></label>
  <label>Nakliye (${esc(q.cur)})<input data-k="shipping" data-n="1" inputmode="decimal" value="${esc(q.shipping||'')}"></label>
  <label>Montaj (${esc(q.cur)})<input data-k="install" data-n="1" inputmode="decimal" value="${esc(q.install||'')}"></label>
  <label>KDV %<select data-k="vat" data-n="1">${[0,1,10,20].concat([num(q.vat)].filter(v=>![0,1,10,20].includes(v))).map(v=>`<option value="${v}" ${num(q.vat)===v?'selected':''}>%${v}${v===0?' (ihracat / muaf)':''}</option>`).join('')}</select></label></div>
  <div class="tots" id="tots" style="margin-top:14px"></div></div>
 <details class="card" ${q.clauses?.length?'':''}><summary>Sözleşme maddeleri <span class="pill" id="clCount">${(q.clauses||[]).length}</span></summary><div id="clauses"></div></details>
 <details class="card"><summary>Notlar ve görünüm</summary><label>Teklif notu (belgede görünür)<textarea data-k="notes" rows="3">${esc(q.notes||'')}</textarea></label>
  <div class="g2" style="margin-top:12px">${[['img','Ürün görselleri'],['qr','QR kodlar (web, sosyal medya)'],['sig','İmza / kaşe alanı'],['words','Tutarı yazıyla yaz'],['disc','İskonto sütunu'],['clauses','Sözleşme maddeleri'],['alt','TL karşılığını göster (dövizli)']].map(([k,n])=>`<label class="ck"><input type="checkbox" data-sh="${k}" ${({...c.show,...q.show})[k]?'checked':''}>${n}</label>`).join('')}</div></details>
 </div><div class="pvcol"><div class="pvbox" id="pvbox"><div class="pvin" id="pvin"></div></div></div></div>`;
 drawItems();drawTotals();drawClauses();drawPV();
 const f=$('.ed .form');
 f.addEventListener('input',onEdInput);f.addEventListener('change',onEdInput);$('.bar select[data-k=status]').addEventListener('change',onEdInput);
 $('#custSel').onchange=e=>{const x=S.customers[e.target.value];q.custId=x?x.id:'';if(x){q.cust={name:x.name||'',contact:x.contact||'',phone:x.phone||'',email:x.email||'',address:x.address||'',city:x.city||'',country:x.country||'',taxOffice:x.taxOffice||'',taxNo:x.taxNo||''};
  if(x.lang&&x.lang!==q.lang)setLang(x.lang);if(x.cur&&x.cur!==q.cur)setCur(x.cur);vEditor(m);touch()}};
 $('#rateIn').onchange=e=>{const c2=q.cur==='TRY'?'USD':q.cur;q.rates={...q.rates,[c2]:num(e.target.value)};touch()};
 roPV.observe($('#pvbox'))}
function onEdInput(e){const t=e.target;if(t.id==='custSel'||t.id==='rateIn')return;
 if(t.dataset.sh){ED.q.show={...(ED.q.show||{}),[t.dataset.sh]:t.checked};touch();return}
 const k=t.dataset.k;if(k){if(e.type==='input'&&t.tagName==='SELECT')return;
  if(k==='lang'){setLang(t.value);vEditor($('#main'));touch();return}
  if(k==='cur'){setCur(t.value);vEditor($('#main'));touch();return}
  setQ(k,t.dataset.n?num(t.value):t.value);if(k==='status'&&e.type==='change')toast('Durum: '+stName(t.value));touch();return}
 const row=t.closest('[data-i]');if(row&&t.dataset.f){const it=ED.q.items[+row.dataset.i];if(!it)return;it[t.dataset.f]=t.dataset.f==='title'||t.dataset.f==='note'?t.value:num(t.value);
  const tot=row.querySelector('.tot');if(tot)tot.textContent=money(lineTot(it),ED.q.cur);touch()}}
function setLang(l){const q=ED.q,c=cfg(),o=q.lang;if(o===l)return;q.lang=l;
 if(q.delivery===tx(c.delivery,o))q.delivery=tx(c.delivery,l);if(q.payment===tx(c.payment,o))q.payment=tx(c.payment,l)}
function setCur(n){const q=ED.q,o=q.cur;if(o===n)return;
 for(const it of q.items)if(it.type==='item')it.price=conv(it.price,o,n,q);
 if(q.discType==='amt')q.discVal=conv(q.discVal,o,n,q);q.shipping=conv(q.shipping,o,n,q);q.install=conv(q.install,o,n,q);
 q.cur=n;if(n!=='TRY')q.vat=q.vat;toast(`Fiyatlar ${o} → ${n} çevrildi (kur: ${nf(rateOf(o==='TRY'?n:o,q),'tr',4)})`)}
ACT.seg=a=>{ED.v=a;$('.ed').dataset.v=a;$$('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.arg===a));if(a==='p')drawPV()};
function drawItems(){const q=ED.q,box=$('#items');if(!box)return;
 if(!q.items.length){box.innerHTML=`<div class="empty">Henüz ürün yok. <b>Ürün ekle</b> ile katalogdan seçin; ölçü, renk ve fiyat otomatik gelir.</div>`;return}
 box.innerHTML=q.items.map((it,i)=>{const mv=`<button class="btn i s" data-act="mvI" data-arg="${i}:-1" title="Yukarı" ${i?'':'disabled'}>${icon('up')}</button><button class="btn i s" data-act="mvI" data-arg="${i}:1" title="Aşağı" ${i<q.items.length-1?'':'disabled'}>${icon('dn')}</button>`;
  if(it.type==='sec')return `<div class="sec" data-i="${i}"><input data-f="title" value="${esc(it.title||'')}" placeholder="Bölüm / lokasyon adı (örn. Zemin kat)">${mv}<button class="btn i s" data-act="rmI" data-arg="${i}" title="Sil">${icon('trash')}</button></div>`;
  const im=itemImg(it),col=it.colorId?colorOf(it.colorId):null;
  return `<div class="it" data-i="${i}">${im?`<img src="${im}" alt="">`:`<div class="ph0">—</div>`}<div><div class="nm">${esc(tx(it.name,q.lang))}</div><div class="meta">${[it.code,dimText(it.fields,it.d,q.lang)||tx(it.dimsText,q.lang),tx(it.color,q.lang)||tx(col,q.lang)].filter(Boolean).map(esc).join(' · ')}${(it.opts||[]).length?'<br>+ '+it.opts.map(o=>esc(tx(o,q.lang))).join(', '):''}</div></div>
  <div class="nums"><label>Miktar (${esc(tx(UNITS[it.unit]||it.unit))})<input data-f="qty" inputmode="decimal" value="${esc(nf(num(it.qty),'tr',3))}"></label><label>Birim fiyat<input data-f="price" inputmode="decimal" value="${esc(nf(num(it.price),'tr',2))}"></label><label>İsk. %<input data-f="disc" inputmode="decimal" value="${esc(it.disc?nf(num(it.disc),'tr',2):'')}"></label><div class="tot">${money(lineTot(it),q.cur)}</div></div>
  <div class="acts"><input data-f="note" value="${esc(it.note||'')}" placeholder="Satır notu (isteğe bağlı)" style="flex:1;min-height:36px;padding:5px 9px;font-size:14px;min-width:140px">${mv}<button class="btn i s" data-act="edI" data-arg="${i}" title="Düzenle">${icon('edit')}</button><button class="btn i s" data-act="dupI" data-arg="${i}" title="Çoğalt">${icon('copy')}</button><button class="btn i s d" data-act="rmI" data-arg="${i}" title="Sil">${icon('trash')}</button></div></div>`}).join('')}
ACT.mvI=a=>{const [i,d]=a.split(':').map(Number),it=ED.q.items;const j=i+d;if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];drawItems();touch()};
ACT.rmI=a=>{const i=+a,o=ED.q.items[i];ED.q.items.splice(i,1);drawItems();touch();toast('Satır silindi',{undo:()=>{ED.q.items.splice(i,0,o);drawItems();touch()}})};
ACT.dupI=a=>{const i=+a;const c=clone(ED.q.items[i]);c.id=uid();ED.q.items.splice(i+1,0,c);drawItems();touch()};
ACT.addSec=()=>{ED.q.items.push({type:'sec',id:uid(),title:''});drawItems();touch();const ins=$$('#items .sec input');ins.at(-1)?.focus()};
ACT.edI=a=>{const it=ED.q.items[+a];if(!it)return;if(it.pid&&getP(it.pid))configure(getP(it.pid),+a);else freeLine(+a)};
function drawTotals(){const q=ED?.q,el=$('#tots');if(!el)return;const t=calc(q),M=v=>money(v,q.cur);
 el.innerHTML=`${t.lineDisc?`<div><span>Brüt</span><b>${M(t.gross)}</b></div><div><span>Satır iskontoları</span><b>-${M(t.lineDisc)}</b></div>`:''}<div><span>Ara toplam</span><b>${M(t.sub)}</b></div>${t.gd?`<div><span>Genel iskonto</span><b>-${M(t.gd)}</b></div>`:''}${t.ship?`<div><span>Nakliye</span><b>${M(t.ship)}</b></div>`:''}${t.inst?`<div><span>Montaj</span><b>${M(t.inst)}</b></div>`:''}<div><span>KDV %${nf(num(q.vat))}</span><b>${M(t.vat)}</b></div><div class="gt"><span>Genel toplam</span><span>${M(t.total)}</span></div>${q.cur!=='TRY'?`<div class="mut sm"><span>TL karşılığı</span><span>${money(conv(t.total,q.cur,'TRY',q),'TRY')}</span></div>`:''}${costLine(q)}`}
function costLine(q){let cost=0,has=false;for(const it of q.items){if(it.type!=='item')continue;const p=getP(it.pid),v=p?.variants?.[it.vi];if(v&&num(v.cost)){has=true;cost+=conv(num(v.cost),p.cur,q.cur,q)*num(it.qty)}}
 if(!has)return '';const t=calc(q);const pr=t.net-cost;return `<div class="mut sm"><span>Tahmini kâr (yalnız size görünür)</span><span>${money(pr,q.cur)} · %${t.net?nf(pr*100/t.net,'tr',1):0}</span></div>`}
function drawClauses(){const q=ED.q,c=cfg(),box=$('#clauses');if(!box)return;const l=q.lang;const inQ=new Map((q.clauses||[]).map(x=>[x.id,x]));
 const all=[...c.clauses.map(x=>inQ.get(x.id)||x),...(q.clauses||[]).filter(x=>!c.clauses.some(y=>y.id===x.id))];
 box.innerHTML=`<div class="row" style="margin-bottom:8px"><button class="btn s" data-act="clAll" data-arg="1">Tümünü seç</button><button class="btn s" data-act="clAll" data-arg="0">Tümünü kaldır</button><button class="btn s" data-act="clDef">Varsayılanlar</button><span class="sp"></span><button class="btn s p" data-act="clAdd">${icon('plus')}Bu teklife madde ekle</button></div>
 <p class="sm mut" style="margin:0 0 6px">Metne dokunarak yalnız bu teklif için düzenleyebilirsiniz. Kalıcı maddeler Ayarlar'dan yönetilir. Dil: ${l==='en'?'English':'Türkçe'}</p>
 ${all.map(x=>`<div class="cl" data-cid="${esc(x.id)}"><input type="checkbox" ${inQ.has(x.id)?'checked':''} data-cl="1" aria-label="Maddeyi ekle"><div class="tx" data-act="clEd" data-arg="${esc(x.id)}">${esc(tx(x,l))}</div><span></span></div>`).join('')}`;
 box.querySelectorAll('[data-cl]').forEach(cb=>cb.onchange=()=>{const id=cb.closest('.cl').dataset.cid;const src=inQ.get(id)||c.clauses.find(y=>y.id===id);
  const order=all.map(x=>x.id);let arr=(q.clauses||[]).filter(x=>x.id!==id);if(cb.checked)arr.push({id,tr:src.tr,en:src.en});arr.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));q.clauses=arr;$('#clCount').textContent=arr.length;touch()})}
ACT.clAll=a=>{const c=cfg();ED.q.clauses=a==='1'?[...c.clauses.map(x=>(ED.q.clauses.find(y=>y.id===x.id)||{id:x.id,tr:x.tr,en:x.en})),...ED.q.clauses.filter(x=>!c.clauses.some(y=>y.id===x.id))]:[];drawClauses();$('#clCount').textContent=ED.q.clauses.length;touch()};
ACT.clDef=()=>{ED.q.clauses=cfg().clauses.filter(x=>x.on).map(x=>({id:x.id,tr:x.tr,en:x.en}));drawClauses();$('#clCount').textContent=ED.q.clauses.length;touch()};
ACT.clEd=id=>{const q=ED.q,l=q.lang,c=cfg();let x=q.clauses.find(y=>y.id===id);const src=x||c.clauses.find(y=>y.id===id);
 const m=openModal({title:'Maddeyi düzenle (bu teklif)',body:`<label>Türkçe<textarea id="ctr" rows="4">${esc(src.tr||'')}</textarea></label><label>English<textarea id="cen" rows="4">${esc(src.en||'')}</textarea></label>`,foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="cok">Kaydet ve ekle</button>`});
 $('#cok',m).onclick=()=>{const v={id,tr:$('#ctr',m).value,en:$('#cen',m).value};const i=q.clauses.findIndex(y=>y.id===id);if(i>=0)q.clauses[i]=v;else q.clauses.push(v);closeModal();drawClauses();$('#clCount').textContent=q.clauses.length;touch()}};
ACT.clAdd=()=>{const m=openModal({title:'Bu teklife özel madde',body:`<label>Türkçe<textarea id="ctr" rows="4"></textarea></label><label>English (isteğe bağlı)<textarea id="cen" rows="4"></textarea></label>`,foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="cok">Ekle</button>`});
 $('#cok',m).onclick=()=>{const tr=$('#ctr',m).value.trim(),en=$('#cen',m).value.trim();if(!tr&&!en)return;ED.q.clauses.push({id:'q'+uid(),tr:tr||en,en:en||tr});closeModal();drawClauses();$('#clCount').textContent=ED.q.clauses.length;touch()}};
ACT.saveCustE=async()=>{const q=ED.q;if(!q.cust.name&&!q.cust.contact){toast('Önce firma adı veya yetkili girin');return}
 const id=q.custId&&S.customers[q.custId]?q.custId:uid();const ex=S.customers[id]||{};try{await put('customers',id,{...ex,...q.cust,id,lang:q.lang,cur:q.cur,updated:Date.now()});q.custId=id;touch();toast(ex.id?'Müşteri güncellendi':'Müşteri kaydedildi')}catch{}};
// önizleme
let pvT;function schedulePV(){clearTimeout(pvT);pvT=setTimeout(drawPV,250)}
function drawPV(){const el=$('#pvin');if(!el||!ED)return;if(getComputedStyle($('.pvcol')).display==='none')return;el.innerHTML=docHTML(ED.q);fitPV()}
function fitPV(){const b=$('#pvbox'),i=$('#pvin');if(!b||!i)return;const s=Math.min(1.2,(b.clientWidth-24)/794);i.style.transform=`scale(${s})`;b.style.height=(i.scrollHeight*s+24)+'px'}
const roPV=new ResizeObserver(()=>fitPV());

// ---------- Ürün seçici ve yapılandırma ----------
const PK={s:'',cat:''};
ACT.pick=()=>{const c=cfg();const m=openModal({title:'Ürün ekle',wide:true,body:`<div class="row"><input id="pks" placeholder="Ürün adı veya kod ara…" value="${esc(PK.s)}"></div>
 <div class="chips">${[{id:'',tr:'Tümü'},...c.cats].map(x=>`<button class="chip ${PK.cat===x.id?'on':''}" data-pc="${esc(x.id)}">${esc(x.tr)}</button>`).join('')}</div><div class="pick" id="pkg"></div>`});
 const draw=()=>{const s=PK.s.toLocaleLowerCase('tr');const l=ED.q.lang;const ps=products().filter(p=>(!PK.cat||p.cat===PK.cat)&&(!s||[tx(p.name,'tr'),tx(p.name,'en'),p.code,...p.variants.map(v=>v.code)].join(' ').toLocaleLowerCase('tr').includes(s)));
  $('#pkg',m).innerHTML=ps.map(p=>{const im=imgSrc(p.img);const pr=p.variants.map(v=>num(v.price)).filter(Boolean);
   return `<button class="pk" data-pid="${esc(p.id)}">${im?`<img src="${im}" alt="" loading="lazy">`:`<div class="ph0">Görsel yok</div>`}<div><b>${esc(tx(p.name,'tr'))}</b><span class="mut">${p.variants.length>1?p.variants.length+' ölçü · ':''}${pr.length?money(Math.min(...pr),p.cur)+(pr.length>1?'+':''):'Fiyat girilmedi'}</span></div></button>`}).join('')||'<div class="empty">Ürün bulunamadı</div>'};
 $('#pks',m).oninput=e=>{PK.s=e.target.value;draw()};
 m.addEventListener('click',e=>{const ch=e.target.closest('[data-pc]');if(ch){PK.cat=ch.dataset.pc;$$('[data-pc]',m).forEach(b=>b.classList.toggle('on',b===ch));draw()}
  const pk=e.target.closest('[data-pid]');if(pk)configure(getP(pk.dataset.pid),-1)});draw()};
function configure(p,editIdx){const q=ED.q,l=q.lang,c=cfg();const it=editIdx>=0?q.items[editIdx]:null;
 const CF={vi:it?it.vi:0,d:clone(it?it.d:p.variants[0]?.d)||{},color:it?it.colorId:'',opts:new Set((it?.opts||[]).map(o=>o.tr)),qty:it?it.qty:1,price:it?it.price:null,touched:!!it,disc:it?it.disc:0,note:it?.note||'',unit:it?.unit||p.unit||'adet',save:false};
 const colors=(p.colors&&p.colors.length?p.colors:c.colors.map(x=>x.id)).map(colorOf).filter(Boolean);
 const autoPrice=()=>{const v=p.variants[CF.vi];let base=v?conv(num(v.price),p.cur,q.cur,q):0;for(const o of p.options||[])if(CF.opts.has(o.tr))base+=conv(num(o.price),p.cur,q.cur,q);return r2(base)};
 if(CF.price==null)CF.price=autoPrice();
 const m=openModal({title:tx(p.name,'tr'),wide:true,body:`<div style="display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:16px" class="cfg">
  <div>${imgSrc(p.img)?`<img id="cfImg" src="${imgSrc(p.img)}" alt="" style="width:100%;border-radius:12px;aspect-ratio:1;object-fit:cover">`:''}<p class="sm mut">${esc(tx(p.desc,'tr'))}</p></div>
  <div style="display:grid;gap:14px"><div><h3 style="margin-bottom:8px">Ölçü / model</h3><div class="sw" id="cfV">${p.variants.map((v,i)=>`<button class="vbtn ${CF.vi===i?'on':''}" data-vi="${i}">${esc(v.code)}<small>${esc(dimText(p.fields,v.d,'tr')||'ölçü girilmedi')} · ${num(v.price)?money(num(v.price),p.cur):'fiyat yok'}</small></button>`).join('')}<button class="vbtn ${CF.vi===-1?'on':''}" data-vi="-1">Özel ölçü<small>Kendi ölçünüzü girin</small></button></div></div>
  <div id="cfD"></div>
  ${colors.length?`<div><h3 style="margin-bottom:8px">Renk</h3><div class="sw" id="cfC"><button class="swb ${!CF.color?'on':''}" data-c=""><i style="background:linear-gradient(135deg,#fff 45%,#d33 50%,#fff 55%)"></i>Belirtme</button>${colors.map(x=>`<button class="swb ${CF.color===x.id?'on':''}" data-c="${esc(x.id)}"><i style="background:${esc(x.hex)}"></i>${esc(x.id)} ${esc(x.tr)}</button>`).join('')}</div></div>`:''}
  ${(p.options||[]).length?`<div><h3 style="margin-bottom:8px">Ek seçenekler</h3><div style="display:grid;gap:6px">${p.options.map(o=>`<label class="ck"><input type="checkbox" data-o="${esc(o.tr)}" ${CF.opts.has(o.tr)?'checked':''}>${esc(o.tr)} ${num(o.price)?'(+'+money(num(o.price),p.cur)+')':''}</label>`).join('')}</div></div>`:''}
  <div class="g3"><label>Miktar<input id="cfQ" inputmode="decimal" value="${esc(nf(num(CF.qty),'tr',3))}"></label><label>Birim<select id="cfU">${Object.keys(UNITS).map(u=>`<option ${CF.unit===u?'selected':''}>${u}</option>`).join('')}</select></label>
  <label>Birim fiyat (${esc(q.cur)})<input id="cfP" inputmode="decimal" value="${esc(nf(CF.price,'tr',2))}"></label><label>İskonto %<input id="cfI" inputmode="decimal" value="${esc(CF.disc?nf(num(CF.disc),'tr',2):'')}"></label></div>
  <div id="cfHint" class="sm"></div>
  <label class="ck" ${can('prices')?'':'hidden'}><input type="checkbox" id="cfS">Bu fiyatı ürün kataloğuna da kaydet (sonraki tekliflerde otomatik gelsin)</label>
  <label>Satır notu<input id="cfN" value="${esc(CF.note)}" placeholder="örn. drenaj delikli, logo baskılı"></label></div></div>`,
  foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="cfOK">${icon(it?'edit':'plus')}${it?'Güncelle':'Teklife ekle'}</button>`});
 const drawD=()=>{const custom=CF.vi===-1;const v=p.variants[CF.vi];const box=$('#cfD',m);
  if(!custom&&v&&p.fields.every(f=>v.d?.[f]==null||v.d[f]==='')&&p.fields.length){box.innerHTML=`<p class="sm mut" style="margin:0">Bu model için katalogda ölçü yok. Ölçüyü aşağıya girebilirsiniz.</p>`}else box.innerHTML='';
  if(custom||(v&&p.fields.some(f=>v.d?.[f]==null||v.d[f]===''))){box.innerHTML+=`<div class="g3">${p.fields.map(f=>`<label>${esc(FIELDS[f]?.tr||f)}${['W','V'].includes(f)?'':' (cm)'}<input data-dim="${f}" inputmode="decimal" value="${esc(CF.d?.[f]??'')}"></label>`).join('')}</div>`}
  const hint=$('#cfHint',m);const ap=autoPrice();hint.innerHTML=CF.vi>=0&&!num(p.variants[CF.vi]?.price)?`<span style="color:var(--warn)">Bu ölçü için kayıtlı fiyat yok. Fiyatı girin ve “kataloğa kaydet”i işaretleyin.</span>`:CF.vi>=0?`<span class="mut">Katalog fiyatı: ${money(ap,q.cur)}${p.cur!==q.cur?' ('+money(num(p.variants[CF.vi].price),p.cur)+' üzerinden)':''}</span>`:`<span class="mut">Özel ölçü: fiyatı elle girin.</span>`;
  const im=$('#cfImg',m);if(im){const vimg=imgSrc(v?.img||p.img);if(vimg)im.src=vimg}};
 drawD();
 m.addEventListener('click',e=>{const vb=e.target.closest('[data-vi]');if(vb){CF.vi=+vb.dataset.vi;$$('[data-vi]',m).forEach(b=>b.classList.toggle('on',b===vb));CF.d=CF.vi>=0?clone(p.variants[CF.vi].d)||{}:clone(CF.d)||{};
   if(!CF.touched){CF.price=autoPrice();$('#cfP',m).value=nf(CF.price,'tr',2)}drawD()}
  const cb=e.target.closest('[data-c]');if(cb){CF.color=cb.dataset.c;$$('[data-c]',m).forEach(b=>b.classList.toggle('on',b===cb))}});
 m.addEventListener('input',e=>{const t=e.target;if(t.dataset.dim){CF.d={...CF.d,[t.dataset.dim]:t.value===''?'':num(t.value)}}
  if(t.id==='cfP'){CF.touched=true;CF.price=num(t.value)}if(t.id==='cfQ')CF.qty=num(t.value);if(t.id==='cfI')CF.disc=num(t.value);if(t.id==='cfN')CF.note=t.value;if(t.id==='cfS')CF.save=t.checked;if(t.id==='cfU')CF.unit=t.value;
  if(t.dataset.o!=null){t.checked?CF.opts.add(t.dataset.o):CF.opts.delete(t.dataset.o);if(!CF.touched){CF.price=autoPrice();$('#cfP',m).value=nf(CF.price,'tr',2)}}});
 $('#cfOK',m).onclick=async()=>{const v=p.variants[CF.vi];const col=CF.color?colorOf(CF.color):null;
  const item={type:'item',id:it?.id||uid(),pid:p.id,vi:CF.vi,code:CF.vi>=0?v.code:p.code,name:clone(p.name),fields:p.fields,d:clone(CF.d)||{},colorId:CF.color||'',color:col?{tr:col.id+' '+col.tr,en:col.id+' '+col.en}:null,
   opts:(p.options||[]).filter(o=>CF.opts.has(o.tr)).map(o=>({tr:o.tr,en:o.en||o.tr})),qty:CF.qty||1,unit:CF.unit,price:CF.price,disc:CF.disc,note:CF.note,img:String(v?.img||p.img||'').startsWith('data:')?'':(v?.img||p.img||'')};
  if(it)q.items[editIdx]=item;else q.items.push(item);
  if(CF.save&&CF.vi>=0){const np=clone(p);let base=CF.price;for(const o of p.options||[])if(CF.opts.has(o.tr))base-=conv(num(o.price),p.cur,q.cur,q);np.variants[CF.vi].price=conv(base,q.cur,p.cur,q);
   put('products',p.id,np).then(()=>toast('Katalog fiyatı güncellendi: '+np.variants[CF.vi].code)).catch(()=>{})}
  if(CF.save&&CF.vi===-1){const np=clone(p);np.variants.push({code:p.code+'-'+Object.values(CF.d||{}).filter(x=>x!=='').join('x'),d:clone(CF.d),price:conv(CF.price,q.cur,p.cur,q),cost:0});
   put('products',p.id,np).then(()=>toast('Yeni ölçü kataloğa eklendi')).catch(()=>{})}
  closeModal();drawItems();touch();if(!it)toast(tx(p.name,'tr')+' eklendi')}}
ACT.addFree=()=>freeLine(-1);
function freeLine(idx){const q=ED.q,it=idx>=0?q.items[idx]:null;
 const m=openModal({title:it?'Satırı düzenle':'Serbest satır',body:`<div class="g2"><label>Ürün / hizmet adı (TR)<input id="fN" value="${esc(it?.name?.tr||'')}" placeholder="örn. Nakliye, Montaj, Özel kalıp"></label><label>Adı (EN)<input id="fE" value="${esc(it?.name?.en||'')}"></label>
 <label>Kod<input id="fC" value="${esc(it?.code||'')}"></label><label>Ölçü / açıklama<input id="fD" value="${esc(tx(it?.dimsText,'tr'))}"></label>
 <label>Miktar<input id="fQ" inputmode="decimal" value="${esc(nf(num(it?.qty||1),'tr',3))}"></label><label>Birim<select id="fU">${Object.keys(UNITS).map(u=>`<option ${(it?.unit||'adet')===u?'selected':''}>${u}</option>`).join('')}</select></label>
 <label>Birim fiyat (${esc(q.cur)})<input id="fP" inputmode="decimal" value="${esc(it?nf(num(it.price),'tr',2):'')}"></label><label>İskonto %<input id="fI" inputmode="decimal" value="${esc(it?.disc||'')}"></label></div>`,
 foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="fOK">${it?'Güncelle':'Ekle'}</button>`});
 $('#fOK',m).onclick=()=>{const n=$('#fN',m).value.trim();if(!n){toast('Ad girin');return}const d=$('#fD',m).value.trim();
  const item={type:'item',id:it?.id||uid(),pid:null,vi:-1,code:$('#fC',m).value.trim(),name:{tr:n,en:$('#fE',m).value.trim()||n},fields:[],d:{},dimsText:d?{tr:d,en:d}:null,qty:num($('#fQ',m).value)||1,unit:$('#fU',m).value,price:num($('#fP',m).value),disc:num($('#fI',m).value),note:it?.note||'',opts:[]};
  if(it)q.items[idx]=item;else q.items.push(item);closeModal();drawItems();touch()}}

// ---------- PDF, yazdırma, paylaşım ----------
let H2P=null;
function loadH2P(){if(window.html2pdf)return Promise.resolve(true);if(H2P)return H2P;
 H2P=(async()=>{for(const src of ['html2pdf.bundle.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js']){try{await new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)});if(window.html2pdf)return true}catch{}}H2P=null;return false})();return H2P}
async function imgsReady(el){await Promise.all([...el.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));try{await document.fonts?.ready}catch{}}
const pdfName=q=>fnameSafe(`${q.no}${q.rev?'-R'+q.rev:''} ${q.cust?.name||q.cust?.contact||''} Teklif`)+'.pdf';
async function exportPDF(q){toast('PDF hazırlanıyor…',{ms:2500});const ok=await loadH2P();
 if(!ok){if(ST.mode==='local'){printQ(q);return}toast('PDF modülü yüklenemedi. İnternet bağlantınızı kontrol edin.');return}
 const host=$('#pdfhost');host.innerHTML=docHTML(q);await imgsReady(host);
 try{const blob=await html2pdf().set({margin:[8,0,10,0],image:{type:'jpeg',quality:.95},html2canvas:{scale:2,backgroundColor:'#ffffff',useCORS:true,scrollX:0,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy'],avoid:['tr','li','.avoid','.bx']}}).from(host.firstElementChild).outputPdf('blob');
  await saveFile(pdfName(q),blob,'application/pdf')}catch(e){console.error(e);toast('PDF oluşturulamadı')}finally{host.innerHTML=''}}
function printQ(q){const h=$('#printhost');h.innerHTML=docHTML(q);imgsReady(h).then(()=>{try{window.print()}catch{toast('Yazdırma bu görünümde desteklenmiyor; PDF indirin.')}})}
async function saveFile(name,data,mime){
 if(ST.dl){try{await ST.dl.save({filename:name,data});toast('İndirildi: '+name);return true}catch(e){if(e?.code!=='declined')toast('İndirilemedi ('+(e?.code||'hata')+')');return false}}
 const blob=data instanceof Blob?data:new Blob([data],{type:mime});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);toast('İndirildi: '+name);return true}
ACT.pdfE=async()=>{await saveQ();exportPDF(ED.q)};
ACT.printE=()=>printQ(ED.q);
function shareText(q){const c=cfg(),l=q.lang,t=calc(q),co=c.company;const who=q.cust?.contact||q.cust?.name||'';
 if(l==='en')return `Dear ${who||'Sir/Madam'},\n\nPlease find our quotation no. ${q.no}${q.rev?' Rev.'+q.rev:''}${q.project?' for '+q.project:''}.\nGrand total: ${money(t.total,q.cur,'en')}\nValid until: ${fdate(validUntil(q))}\n\nThe PDF is attached. Please let us know if you have any questions.\n\nBest regards,\n${q.preparedBy?q.preparedBy+'\n':''}${co.name}\n${co.phone}\n${co.web||''}`;
 return `Sayın ${who||'Yetkili'},\n\n${q.no}${q.rev?' Rev.'+q.rev:''} numaralı fiyat teklifimizi${q.project?' ('+q.project+')':''} bilgilerinize sunarız.\nGenel toplam: ${money(t.total,q.cur,'tr')}\nGeçerlilik: ${fdate(validUntil(q))}\n\nTeklif PDF'i ektedir. Sorularınız için bize ulaşabilirsiniz.\n\nSaygılarımızla,\n${q.preparedBy?q.preparedBy+'\n':''}${co.name}\n${co.phone}\n${co.web||''}`}
ACT.shareE=()=>{saveQ();const q=ED.q,txt=shareText(q),ph=waPhone(q.cust?.phone),em=q.cust?.email||'',subj=(q.lang==='en'?'Quotation ':'Fiyat Teklifi ')+q.no+(q.project?' - '+q.project:'');
 const wa=`https://wa.me/${ph}?text=${encodeURIComponent(txt)}`,gm=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(em)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(txt)}`,mt=`mailto:${encodeURIComponent(em)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(txt)}`;
 const m=openModal({title:'Teklifi gönder',body:`<ol class="sm" style="margin:0;padding-left:18px;display:grid;gap:4px"><li>Önce <b>PDF'i indirin</b>.</li><li>WhatsApp veya e-postayı açın, PDF'i ekleyip gönderin.</li><li>Teklifi <b>Gönderildi</b> olarak işaretleyin.</li></ol>
 <div class="g2"><button class="btn p" data-act="pdfE">${icon('down')}1. PDF indir</button><a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">${icon('wa')}WhatsApp${ph?' (+'+esc(ph)+')':''}</a><a class="btn" href="${esc(gm)}" target="_blank" rel="noopener">${icon('mail')}Gmail ile yaz</a><a class="btn" href="${esc(mt)}">${icon('mail')}E-posta uygulaması</a></div>
 ${em?`<p class="sm mut" style="margin:0">Alıcı: ${esc(em)}</p>`:''}<label>Mesaj metni<textarea id="shT" rows="9">${esc(txt)}</textarea></label>`,
 foot:`<button class="btn" id="shC">${icon('copy')}Metni kopyala</button><button class="btn p" id="shS">Gönderildi olarak işaretle</button>`});
 $('#shC',m).onclick=async()=>{try{await navigator.clipboard.writeText($('#shT',m).value);toast('Kopyalandı')}catch{$('#shT',m).select();toast('Metni seçip kopyalayın')}};
 $('#shS',m).onclick=()=>{ED.q.status='sent';const s=$('.bar select[data-k=status]');if(s)s.value='sent';touch();closeModal();toast('Gönderildi olarak işaretlendi')}};
