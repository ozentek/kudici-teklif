// ---------- Ürünler ve fiyat listesi ----------
const PF={s:'',cat:''};
function vProducts(m){const c=cfg();m.innerHTML=`<div class="ph"><div><h1>Ürünler ve birim fiyatlar</h1><p>Fiyatı kutuya yazın, otomatik kaydedilir ve tüm cihazlarda tekliflere kendiliğinden gelir.</p></div><span class="sp"></span>
 ${isAdmin()?`<button class="btn" data-act="bulk">${icon('pct')}Toplu fiyat</button><button class="btn" data-act="csvOut">${icon('down')}Excel (CSV)</button><label class="btn" style="color:var(--ink);font-size:14.5px">${icon('up2')}CSV yükle<input type="file" accept=".csv,text/csv" id="csvIn" hidden></label><button class="btn p" data-act="newP">${icon('plus')}Yeni ürün</button>`:''}</div>
 <div class="row" style="margin-bottom:10px"><input id="ps" placeholder="Ürün adı veya kod ara…" value="${esc(PF.s)}" style="max-width:420px"></div>
 <div class="chips" style="margin-bottom:12px">${[{id:'',tr:'Tümü'},...c.cats].map(x=>`<button class="chip ${PF.cat===x.id?'on':''}" data-act="pcat" data-arg="${esc(x.id)}">${esc(x.tr)}</button>`).join('')}</div><div id="pl"></div>`;
 $('#ps').oninput=e=>{PF.s=e.target.value;drawPL()};if($('#csvIn'))$('#csvIn').onchange=e=>{const f=e.target.files[0];if(f)importCSV(f);e.target.value=''};drawPL()}
ACT.pcat=a=>{PF.cat=a;renderView()};
function drawPL(){const s=PF.s.toLocaleLowerCase('tr');const ps=products(true).filter(p=>(!PF.cat||p.cat===PF.cat)&&(!s||[tx(p.name,'tr'),tx(p.name,'en'),p.code,...p.variants.map(v=>v.code)].join(' ').toLocaleLowerCase('tr').includes(s)));
 $('#pl').innerHTML=ps.length?`<div class="pgrid">${ps.map(p=>{const im=imgSrc(p.img);return `<div class="pc"><div class="top">${im?`<img src="${im}" alt="" loading="lazy">`:`<div class="ph0">Görsel yok</div>`}<div><div class="cd">${esc(p.code)} · ${esc(catName(p.cat))}${p.active===false?' · pasif':''}</div><div class="nm">${esc(tx(p.name,'tr'))}</div><div class="sm mut">${esc(p.cur)} · ${esc(p.unit||'adet')}${S.products?.[p.id]&&isDefault(p.id)?' · düzenlendi':''}</div></div></div>
 <table class="vt">${p.variants.map((v,i)=>`<tr><td><b>${esc(v.code)}</b><br><span class="mut sm">${esc(dimText(p.fields,v.d,'tr')||'—')}</span></td><td><input data-pp="${esc(p.id)}" data-vi="${i}" inputmode="decimal" value="${num(v.price)?esc(nf(num(v.price),'tr',2)):''}" placeholder="Fiyat ${esc(CURS[p.cur]?.sym||'')}" ${isAdmin()?'':'readonly'} aria-label="${esc(v.code)} fiyat"></td></tr>`).join('')}</table>
 <div class="ft">${isAdmin()?`<button class="btn s" data-act="edP" data-arg="${esc(p.id)}">${icon('edit')}Düzenle</button>`:''}<button class="btn s" data-act="toQ" data-arg="${esc(p.id)}">${icon('plus')}Teklife ekle</button></div></div>`}).join('')}</div>`:`<div class="empty">Ürün bulunamadı.</div>`;
 $$('[data-pp]').forEach(i=>i.onchange=async()=>{if(!isAdmin())return;const p=clone(getP(i.dataset.pp));if(!p)return;const v=p.variants[+i.dataset.vi];const old=v.price;v.price=num(i.value);if(v.price===num(old))return;
  try{await put('products',p.id,p);i.value=v.price?nf(v.price,'tr',2):'';toast(`${v.code}: ${money(v.price,p.cur)} kaydedildi`)}catch{i.value=old?nf(old,'tr',2):''}})}
ACT.toQ=id=>{if(!ED)ED={q:newQuote(),dirty:false,v:'e'};location.hash='teklif';setTimeout(()=>configure(getP(id),-1),60)};
ACT.newP=()=>editProduct({id:uid(),code:'',name:{tr:'',en:''},cat:PF.cat||'saksi',img:'',fields:['U','G','Y'],variants:[{code:'',d:{},price:0,cost:0}],colors:[...KP_COLORS],options:[],desc:{tr:'',en:''},cur:'TRY',unit:'adet',active:true,order:999},true);
ACT.edP=id=>{const p=getP(id);if(p)editProduct(clone(p),false)};
function editProduct(P0,isNew){const c=cfg();const p=P0;
 const body=()=>`<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:14px;align-items:start">
  <div style="display:grid;gap:8px">${imgSrc(p.img)?`<img src="${imgSrc(p.img)}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px">`:`<div class="ph0" style="width:100%;height:auto;aspect-ratio:1">Görsel yok</div>`}
  <label class="btn s">Görsel yükle<input type="file" accept="image/*" id="peImg" hidden></label>${p.img?`<button class="btn s" data-pe="noimg">Görseli kaldır</button>`:''}</div>
  <div class="g2"><label>Ürün kodu<input data-pk="code" value="${esc(p.code)}"></label><label>Kategori<select data-pk="cat">${c.cats.map(x=>`<option value="${esc(x.id)}" ${p.cat===x.id?'selected':''}>${esc(x.tr)}</option>`).join('')}</select></label>
  <label>Ürün adı (TR)<input data-pk="name.tr" value="${esc(p.name?.tr)}"></label><label>Ürün adı (EN)<input data-pk="name.en" value="${esc(p.name?.en)}"></label>
  <label>Fiyat para birimi<select data-pk="cur">${Object.keys(CURS).map(k=>`<option ${p.cur===k?'selected':''}>${k}</option>`).join('')}</select></label><label>Birim<select data-pk="unit">${Object.keys(UNITS).map(u=>`<option ${p.unit===u?'selected':''}>${u}</option>`).join('')}</select></label></div></div>
  <div class="g2"><label>Açıklama (TR)<textarea data-pk="desc.tr" rows="2">${esc(p.desc?.tr)}</textarea></label><label>Açıklama (EN)<textarea data-pk="desc.en" rows="2">${esc(p.desc?.en)}</textarea></label></div>
  <div><h3 style="margin-bottom:6px">Bu ürün için gerekli ölçü alanları</h3><div class="sw">${Object.entries(FIELDS).map(([k,f])=>`<label class="swb ${p.fields.includes(k)?'on':''}" style="padding:7px 12px"><input type="checkbox" data-fld="${k}" ${p.fields.includes(k)?'checked':''} hidden>${esc(f.tr)}</label>`).join('')}</div></div>
  <div><div class="hd" style="margin-bottom:6px"><h3>Ölçüler / modeller ve fiyatlar</h3><span class="sp"></span><button class="btn s" data-pe="addV">${icon('plus')}Ölçü ekle</button></div>
  <div class="scroll"><table class="tbl"><thead><tr><th>Kod</th>${p.fields.map(f=>`<th>${esc(FIELDS[f].tr)}</th>`).join('')}<th>Satış fiyatı</th><th>Maliyet</th><th></th></tr></thead><tbody>
  ${p.variants.map((v,i)=>`<tr><td><input data-vk="${i}:code" value="${esc(v.code)}" style="min-width:110px"></td>${p.fields.map(f=>`<td><input data-vk="${i}:d.${f}" inputmode="decimal" value="${esc(v.d?.[f]??'')}" style="min-width:64px"></td>`).join('')}<td><input data-vk="${i}:price" inputmode="decimal" value="${esc(num(v.price)?nf(num(v.price),'tr',2):'')}" style="min-width:100px"></td><td><input data-vk="${i}:cost" inputmode="decimal" value="${esc(num(v.cost)?nf(num(v.cost),'tr',2):'')}" style="min-width:90px" title="Yalnızca kâr hesabı için"></td><td><button class="btn i s d" data-pe="rmV:${i}" ${p.variants.length>1?'':'disabled'}>${icon('trash')}</button></td></tr>`).join('')}</tbody></table></div><p class="sm mut" style="margin:4px 0 0">Maliyet belgede görünmez; teklif ekranında tahmini kârı gösterir.</p></div>
  <div><h3 style="margin-bottom:6px">Sunulan renkler</h3><div class="sw">${c.colors.map(x=>`<label class="swb ${p.colors.includes(x.id)?'on':''}"><input type="checkbox" data-col="${esc(x.id)}" ${p.colors.includes(x.id)?'checked':''} hidden><i style="background:${esc(x.hex)}"></i>${esc(x.id)} ${esc(x.tr)}</label>`).join('')}</div></div>
  <div><div class="hd" style="margin-bottom:6px"><h3>Ek seçenekler (fiyata eklenir)</h3><span class="sp"></span><button class="btn s" data-pe="addO">${icon('plus')}Seçenek ekle</button></div>
  ${p.options.length?`<table class="tbl"><thead><tr><th>Seçenek (TR)</th><th>Option (EN)</th><th>Ek fiyat</th><th></th></tr></thead><tbody>${p.options.map((o,i)=>`<tr><td><input data-ok="${i}:tr" value="${esc(o.tr)}" placeholder="örn. Drenaj deliği"></td><td><input data-ok="${i}:en" value="${esc(o.en)}"></td><td><input data-ok="${i}:price" inputmode="decimal" value="${esc(num(o.price)?nf(num(o.price),'tr',2):'')}" style="min-width:90px"></td><td><button class="btn i s d" data-pe="rmO:${i}">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>`:`<p class="sm mut" style="margin:0">Örn. cam rüzgarlık, tekerlek, logo baskısı, drenaj deliği.</p>`}</div>
  <label class="ck"><input type="checkbox" data-pk="active" ${p.active!==false?'checked':''}>Aktif (teklif ekranında görünsün)</label>`;
 const m=openModal({title:isNew?'Yeni ürün':'Ürünü düzenle',wide:true,body:body(),foot:`${!isNew?`<button class="btn d" id="peDel">${icon('trash')}Sil</button>${isDefault(p.id)&&S.products?.[p.id]?`<button class="btn" id="peRst">Varsayılana döndür</button>`:''}<button class="btn" id="peDup">${icon('copy')}Kopyala</button>`:''}<span class="sp"></span><button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="peOK">Kaydet</button>`});
 const mc=$('.mc',m);const redraw=()=>{const y=mc.scrollTop;mc.innerHTML=body();mc.scrollTop=y;bindImg()};
 const bindImg=()=>{const f=$('#peImg',m);if(f)f.onchange=async e=>{const file=e.target.files[0];if(!file)return;try{p.img=await fileToURL(file,420,'image/jpeg',.8);redraw()}catch{toast('Görsel okunamadı')}}};bindImg();
 m.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.pk){const ks=t.dataset.pk.split('.');const val=t.type==='checkbox'?t.checked:t.value;if(ks.length>1){p[ks[0]]={...(p[ks[0]]||{}),[ks[1]]:val}}else p[ks[0]]=val}
  if(t.dataset.vk){const [i,k]=t.dataset.vk.split(':');const v=p.variants[+i];if(k.startsWith('d.')){v.d={...(v.d||{}),[k.slice(2)]:t.value===''?'':num(t.value)}}else v[k]=k==='code'?t.value:num(t.value)}
  if(t.dataset.ok){const [i,k]=t.dataset.ok.split(':');p.options[+i][k]=k==='price'?num(t.value):t.value}
  if(t.dataset.fld){p.fields=t.checked?[...p.fields,t.dataset.fld]:p.fields.filter(f=>f!==t.dataset.fld);const order=Object.keys(FIELDS);p.fields.sort((a,b)=>order.indexOf(a)-order.indexOf(b));redraw()}
  if(t.dataset.col){p.colors=t.checked?[...p.colors,t.dataset.col]:p.colors.filter(x=>x!==t.dataset.col);t.closest('.swb').classList.toggle('on',t.checked)}});
 m.addEventListener('click',e=>{const b=e.target.closest('[data-pe]');if(!b)return;const [a,i]=b.dataset.pe.split(':');
  if(a==='addV')p.variants.push({code:p.code||'',d:{},price:0,cost:0});if(a==='rmV')p.variants.splice(+i,1);if(a==='addO')p.options.push({tr:'',en:'',price:0});if(a==='rmO')p.options.splice(+i,1);if(a==='noimg')p.img='';redraw()});
 $('#peOK',m).onclick=async()=>{if(!tx(p.name,'tr').trim()){toast('Ürün adı girin');return}p.options=p.options.filter(o=>o.tr);try{await put('products',p.id,p);closeModal();renderView();toast('Ürün kaydedildi')}catch{}};
 const dl=$('#peDel',m);if(dl)dl.onclick=async()=>{if(!await ask('Ürün silinsin mi?',tx(p.name,'tr')+' katalogdan kaldırılacak. Eski teklifler etkilenmez.','Sil',true))return;
  const prev=S.products?.[p.id];try{if(isDefault(p.id))await put('products',p.id,{id:p.id,deleted:true});else await del('products',p.id);renderView();toast('Ürün silindi',{undo:()=>(prev?put('products',p.id,prev):del('products',p.id)).then(renderView)})}catch{}};
 const rs=$('#peRst',m);if(rs)rs.onclick=async()=>{try{await del('products',p.id);closeModal();renderView();toast('Varsayılan katalog bilgisine dönüldü')}catch{}};
 const dp=$('#peDup',m);if(dp)dp.onclick=()=>{closeModal();const n=clone(p);n.id=uid();n.name={tr:tx(p.name,'tr')+' (kopya)',en:tx(p.name,'en')+' (copy)'};editProduct(n,true)}}
function fileToURL(file,max,type,qual){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);const x=cv.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height)}x.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res(cv.toDataURL(type,qual))};img.onerror=rej;img.src=u})}
ACT.bulk=()=>{const c=cfg();const m=openModal({title:'Toplu fiyat güncelleme',body:`<p class="sm mut" style="margin:0">Enflasyon veya kur değişiminde tüm fiyatları tek seferde artırın ya da azaltın. Fiyatı boş olan ürünler değişmez.</p>
 <div class="g2"><label>Kapsam<select id="bS"><option value="">Tüm ürünler</option>${c.cats.map(x=>`<option value="${esc(x.id)}">${esc(x.tr)}</option>`).join('')}</select></label><label>Değişim %<input id="bP" inputmode="decimal" placeholder="örn. 10 veya -5"></label>
 <label>Yuvarlama<select id="bR"><option value="0">Yok (kuruş)</option><option value="1">1'e</option><option value="10" selected>10'a</option><option value="50">50'ye</option><option value="100">100'e</option></select></label></div><div id="bInfo" class="sm"></div>`,
 foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="bOK">Uygula</button>`});
 const scope=()=>products(true).filter(p=>(!$('#bS',m).value||p.cat===$('#bS',m).value)&&p.variants.some(v=>num(v.price)));
 const info=()=>{const n=scope().length,pc=num($('#bP',m).value);$('#bInfo',m).textContent=`${n} ürün etkilenecek${pc?' · %'+nf(pc)+' '+(pc>0?'artış':'indirim'):''}`};m.addEventListener('input',info);m.addEventListener('change',info);info();
 $('#bOK',m).onclick=async()=>{const pc=num($('#bP',m).value),rd=num($('#bR',m).value);if(!pc){toast('Yüzde girin');return}const list=scope();$('#bOK',m).disabled=true;let i=0;
  try{for(const p0 of list){const p=clone(p0);p.variants.forEach(v=>{if(num(v.price)){let x=num(v.price)*(1+pc/100);v.price=rd?Math.round(x/rd)*rd:r2(x)}});await put('products',p.id,p);i++;$('#bInfo',m).textContent=`${i}/${list.length} güncellendi…`}
   closeModal();renderView();toast(`${i} ürünün fiyatı güncellendi`)}catch{$('#bOK',m).disabled=false}}};
const csvCell=v=>{const s=String(v??'');return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
ACT.csvOut=()=>{const rows=[['ID','Kategori','Ürün kodu','Ürün adı','Varyant kodu','Ölçü','Fiyat','Para birimi','Maliyet']];
 for(const p of products(true))p.variants.forEach(v=>rows.push([p.id,catName(p.cat),p.code,tx(p.name,'tr'),v.code,dimText(p.fields,v.d,'tr'),num(v.price)?String(num(v.price)).replace('.',','):'',p.cur,num(v.cost)?String(num(v.cost)).replace('.',','):'']));
 saveFile('Kudici fiyat listesi '+todayStr()+'.csv','﻿'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n'),'text/csv')};
function parseCSV(t){const out=[];let row=[],cell='',q=false;const sep=t.split('\n')[0].includes(';')?';':',';
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}
  else if(ch==='"')q=true;else if(ch===sep){row.push(cell);cell=''}else if(ch==='\n'){row.push(cell.replace(/\r$/,''));out.push(row);row=[];cell=''}else cell+=ch}
 if(cell||row.length){row.push(cell.replace(/\r$/,''));out.push(row)}return out}
async function importCSV(file){const t=(await file.text()).replace(/^﻿/,'');const rows=parseCSV(t);const h=rows.shift()||[];const iI=h.indexOf('ID'),iV=h.indexOf('Varyant kodu'),iP=h.indexOf('Fiyat'),iC=h.indexOf('Maliyet');
 if(iI<0||iV<0||iP<0){toast('CSV başlıkları tanınmadı. Önce “Excel (CSV)” ile indirip o dosyayı düzenleyin.');return}
 const ch={};for(const r of rows){const p=getP(r[iI]);if(!p)continue;const vi=p.variants.findIndex(v=>v.code===r[iV]);if(vi<0)continue;const np=ch[p.id]||(ch[p.id]=clone(p));
  if(r[iP]!==undefined&&r[iP]!=='')np.variants[vi].price=num(r[iP]);if(iC>=0&&r[iC])np.variants[vi].cost=num(r[iC])}
 const list=Object.values(ch).filter(p=>JSON.stringify(p.variants)!==JSON.stringify(getP(p.id).variants));
 if(!list.length){toast('Değişen fiyat bulunamadı');return}if(!await ask('Fiyatlar içe aktarılsın mı?',list.length+' üründe fiyat değişikliği bulundu.','Aktar'))return;
 let n=0;try{for(const p of list){await put('products',p.id,p);n++}toast(n+' ürün güncellendi');renderView()}catch{}}

// ---------- Müşteriler ----------
const CFQ={s:''};
function vCustomers(m){m.innerHTML=`<div class="ph"><div><h1>Müşteriler</h1><p>Kayıtlı müşteriler tekliflerde tek dokunuşla seçilir.</p></div><span class="sp"></span><button class="btn p" data-act="newC">${icon('plus')}Yeni müşteri</button></div>
 <div class="row" style="margin-bottom:12px"><input id="cs" placeholder="Firma, kişi, telefon veya ülke ara…" value="${esc(CFQ.s)}" style="max-width:420px"></div><div id="cl"></div>`;$('#cs').oninput=e=>{CFQ.s=e.target.value;drawCL()};drawCL()}
function drawCL(){const s=CFQ.s.toLocaleLowerCase('tr');const qs=Object.values(S.quotes||{});const cs=Object.values(S.customers||{}).filter(c=>!s||[c.name,c.contact,c.phone,c.email,c.country,c.city].join(' ').toLocaleLowerCase('tr').includes(s)).sort((a,b)=>String(a.name||a.contact).localeCompare(String(b.name||b.contact),'tr'));
 $('#cl').innerHTML=cs.length?`<div class="list">${cs.map(c=>{const mine=qs.filter(q=>q.custId===c.id);const won=mine.filter(q=>q.status==='won');return `<div class="li" data-act="edC" data-arg="${esc(c.id)}" role="button" tabindex="0"><div><div class="t">${esc(c.name||c.contact)}</div><div class="s">${[c.contact,c.phone,c.city,c.country].filter(Boolean).map(esc).join(' · ')}</div></div><div class="a sm">${mine.length} teklif<div class="mut">${won.length?won.length+' onay · '+money(won.reduce((a,q)=>a+qTRY(q),0),'TRY'):''}</div></div></div>`}).join('')}</div>`:`<div class="empty">Henüz müşteri yok. Teklif ekranındaki “Müşteri kaydına ekle” ile de kaydedebilirsiniz.</div>`}
ACT.newC=()=>editCust({id:uid(),name:'',contact:'',phone:'',email:'',address:'',city:'',country:'Türkiye',taxOffice:'',taxNo:'',lang:'tr',cur:'TRY',notes:''},true);
ACT.edC=id=>{const c=S.customers[id];if(c)editCust(clone(c),false)};
function editCust(c,isNew){const f=(k,l,a='')=>`<label>${l}<input data-ck="${k}" value="${esc(c[k]||'')}" ${a}></label>`;
 const m=openModal({title:isNew?'Yeni müşteri':(c.name||c.contact),body:`<div class="g2">${f('name','Firma adı')}${f('contact','Yetkili kişi')}${f('phone','Telefon','inputmode="tel"')}${f('email','E-posta','inputmode="email"')}${f('address','Adres')}${f('city','Şehir')}${f('country','Ülke')}${f('taxOffice','Vergi dairesi')}${f('taxNo','Vergi no / VAT ID')}
 <label>Teklif dili<select data-ck="lang"><option value="tr" ${c.lang!=='en'?'selected':''}>Türkçe</option><option value="en" ${c.lang==='en'?'selected':''}>English</option></select></label><label>Para birimi<select data-ck="cur">${Object.keys(CURS).map(k=>`<option ${c.cur===k?'selected':''}>${k}</option>`).join('')}</select></label></div>
 <label>Notlar<textarea data-ck="notes" rows="2">${esc(c.notes||'')}</textarea></label>`,
 foot:`${!isNew?`<button class="btn d" id="cDel">${icon('trash')}Sil</button><button class="btn" id="cQ">${icon('file')}Bu müşteriye teklif</button>`:''}<span class="sp"></span><button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="cOK">Kaydet</button>`});
 m.addEventListener('input',e=>{const k=e.target.dataset.ck;if(k)c[k]=e.target.value});m.addEventListener('change',e=>{const k=e.target.dataset.ck;if(k)c[k]=e.target.value});
 $('#cOK',m).onclick=async()=>{if(!c.name&&!c.contact){toast('Firma adı veya yetkili girin');return}c.updated=Date.now();try{await put('customers',c.id,c);closeModal();renderView();toast('Müşteri kaydedildi')}catch{}};
 const d=$('#cDel',m);if(d)d.onclick=async()=>{if(!await ask('Müşteri silinsin mi?',(c.name||c.contact)+' silinecek. Teklifleri silinmez.','Sil',true))return;const o=S.customers[c.id];try{await del('customers',c.id);closeModal();renderView();toast('Müşteri silindi',{undo:()=>put('customers',c.id,o).then(renderView)})}catch{}};
 const nq=$('#cQ',m);if(nq)nq.onclick=async()=>{closeModal();if(ED&&ED.dirty)await saveQ();const q=newQuote(c);if(c.lang)q.lang=c.lang;if(c.cur&&c.cur!==q.cur)q.cur=c.cur;const cc=cfg();q.delivery=tx(cc.delivery,q.lang);q.payment=tx(cc.payment,q.lang);if(q.cur!=='TRY')q.vat=0;ED={q,dirty:false,v:'e'};location.hash='teklif'}}

// ---------- Ayarlar ----------
const SD={d:null,dirty:false,open:new Set(['firma'])};
function sGet(path){return path.split('.').reduce((o,k)=>o?.[k],SD.d)}
function sSet(path,v){let o=SD.d;const ks=path.split('.');for(let i=0;i<ks.length-1;i++){o[ks[i]]=o[ks[i]]??{};o=o[ks[i]]}o[ks.at(-1)]=v;SD.dirty=true;const b=$('#sSave');if(b){b.disabled=false;b.textContent='Ayarları kaydet'}}
const sIn=(k,l,a='')=>`<label>${l}<input data-s="${k}" value="${esc(sGet(k)??'')}" ${a}></label>`;
const sTa=(k,l,r=2)=>`<label>${l}<textarea data-s="${k}" rows="${r}">${esc(sGet(k)??'')}</textarea></label>`;
function sec(id,title,html){return `<details class="card" data-sec="${id}" ${SD.open.has(id)?'open':''}><summary>${title}</summary>${html}</details>`}
function vSettings(m){if(!isAdmin()){m.innerHTML=`<div class="ph"><h1>Hesabım</h1></div>${accountCard()}`;return}
 if(!SD.d||!SD.dirty)SD.d=clone(cfg());const d=SD.d;const y=window.scrollY;
 m.innerHTML=`<div id="sv"><div class="bar"><h1 style="font-size:26px">Ayarlar</h1><span class="sp"></span><button class="btn" data-act="sCancel" ${SD.dirty?'':'hidden'}>Vazgeç</button><button class="btn p" id="sSave" data-act="sSave" ${SD.dirty?'':'disabled'}>${SD.dirty?'Ayarları kaydet':'Kaydedildi'}</button></div>
 <div style="display:grid;gap:12px">${accountCard()}${usersCard()}
 ${sec('firma','Firma bilgileri',`<div class="g2">${sIn('company.name','Firma adı')}${sIn('company.legal','Ticari unvan')}${sIn('company.address','Adres')}${sIn('company.phone','Telefon')}${sIn('company.email','E-posta')}${sIn('company.web','Web sitesi')}${sIn('company.taxOffice','Vergi dairesi')}${sIn('company.taxNo','Vergi no')}${sIn('company.slogan.tr','Slogan (TR)')}${sIn('company.slogan.en','Slogan (EN)')}</div>`)}
 ${sec('logo','Logo, kaşe ve renk',`<div class="g2"><div style="display:grid;gap:8px"><b>Logo</b><img src="${d.logo||IMG.logo}" alt="" style="max-height:110px;max-width:100%;object-fit:contain;background:#fff;border-radius:10px;padding:8px;border:1px solid var(--line)"><div class="row"><label class="btn s">Logo yükle<input type="file" accept="image/*" data-up="logo" hidden></label>${d.logo?`<button class="btn s" data-act="sClr" data-arg="logo">Orijinal logoya dön</button>`:''}</div></div>
  <div style="display:grid;gap:8px"><b>Kaşe / imza (isteğe bağlı)</b>${d.stamp?`<img src="${d.stamp}" alt="" style="max-height:110px;max-width:100%;object-fit:contain;background:#fff;border-radius:10px;padding:8px;border:1px solid var(--line)">`:`<div class="ph0" style="width:100%;height:110px">Yok</div>`}<div class="row"><label class="btn s">Kaşe yükle<input type="file" accept="image/*" data-up="stamp" hidden></label>${d.stamp?`<button class="btn s" data-act="sClr" data-arg="stamp">Kaldır</button>`:''}</div></div>
  <label>Teklif belgesi ana rengi<input type="color" data-s="docColor" value="${esc(d.docColor)}" style="height:46px;padding:4px"></label></div>`)}
 ${sec('teklif','Teklif varsayılanları',`<div class="g2">${sIn('prefix','Teklif no ön eki (örn. KP)')}${sIn('validityDays','Geçerlilik süresi (gün)','inputmode="numeric" data-n="1"')}${sIn('vat','Varsayılan KDV %','inputmode="decimal" data-n="1"')}
  <label>Varsayılan dil<select data-s="lang"><option value="tr" ${d.lang==='tr'?'selected':''}>Türkçe</option><option value="en" ${d.lang==='en'?'selected':''}>English</option></select></label><label>Varsayılan para birimi<select data-s="cur">${Object.keys(CURS).map(k=>`<option ${d.cur===k?'selected':''}>${k}</option>`).join('')}</select></label>
  ${sIn('preparedBy','Hazırlayan (adınız)')}<label>Teslim şekli<select data-s="incoterm">${INCOTERMS.map(k=>`<option value="${k}" ${d.incoterm===k?'selected':''}>${k||'—'}</option>`).join('')}</select></label>
  ${sIn('delivery.tr','Teslim süresi (TR)')}${sIn('delivery.en','Lead time (EN)')}${sIn('payment.tr','Ödeme şekli (TR)')}${sIn('payment.en','Payment terms (EN)')}${sIn('footer.tr','Alt bilgi (TR)')}${sIn('footer.en','Footer (EN)')}</div>
  <h3 style="margin:14px 0 8px">Belgede varsayılan olarak göster</h3><div class="g2">${[['img','Ürün görselleri'],['qr','QR kodlar'],['bank','Banka bilgileri'],['sig','İmza / kaşe alanı'],['words','Tutarı yazıyla'],['disc','İskonto sütunu'],['clauses','Sözleşme maddeleri'],['alt','TL karşılığı (dövizli)']].map(([k,n])=>`<label class="ck"><input type="checkbox" data-sb="show.${k}" ${d.show[k]?'checked':''}>${n}</label>`).join('')}</div>`)}
 ${sec('kur','Döviz kurları',`<p class="sm mut" style="margin:0 0 10px">1 birim döviz kaç TL? Yeni teklifler bu kurlarla açılır; her teklifte ayrıca değiştirilebilir. Son güncelleme: <b>${fdate(d.ratesDate)}</b></p><div class="g3">${['USD','EUR','GBP'].map(k=>`<label>${k} / TL<input data-s="rates.${k}" data-n="1" inputmode="decimal" value="${esc(nf(num(d.rates[k]),'tr',4))}"></label>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn s" data-act="sRates">İnternetten güncelle</button><a class="btn s" href="https://www.tcmb.gov.tr/kurlar/today.xml" target="_blank" rel="noopener">TCMB kurlarını aç</a></div>`)}
 ${sec('banka','Banka hesapları',`${d.banks.map((b,i)=>`<div class="g2" style="padding:10px 0;border-top:${i?'1px solid var(--line)':'0'}"><label>Banka<input data-s="banks.${i}.bank" value="${esc(b.bank)}"></label><label>Hesap sahibi<input data-s="banks.${i}.holder" value="${esc(b.holder)}"></label><label>IBAN<input data-s="banks.${i}.iban" value="${esc(b.iban)}"></label><label>Döviz<div class="row" style="flex-wrap:nowrap"><select data-s="banks.${i}.cur">${Object.keys(CURS).map(k=>`<option ${b.cur===k?'selected':''}>${k}</option>`).join('')}</select><button class="btn i d" data-act="sRm" data-arg="banks:${i}">${icon('trash')}</button></div></label></div>`).join('')}
  <button class="btn s" data-act="sAdd" data-arg="banks">${icon('plus')}Hesap ekle</button>`)}
 ${sec('qr','Sosyal medya, e-posta ve QR kodlar',`<p class="sm mut" style="margin:0 0 10px">İşaretli olanlar teklifin altında QR kod olarak basılır. Instagram için kullanıcı adı, WhatsApp için numara (905xx…) yeterli.</p>
  ${d.socials.map((s,i)=>`<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) auto auto auto;gap:8px;align-items:center;padding:6px 0"><select data-s="socials.${i}.type">${Object.keys(SOC).map(k=>`<option value="${k}" ${s.type===k?'selected':''}>${esc(SOC[k].tr)}</option>`).join('')}</select><input data-s="socials.${i}.val" value="${esc(s.val)}" placeholder="Bağlantı / kullanıcı adı / numara">
  <label class="ck" title="Teklifte göster"><input type="checkbox" data-sb="socials.${i}.on" ${s.on?'checked':''}>Teklifte</label>${s.val?`<img src="${qrURL(socialURL(s))}" alt="" style="width:44px;height:44px;image-rendering:pixelated;background:#fff;padding:2px;border-radius:4px">`:'<span></span>'}<button class="btn i s d" data-act="sRm" data-arg="socials:${i}">${icon('trash')}</button></div>`).join('')}
  <button class="btn s" data-act="sAdd" data-arg="socials">${icon('plus')}Ekle</button>`)}
 ${sec('renk','Renk kartelası',`<div class="scroll"><table class="tbl"><thead><tr><th>Kod</th><th>Renk (TR)</th><th>Colour (EN)</th><th>Ton</th><th></th></tr></thead><tbody>${d.colors.map((c,i)=>`<tr><td><input data-s="colors.${i}.id" value="${esc(c.id)}" style="min-width:70px"></td><td><input data-s="colors.${i}.tr" value="${esc(c.tr)}" style="min-width:120px"></td><td><input data-s="colors.${i}.en" value="${esc(c.en)}" style="min-width:120px"></td><td><input type="color" data-s="colors.${i}.hex" value="${esc(c.hex)}" style="width:56px;padding:3px"></td><td><button class="btn i s d" data-act="sRm" data-arg="colors:${i}">${icon('trash')}</button></td></tr>`).join('')}</tbody></table></div><button class="btn s" data-act="sAdd" data-arg="colors">${icon('plus')}Renk ekle</button>`)}
 ${sec('kat','Ürün kategorileri',`${d.cats.map((c,i)=>`<div class="g2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;padding:4px 0"><input data-s="cats.${i}.tr" value="${esc(c.tr)}" aria-label="Kategori TR"><input data-s="cats.${i}.en" value="${esc(c.en)}" aria-label="Category EN"><button class="btn i s d" data-act="sRm" data-arg="cats:${i}">${icon('trash')}</button></div>`).join('')}<button class="btn s" data-act="sAdd" data-arg="cats">${icon('plus')}Kategori ekle</button>`)}
 ${sec('madde',`Sözleşme maddeleri (${d.clauses.length})`,`<p class="sm mut" style="margin:0 0 8px">“Varsayılan” işaretli maddeler her yeni teklife otomatik eklenir. Teklif ekranında tek tek açıp kapatabilirsiniz.</p>
  ${d.clauses.map((c,i)=>`<div style="display:grid;gap:6px;padding:10px 0;border-top:1px solid var(--line)"><div class="row"><b>${i+1}.</b><label class="ck"><input type="checkbox" data-sb="clauses.${i}.on" ${c.on?'checked':''}>Varsayılan</label><span class="sp"></span><button class="btn i s" data-act="sMv" data-arg="${i}:-1" ${i?'':'disabled'}>${icon('up')}</button><button class="btn i s" data-act="sMv" data-arg="${i}:1" ${i<d.clauses.length-1?'':'disabled'}>${icon('dn')}</button><button class="btn i s d" data-act="sRm" data-arg="clauses:${i}">${icon('trash')}</button></div>
  <div class="g2"><textarea data-s="clauses.${i}.tr" rows="3" aria-label="Madde TR">${esc(c.tr)}</textarea><textarea data-s="clauses.${i}.en" rows="3" aria-label="Clause EN">${esc(c.en)}</textarea></div></div>`).join('')}
  <div class="row"><button class="btn s p" data-act="sAdd" data-arg="clauses">${icon('plus')}Madde ekle</button><button class="btn s" data-act="sClDef">Eksik varsayılan maddeleri geri yükle</button></div>`)}
 ${sec('yedek','Yedekleme ve veri taşıma',`<p class="sm mut" style="margin:0 0 10px">${ST.mode==='sb'?'Tüm veriler ortak veritabanında (Supabase) saklanır; tüm kullanıcılar aynı ürün ve fiyatları görür, yönetici herkesin tekliflerini görür. Yine de düzenli yedek alın.':ST.mode==='db'?'Verileriniz Claude hesabınızda bulutta saklanır ve bu bağlantıyı açtığınız her cihazda (telefon, farklı bilgisayar) aynı görünür. Yine de düzenli yedek almanızı öneririz.':'Veriler bu cihazın tarayıcısında saklanıyor. Başka cihaza taşımak için yedeği indirip orada yükleyin.'}</p>
  <div class="row"><button class="btn" data-act="bkOut">${icon('down')}Yedeği indir (JSON)</button><button class="btn" data-act="bkCopy">${icon('copy')}Yedeği kopyala</button><label class="btn">${icon('up2')}Yedek yükle<input type="file" accept=".json,application/json" id="bkIn" hidden></label></div>
  <p class="sm mut">${Object.keys(S.quotes).length} teklif · ${Object.keys(S.customers).length} müşteri · ${products(true).length} ürün</p>`)}
 ${sec('kurulum','Telefona ve bilgisayara kurulum',`<ol style="margin:0;padding-left:20px;display:grid;gap:6px"><li><b>iPhone:</b> Bu sayfayı Safari'de açın → Paylaş → <i>Ana Ekrana Ekle</i>. Ya da Claude uygulamasında açın.</li><li><b>Android:</b> Chrome'da açın → ⋮ menü → <i>Ana ekrana ekle</i> / <i>Uygulamayı yükle</i>.</li><li><b>Bilgisayar:</b> ${ST.mode==='sb'?'Chrome/Edge adres çubuğundaki “Yükle” simgesiyle uygulama olarak kurabilir ya da yer imi olarak saklayabilirsiniz.':'Claude masaüstü uygulamasında '+(ST.desk?'aşağıdaki düğmeyle':'artifact menüsünden')+' masaüstü uygulaması olarak kurabilir ya da tarayıcıda yer imi olarak saklayabilirsiniz.'}</li><li>${ST.mode==='sb'?'Her çalışan kendi kullanıcı adı ve şifresiyle girer; veriler ortaktır.':'Aynı Claude hesabıyla açılan her cihazda ürünler, fiyatlar, müşteriler ve teklifler ortaktır.'}</li></ol>
  <div class="row" style="margin-top:10px"><button class="btn" id="sInst" hidden>Masaüstü uygulaması olarak kur</button></div>`)}
 </div></div>`;
 window.scrollTo(0,y);
 const box=$('#sv');box.addEventListener('input',sInput);box.addEventListener('change',sInput);
 $$('details[data-sec]',m).forEach(dt=>dt.addEventListener('toggle',()=>dt.open?SD.open.add(dt.dataset.sec):SD.open.delete(dt.dataset.sec)));
 $$('[data-up]',m).forEach(f=>f.onchange=async e=>{const file=e.target.files[0];if(!file)return;try{let u=await fileToURL(file,f.dataset.up==='logo'?640:420,'image/png');if(u.length>200000)u=await fileToURL(file,560,'image/jpeg',.88);sSet(f.dataset.up,u);vSettings(m)}catch{toast('Görsel okunamadı')}});
 const bk=$('#bkIn',m);if(bk)bk.onchange=e=>{const f=e.target.files[0];if(f)importBackup(f);e.target.value=''};
 const si=$('#sInst',m);if(si&&ST.desk?.install){ST.desk.install.state().then(s=>{if(s==='available'){si.hidden=false;si.onclick=()=>ST.desk.install.request().catch(()=>{})}}).catch(()=>{})}}
function sInput(e){const t=e.target;if(t.dataset.s){if(e.type==='input'&&t.tagName==='SELECT')return;sSet(t.dataset.s,t.dataset.n?num(t.value):t.value);$('[data-act=sCancel]')?.removeAttribute('hidden')}
 if(t.dataset.sb&&e.type==='change'){sSet(t.dataset.sb,t.checked);$('[data-act=sCancel]')?.removeAttribute('hidden')}}
ACT.sSave=async()=>{const d=clone(SD.d);d.cats=d.cats.map((c,i)=>({...c,id:c.id||('k'+uid())}));d.clauses=d.clauses.filter(c=>c.tr||c.en);d.socials=d.socials.filter(s=>s.type);
 try{await put('settings','settings',d);SD.dirty=false;SD.d=null;renderView();toast('Ayarlar kaydedildi')}catch{}};
ACT.sCancel=()=>{SD.dirty=false;SD.d=null;renderView()};
ACT.sClr=k=>{sSet(k,'');vSettings($('#main'))};
ACT.sAdd=k=>{const blank={banks:{bank:'',holder:cfg().company.name,iban:'',cur:'TRY'},socials:{type:'instagram',val:'',on:true},colors:{id:'R'+(SD.d.colors.length+1),tr:'',en:'',hex:'#bbbbbb'},cats:{id:'k'+uid(),tr:'Yeni kategori',en:'New category'},clauses:{id:'c'+uid(),on:true,tr:'',en:''}}[k];
 SD.d[k]=[...SD.d[k],blank];SD.dirty=true;SD.open.add({banks:'banka',socials:'qr',colors:'renk',cats:'kat',clauses:'madde'}[k]);vSettings($('#main'))};
ACT.sRm=a=>{const [k,i]=a.split(':');SD.d[k]=SD.d[k].filter((_,j)=>j!==+i);SD.dirty=true;vSettings($('#main'))};
ACT.sMv=a=>{const [i,d]=a.split(':').map(Number);const c=SD.d.clauses;const j=i+d;if(j<0||j>=c.length)return;[c[i],c[j]]=[c[j],c[i]];SD.dirty=true;vSettings($('#main'))};
ACT.sClDef=()=>{const have=new Set(SD.d.clauses.map(c=>c.id));const add=DEF_CLAUSES.filter(c=>!have.has(c.id));SD.d.clauses=[...SD.d.clauses,...clone(add)];SD.dirty=true;vSettings($('#main'));toast(add.length+' madde eklendi')};
ACT.sRates=async()=>{try{const r=await fetch('https://open.er-api.com/v6/latest/TRY');const j=await r.json();for(const k of ['USD','EUR','GBP'])if(j.rates?.[k])SD.d.rates[k]=r2(1/j.rates[k]*10000)/10000;SD.d.ratesDate=todayStr();SD.dirty=true;vSettings($('#main'));toast('Kurlar güncellendi, kaydetmeyi unutmayın')}
 catch{toast('Bu görünümde internetten kur çekilemiyor. TCMB sayfasındaki satış kurunu elle girin.',{ms:6000})}};
// yedek
const backupData=()=>({app:'kudici-teklif',v:1,at:new Date().toISOString(),settings:S.settings,products:S.products,customers:S.customers,quotes:S.quotes});
ACT.bkOut=()=>saveFile('Kudici teklif yedek '+todayStr()+'.json',JSON.stringify(backupData(),null,1),'application/json');
ACT.bkCopy=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(backupData()));toast('Yedek panoya kopyalandı')}catch{toast('Kopyalanamadı')}};
async function importBackup(file){let j;try{j=JSON.parse(await file.text())}catch{toast('Dosya okunamadı');return}if(j?.app!=='kudici-teklif'){toast('Bu dosya bir Kudici teklif yedeği değil');return}
 const n=Object.keys(j.quotes||{}).length,c=Object.keys(j.customers||{}).length,p=Object.keys(j.products||{}).length;
 if(!await ask('Yedek yüklensin mi?',`${n} teklif, ${c} müşteri, ${p} ürün değişikliği${j.settings?' ve ayarlar':''} yüklenecek. Aynı kayıtların üzerine yazılır; diğer kayıtlarınız korunur.`,'Yükle'))return;
 let k=0;try{if(j.settings)await put('settings','settings',j.settings);for(const col of ['products','customers','quotes'])for(const [id,o] of Object.entries(j[col]||{})){await put(col,id,o);k++;if(k%10===0)toast(k+' kayıt yüklendi…',{ms:1200})}
  SD.d=null;SD.dirty=false;renderView();toast('Yedek yüklendi ('+k+' kayıt)')}catch{toast('Yükleme yarıda kaldı ('+k+' kayıt)')}}


// ---------- Oturum ve kullanıcı yönetimi ----------
let SES=lsGet('kudici_ses');
const usersList=()=>ST.mode==='sb'?(S.profiles||[]).filter(p=>p.active!==false).map(p=>({u:p.username,name:p.name,role:p.role,id:p.id})):Array.isArray(S.users?.list)&&S.users.list.length?S.users.list:[DEF_ADMIN];
const isAdmin=()=>SES?.role==='admin';
function checkSession(){if(!SES||ST.mode==='sb')return;if(ST.mode!=='db'&&ST.mode!=='local')return;if(ST.mode==='db'&&!ST.synced)return;
 const u=usersList().find(x=>x.u===SES.u);if(!u||u.h!==SES.h){SES=null;try{localStorage.removeItem('kudici_ses')}catch{}ED=null;return}SES.role=u.role;SES.name=u.name}
function vLogin(m){m.innerHTML=`<div class="login"><form class="lcard" id="lf"><img src="${logoSrc()}" alt="Kudici Prekast"><div style="text-align:center"><h1 style="font-size:26px">Teklif Programı</h1><p class="mut" style="margin:6px 0 0">Devam etmek için giriş yapın</p></div>
 <label>Kullanıcı adı<input id="lu" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label>Şifre<input id="lp" type="password" autocomplete="current-password"></label>
 <label class="ck" ${ST.mode==='sb'?'hidden':''}><input type="checkbox" id="lr" checked>Bu cihazda oturumum açık kalsın</label><div id="le" class="sm" style="color:var(--red);min-height:18px"></div><button class="btn p" id="lb" style="width:100%;min-height:48px">Giriş yap</button></form></div>`;
 $('#lf').onsubmit=async e=>{e.preventDefault();const u=$('#lu').value.trim().toLocaleLowerCase('tr'),p=$('#lp').value,b=$('#lb'),er=$('#le');er.textContent='';
  if(!u||!p){er.textContent='Kullanıcı adı ve şifre girin.';return}b.disabled=true;b.textContent='Kontrol ediliyor…';
  if(ST.mode==='sb'){const {error}=await SB.auth.signInWithPassword({email:u+SBMAIL,password:p});
   if(error){b.disabled=false;b.textContent='Giriş yap';er.textContent=/fetch|network/i.test(error.message||'')?'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.':'Kullanıcı adı veya şifre hatalı.';return}
   let ok=false;try{ok=await sbAfterLogin()}catch{}if(!ok){b.disabled=false;b.textContent='Giriş yap';er.textContent='Bu hesap etkin değil. Yöneticinize başvurun.';return}
   location.hash='panel';route();return}
  for(let i=0;i<60&&(ST.mode==='connecting'||ST.mode==='init'||(ST.mode==='db'&&!ST.synced));i++)await sleep(250);
  await sleep(30);const usr=usersList().find(x=>x.u===u);
  if(!usr||hashPw(u,p,usr.salt)!==usr.h){b.disabled=false;b.textContent='Giriş yap';er.textContent='Kullanıcı adı veya şifre hatalı.';return}
  SES={u:usr.u,h:usr.h,role:usr.role,name:usr.name};if($('#lr').checked)lsSet('kudici_ses',SES);else{try{localStorage.removeItem('kudici_ses')}catch{}}
  if(location.hash!=='#panel'&&location.hash)route();else{location.hash='panel';route()}}}
ACT.logout=async()=>{if(ED&&ED.dirty)await saveQ();if(ST.mode==='sb'){clearInterval(POLL);try{await SB.auth.signOut()}catch{}S={settings:null,users:null,products:{},customers:{},quotes:{}};setSync('','Giriş bekleniyor')}SES=null;ED=null;try{localStorage.removeItem('kudici_ses')}catch{}route()};
function accountCard(){const def=SES&&SES.u==='admin'&&SES.h===DEF_ADMIN.h;
 return `<div class="card"><div class="hd"><h2>Hesabım</h2><span class="sp"></span><button class="btn s" data-act="chPw">Şifremi değiştir</button><button class="btn s" data-act="logout">Çıkış yap</button></div>
 <p style="margin:0">${esc(SES?.name||'')} (<b>${esc(SES?.u||'')}</b>) · ${isAdmin()?'Yönetici: tüm yetkiler':'Kullanıcı: teklif hazırlar, fiyat ve ayar değiştiremez'}</p>
 ${def?`<div class="banner" style="margin:12px 0 0">Varsayılan yönetici şifresini kullanıyorsunuz. Güvenlik için “Şifremi değiştir” ile yeni bir şifre belirleyin.</div>`:''}</div>`}
function usersCard(){const l=usersList();return `<div class="card"><div class="hd"><h2>Kullanıcılar (${l.length})</h2><span class="sp"></span><button class="btn s p" data-act="uAdd">${icon('plus')}Kullanıcı ekle</button></div>
 <div class="list">${l.map(x=>`<div class="li" style="cursor:default"><div><div class="t">${esc(x.name||x.u)}</div><div class="s">${esc(x.u)} · ${x.role==='admin'?'Yönetici':'Kullanıcı'}${x.u===SES?.u?' · siz':''}</div></div>
 <div class="row" style="gap:6px"><button class="btn s" data-act="uPw" data-arg="${esc(x.u)}">Şifre</button><button class="btn s" data-act="uRole" data-arg="${esc(x.u)}">${x.role==='admin'?'Kullanıcı yap':'Yönetici yap'}</button><button class="btn s d" data-act="uDel" data-arg="${esc(x.u)}" ${x.u===SES?.u?'disabled':''}>${icon('trash')}</button></div></div>`).join('')}</div>
 <p class="sm mut" style="margin:10px 0 0"><b>Yönetici:</b> tüm ayarlar, fiyatlar ve kullanıcılar. <b>Kullanıcı:</b> teklif ve müşteri oluşturur, kayıtlı fiyatları kullanır ama değiştiremez.</p></div>`}
async function saveUsers(list){const clean=list.map(({def,...x})=>x);await put('users','users',{list:clean});const me=clean.find(x=>x.u===SES?.u);if(me){SES={u:me.u,h:me.h,role:me.role,name:me.name};if(lsGet('kudici_ses'))lsSet('kudici_ses',SES)}}
ACT.uAdd=()=>{if(!isAdmin())return;const m=openModal({title:'Yeni kullanıcı',body:`<div class="g2"><label>Ad soyad<input id="nN"></label><label>Kullanıcı adı<input id="nU" autocapitalize="none" autocorrect="off"></label><label>Şifre (en az 6 karakter)<input id="nP" type="text" autocomplete="off"></label><label>Yetki<select id="nR"><option value="user">Kullanıcı (teklif hazırlar)</option><option value="admin">Yönetici (tüm yetkiler)</option></select></label></div><div id="nE" class="sm" style="color:var(--red)"></div>`,
 foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="nOK">Oluştur</button>`});
 $('#nOK',m).onclick=async()=>{const u=$('#nU',m).value.trim().toLocaleLowerCase('tr'),p=$('#nP',m).value,n=$('#nN',m).value.trim(),r=$('#nR',m).value,er=$('#nE',m);
  if(!/^[a-z0-9._\-]{3,30}$/.test(u)){er.textContent='Kullanıcı adı 3-30 karakter olmalı; Türkçe karakter olmadan harf, rakam, nokta, tire (örn. ali.yilmaz).';return}if(p.length<6){er.textContent='Şifre en az 6 karakter olmalı.';return}
  if(usersList().some(x=>x.u===u)){er.textContent='Bu kullanıcı adı zaten var.';return}
  if(ST.mode==='sb'){$('#nOK',m).disabled=true;const {error}=await SB.rpc('admin_create_user',{p_username:u,p_password:p,p_name:n||u,p_role:r});$('#nOK',m).disabled=false;
   if(error){er.textContent=error.message;return}await sbLoad();closeModal();renderView();toast('Kullanıcı oluşturuldu: '+u);return}
  const salt=uid();
  try{await saveUsers([...clone(usersList()),{u,name:n||u,role:r,salt,h:hashPw(u,p,salt)}]);closeModal();renderView();toast('Kullanıcı oluşturuldu: '+u)}catch{}}};
function pwModal(u,own){const m=openModal({title:own?'Şifremi değiştir':'Şifre belirle: '+u,body:`${own?`<label>Mevcut şifre<input id="oP" type="password" autocomplete="current-password"></label>`:''}<label>Yeni şifre (en az 6 karakter)<input id="pA" type="password" autocomplete="new-password"></label><label>Yeni şifre (tekrar)<input id="pB" type="password" autocomplete="new-password"></label><div id="pE" class="sm" style="color:var(--red)"></div>`,
 foot:`<button class="btn" data-act="closeM">Vazgeç</button><button class="btn p" id="pOK">Kaydet</button>`});
 $('#pOK',m).onclick=async()=>{const list=clone(usersList());const x=list.find(y=>y.u===u);const er=$('#pE',m);if(!x)return;
  const a=$('#pA',m).value;if(a.length<6){er.textContent='Şifre en az 6 karakter olmalı.';return}if(a!==$('#pB',m).value){er.textContent='Şifreler aynı değil.';return}
  if(ST.mode==='sb'){let res;if(own){const chk=await SB.auth.signInWithPassword({email:u+SBMAIL,password:$('#oP',m).value});if(chk.error){er.textContent='Mevcut şifre hatalı.';return}res=await SB.auth.updateUser({password:a})}
   else res=await SB.rpc('admin_set_password',{p_user:x.id,p_password:a});if(res.error){er.textContent=res.error.message;return}closeModal();toast('Şifre değiştirildi');return}
  if(own&&hashPw(u,$('#oP',m).value,x.salt)!==x.h){er.textContent='Mevcut şifre hatalı.';return}
  x.salt=uid();x.h=hashPw(u,a,x.salt);try{await saveUsers(list);closeModal();renderView();toast('Şifre değiştirildi')}catch{}}}
ACT.chPw=()=>pwModal(SES.u,true);
ACT.uPw=u=>{if(isAdmin())pwModal(u,u===SES.u)};
ACT.uRole=async u=>{if(!isAdmin())return;const list=clone(usersList());const x=list.find(y=>y.u===u);if(!x)return;
 if(x.role==='admin'&&list.filter(y=>y.role==='admin').length<2){toast('En az bir yönetici kalmalı');return}x.role=x.role==='admin'?'user':'admin';
 if(ST.mode==='sb'){const {error}=await SB.from('profiles').update({role:x.role}).eq('id',x.id);if(error){toast(error.message);return}await sbLoad();renderView();return}
 try{await saveUsers(list);renderView()}catch{}};
ACT.uDel=async u=>{if(!isAdmin()||u===SES.u)return;const list=clone(usersList());const x=list.find(y=>y.u===u);if(!x)return;
 if(x.role==='admin'&&list.filter(y=>y.role==='admin').length<2){toast('En az bir yönetici kalmalı');return}
 if(!await ask('Kullanıcı silinsin mi?',(x.name||u)+' artık giriş yapamayacak.','Sil',true))return;
 if(ST.mode==='sb'){const {error}=await SB.rpc('admin_delete_user',{p_user:x.id});if(error){toast(error.message);return}await sbLoad();renderView();toast('Kullanıcı silindi');return}
 try{await saveUsers(list.filter(y=>y.u!==u));renderView();toast('Kullanıcı silindi')}catch{}};

// ---------- Başlat ----------
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
$('#sideLogo').src=IMG.logo;$('#topLogo').src=IMG.logo;
route();initStore();
