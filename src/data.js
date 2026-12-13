// ---------- Varsayılan veriler ----------
const FIELDS={
 U:{tr:'Uzunluk',en:'Length'},G:{tr:'Genişlik / En',en:'Width'},D:{tr:'Derinlik',en:'Depth'},Y:{tr:'Yükseklik',en:'Height'},
 C:{tr:'Çap',en:'Diameter'},UC:{tr:'Üst çap',en:'Top dia.'},AC:{tr:'Alt çap',en:'Bottom dia.'},K:{tr:'Et kalınlığı',en:'Wall thickness'},
 W:{tr:'Ağırlık (kg)',en:'Weight (kg)'},V:{tr:'Hacim (lt)',en:'Volume (L)'}
};
const CURS={TRY:{tr:'Türk Lirası',en:'Turkish Lira',sub:{tr:'kuruş',en:'kurus'},sym:'₺'},USD:{tr:'ABD Doları',en:'US Dollars',sub:{tr:'sent',en:'cents'},sym:'$'},EUR:{tr:'Euro',en:'Euros',sub:{tr:'sent',en:'cents'},sym:'€'},GBP:{tr:'İngiliz Sterlini',en:'British Pounds',sub:{tr:'peni',en:'pence'},sym:'£'}};
const INCOTERMS=['','EXW','FCA','FAS','FOB','CFR','CIF','CPT','CIP','DAP','DPU','DDP'];
const STATUSES=[{id:'draft',tr:'Taslak'},{id:'sent',tr:'Gönderildi'},{id:'rev',tr:'Revize istendi'},{id:'won',tr:'Onaylandı'},{id:'lost',tr:'Kaybedildi'}];
const SOCIAL_TYPES={web:'Web sitesi',instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn',youtube:'YouTube',tiktok:'TikTok',x:'X (Twitter)',whatsapp:'WhatsApp',email:'E-posta',phone:'Telefon',maps:'Konum (Harita)',catalog:'Katalog',other:'Diğer'};

const DEF_COLORS=[
 {id:'R01',tr:'Doğal Beton',en:'Natural Concrete',hex:'#a09b95'},
 {id:'R02',tr:'Açık Gri',en:'Light Grey',hex:'#c3c3c3'},
 {id:'R03',tr:'Antrasit',en:'Anthracite',hex:'#5d5d5f'},
 {id:'R04',tr:'Krem',en:'Cream',hex:'#f4e9d9'},
 {id:'R05',tr:'Orta Gri',en:'Medium Grey',hex:'#8d8a86'},
 {id:'R06',tr:'Koyu Gri',en:'Dark Grey',hex:'#575758'},
 {id:'R07',tr:'Kırık Beyaz',en:'Off White',hex:'#eeeae0'},
 {id:'R08',tr:'Kum Beji',en:'Sand Beige',hex:'#ceb79b'},
 {id:'S01',tr:'Siyah',en:'Black',hex:'#222222'},
 {id:'S02',tr:'Beyaz',en:'White',hex:'#f6f5f1'},
 {id:'T01',tr:'Terrazzo Gri',en:'Terrazzo Grey',hex:'#838383'},
 {id:'T02',tr:'Terrazzo Krem',en:'Terrazzo Cream',hex:'#e1d8c8'},
 {id:'T03',tr:'Terrazzo Turuncu',en:'Terrazzo Orange',hex:'#ba6d5b'},
 {id:'T04',tr:'Terrazzo Yeşil',en:'Terrazzo Green',hex:'#5b6e47'},
 {id:'T05',tr:'Terrazzo Beyaz',en:'Terrazzo White',hex:'#dddcd8'},
 {id:'T06',tr:'Terrazzo Antrasit',en:'Terrazzo Anthracite',hex:'#434240'},
 {id:'T07',tr:'Terrazzo Kiremit',en:'Terrazzo Terracotta',hex:'#905949'},
 {id:'OZ',tr:'Özel Renk (RAL)',en:'Custom Colour (RAL)',hex:'#ffffff'}
];
const KP_COLORS=['R01','R02','R03','R04','R05','R06','R07','R08','OZ'];
const FP_COLORS=['T01','T02','T03','T04','T05','T06','T07','OZ'];

const DEF_CATS=[
 {id:'saksi',tr:'Saksılar',en:'Planters'},
 {id:'atesc',tr:'Bioethanol Ateş Çukurları',en:'Bioethanol Fire Pits'},
 {id:'masaustu',tr:'Masaüstü Koleksiyonu',en:'Tabletop Collection'},
 {id:'mobilya',tr:'Beton Mobilya',en:'Concrete Furniture'},
 {id:'aksesuar',tr:'Aksesuar',en:'Accessories'},
 {id:'ozel',tr:'Özel Üretim',en:'Custom Production'}
];

const C=(id,on,tr,en)=>({id,on,tr,en});
const DEF_CLAUSES=[
 C('c01',1,'Bu teklif, düzenlenme tarihinden itibaren üzerinde belirtilen geçerlilik tarihine kadar geçerlidir. Süre sonunda fiyatlar yeniden değerlendirilir.','This quotation is valid until the validity date stated above. Prices will be reviewed after this date.'),
 C('c02',1,'Fiyatlara KDV dahil değildir; KDV ayrıca gösterilmiştir. Yurt dışı satışlarda KDV uygulanmaz.','Prices exclude VAT; VAT is shown separately. VAT does not apply to export sales.'),
 C('c03',1,'Sipariş; işbu teklifin müşteri tarafından imzalanıp kaşelenerek onaylanması ve avans ödemesinin hesabımıza geçmesiyle kesinleşir.','The order is confirmed once this quotation is signed and stamped by the customer and the advance payment is received.'),
 C('c04',1,'Ödeme koşulu: Sipariş onayında %50 avans, kalan %50 ürünler sevkiyata hazır olduğunda ve sevkiyattan önce ödenir.','Payment terms: 50% advance with order confirmation, the remaining 50% when the goods are ready and before dispatch.'),
 C('c05',1,'Döviz cinsinden verilen tekliflerde ödeme, ödeme günündeki T.C. Merkez Bankası döviz satış kuru üzerinden Türk Lirası olarak da yapılabilir.','Quotations in foreign currency may also be paid in Turkish Lira at the Central Bank of Turkey selling rate on the payment date.'),
 C('c06',1,'Üretim ve teslim süresi, sipariş onayı ve avansın alınmasından itibaren başlar. Belirtilen süreler iş günüdür.','Production and delivery lead times start from order confirmation and receipt of the advance payment, and are stated in working days.'),
 C('c07',1,'Ürünlerimiz %100 el işçiliği ile üretilir. Doğal beton yapısı gereği renk tonu, yüzey dokusu ve kılcal gözeneklerde küçük farklılıklar olabilir; bu durum ürünün karakteridir ve ayıp sayılmaz.','Our products are 100% handmade. Due to the nature of concrete, slight variations in shade, surface texture and pores may occur; these are part of the product character and are not defects.'),
 C('c08',1,'Ölçülerde ±%2 üretim toleransı geçerlidir.','A production tolerance of ±2% applies to all dimensions.'),
 C('c09',1,'Katalog ve ekran görüntüleri ile renk numuneleri, ışık ve ekran farkları nedeniyle gerçek üründen farklı görünebilir. Kesin renk onayı için numune talep edilebilir.','Catalogue and on-screen images may differ from the actual product due to lighting and display differences. A physical sample may be requested for final colour approval.'),
 C('c10',1,'Özel ölçü, özel renk ve özel tasarım siparişleri üretime alındıktan sonra iptal edilemez ve iade alınmaz.','Custom size, colour and design orders cannot be cancelled or returned once production has started.'),
 C('c11',1,'Aksi belirtilmedikçe teslim şekli fabrika/depo teslimidir (EXW İstanbul). Nakliye, sigorta ve indirme masrafları alıcıya aittir.','Unless stated otherwise, delivery is ex-works (EXW Istanbul). Freight, insurance and unloading costs are borne by the buyer.'),
 C('c12',1,'Ürünler teslim anında alıcı tarafından kontrol edilmelidir. Hasar varsa taşıyıcı ile tutanak tutulmalıdır; teslimden sonra yapılan kırık, çatlak ve çizik bildirimleri kabul edilmez.','Goods must be inspected upon delivery. Any damage must be recorded with the carrier; claims for breakage, cracks or scratches after acceptance will not be accepted.'),
 C('c13',0,'Teslimat adresinde indirme için gerekli vinç, forklift ve personel alıcı tarafından sağlanır. Teslimat noktası araç girişine uygun olmalıdır.','Crane, forklift and labour needed for unloading at the delivery address are provided by the buyer. The site must be accessible for the delivery vehicle.'),
 C('c14',1,'Montaj, yerleştirme, bitkilendirme, toprak ve drenaj malzemeleri teklifte ayrıca belirtilmedikçe fiyata dahil değildir.','Installation, placement, planting, soil and drainage materials are not included unless stated in this quotation.'),
 C('c15',1,'Ürünler üretim hatalarına karşı 2 (iki) yıl garantilidir. Hatalı kullanım, darbe, aşırı yük, kimyasal temizleyiciler ve bakım eksikliğinden doğan hasarlar garanti kapsamı dışındadır.','Products carry a 2 (two) year warranty against manufacturing defects. Damage caused by misuse, impact, overloading, chemical cleaners or lack of maintenance is not covered.'),
 C('c16',0,'Dış mekân ürünlerinin uzun ömürlü olması için yılda bir kez su itici (empreyne) uygulaması yapılması önerilir.','For a long service life, an annual water-repellent (impregnation) treatment is recommended for outdoor products.'),
 C('c17',0,'Bioethanol ateş çukurları yalnızca bioethanol yakıtla ve kullanım kılavuzuna uygun olarak kullanılmalıdır. Yakıt fiyata dahil değildir.','Bioethanol fire pits must be used only with bioethanol fuel and in line with the user manual. Fuel is not included.'),
 C('c18',0,'Sevkiyata hazır olduğu bildirilen ürünler 15 gün içinde teslim alınmalıdır. Bu sürenin aşılması halinde depolama ücreti ve sorumluluğu alıcıya aittir.','Goods notified as ready must be collected within 15 days. After this period, storage costs and risk pass to the buyer.'),
 C('c19',0,'Ödemelerde yaşanan gecikmeler, üretim ve teslim sürelerini aynı oranda öteler.','Delays in payment extend production and delivery times accordingly.'),
 C('c20',1,'Doğal afet, salgın, grev, savaş, enerji kesintisi ve resmi makam kararları gibi mücbir sebeplerde taraflar sorumlu tutulamaz; süreler bu durum kadar uzar.','Neither party is liable for force majeure events such as natural disasters, epidemics, strikes, war, power outages or government decisions; time limits are extended accordingly.'),
 C('c21',0,'Bedelin tamamı ödenene kadar ürünlerin mülkiyeti Kudici Prekast\'ta kalır.','Ownership of the goods remains with Kudici Prekast until full payment is received.'),
 C('c22',0,'Müşteriye özel tasarım, kalıp ve çizimlerin hakları Kudici Prekast\'a aittir. Özel kalıp bedeli ayrıca fiyatlandırılır.','Rights to custom designs, moulds and drawings belong to Kudici Prekast. Custom mould costs are quoted separately.'),
 C('c23',0,'Standart ambalaj fiyata dahildir. İhracat sevkiyatlarında ahşap kasa ve palet ayrıca fiyatlandırılır.','Standard packaging is included. Wooden crates and pallets for export shipments are charged separately.'),
 C('c24',0,'Yurt dışı sevkiyatlarda gümrük vergileri, ithalat masrafları ve varış ülkesi harçları alıcıya aittir. Teslim şekli Incoterms 2020 kurallarına göre belirtilmiştir.','For export shipments, customs duties, import charges and destination fees are borne by the buyer. Delivery terms follow Incoterms 2020.'),
 C('c25',0,'Numune talepleri ücretlidir; sipariş verilmesi halinde numune bedeli sipariş tutarından düşülür.','Samples are chargeable; the sample cost is deducted from the order if an order is placed.'),
 C('c26',0,'Teslim edilen ürünlerin proje alanındaki fotoğrafları, Kudici Prekast tarafından referans olarak kullanılabilir.','Kudici Prekast may use photographs of the delivered products on site as references.'),
 C('c27',1,'İşbu tekliften doğabilecek uyuşmazlıklarda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.','Istanbul Courts and Enforcement Offices have jurisdiction over any disputes arising from this quotation.')
];

const DEF_SETTINGS={
 company:{name:'KUDİCİ PREKAST',legal:'',address:'İstanbul, Türkiye',phone:'0 (543) 683 83 61',email:'',web:'https://www.kudiciprekast.com/',taxOffice:'',taxNo:'',
  slogan:{tr:'Kalite ve uzun ömürlü betonun tek adresi',en:'Your single address for quality, long-lasting concrete'}},
 logo:'', stamp:'', docColor:'#24382c',
 prefix:'KP', validityDays:15, vat:20, lang:'tr', cur:'TRY', preparedBy:'',
 rates:{USD:51.10,EUR:55.76,GBP:64.00}, ratesDate:'2026-12-10',
 delivery:{tr:'Sipariş onayından itibaren 15–20 iş günü',en:'15–20 working days from order confirmation'},
 payment:{tr:'%50 avans, %50 sevkiyat öncesi',en:'50% advance, 50% before dispatch'},
 incoterm:'EXW',
 footer:{tr:'Teklifimizi değerlendirdiğiniz için teşekkür ederiz.',en:'Thank you for considering our offer.'},
 banks:[{bank:'',holder:'KUDİCİ PREKAST',iban:'',cur:'TRY'}],
 socials:[
  {type:'web',val:'https://www.kudiciprekast.com/',on:true},
  {type:'whatsapp',val:'905436838361',on:true},
  {type:'instagram',val:'',on:true},
  {type:'email',val:'',on:false},
  {type:'maps',val:'',on:false}
 ],
 colors:DEF_COLORS, cats:DEF_CATS, clauses:DEF_CLAUSES,
 show:{img:true,qr:true,bank:true,sig:true,words:true,disc:true,clauses:true,alt:false}
};

// Ürün kataloğu (KUDİCİ PREKAST kataloğu, ürünler1/ürünler2 ateş çukuru listeleri, ürünler3 sehpa tablosu)
const V=(code,d,price=0)=>({code,d,price,cost:0});
const P=(o)=>Object.assign({cur:'TRY',unit:'adet',colors:KP_COLORS,options:[],desc:{tr:'',en:''},active:true},o);
const PLANTER_DESC={tr:'Kudici Prekast hafif beton üretimi. Özel ölçü ve renk talepleri üzerine üretim yapılır.',en:'Kudici Prekast lightweight concrete. Custom sizes and colours available on request.'};
const FP_DESC={tr:'Beton terrazzo gövde, paslanmaz bioethanol yakıcı. Bacasız, dumansız, iç ve dış mekân.',en:'Terrazzo concrete body with stainless bioethanol burner. Flueless, smokeless, indoor & outdoor.'};
const fpR=(id,code,nm,img,vars)=>P({id,code,name:{tr:nm+' Ateş Çukuru',en:nm+' Fire Pit'},cat:'atesc',img,fields:['C','Y'],colors:FP_COLORS,desc:FP_DESC,variants:vars});
const fpQ=(id,code,nm,img,vars)=>P({id,code,name:{tr:nm+' Ateş Çukuru',en:nm+' Fire Pit'},cat:'atesc',img,fields:['U','G','Y'],colors:FP_COLORS,desc:FP_DESC,variants:vars});
const vi=(v,img)=>(v.img=img,v);

const DEF_PRODUCTS=[
 P({id:'kpdd-dik',code:'KP.DD',name:{tr:'KP.DD Dikdörtgen Saksı',en:'KP.DD Rectangular Planter'},cat:'saksi',img:'kpdd_r',fields:['U','G','Y'],
  desc:{tr:'Minimal tasarım ve doğal beton dokusu. Hafif beton yapısı sayesinde dayanıklı ve kolay taşınabilir.',en:'Minimal design with natural concrete texture. Durable and easy to move thanks to lightweight concrete.'},
  variants:[V('D404040',{U:40,G:40,Y:40}),V('D804040',{U:80,G:40,Y:40}),V('D1004040',{U:100,G:40,Y:40})]}),
 P({id:'kpdd-kure',code:'KP.DD',name:{tr:'KP.DD Küre Saksı',en:'KP.DD Sphere Planter'},cat:'saksi',img:'kpdd_k',fields:['C','Y'],
  desc:{tr:'Dayanıklı yapısı ve sade beton dokusuyla bahçe, teras ve balkonlarda zamansız şıklık.',en:'Timeless elegance for gardens, terraces and balconies with a durable, plain concrete finish.'},
  variants:[V('D7561',{C:75,Y:61}),V('D5040',{C:50,Y:40})]}),
 P({id:'kpss',code:'KP.SS',name:{tr:'KP.SS Konik Saksı',en:'KP.SS Tapered Planter'},cat:'saksi',img:'kpss',fields:['UC','AC','Y'],
  desc:{tr:'Modern mimariyle uyumlu konik form ve doğal yüzey dokusu.',en:'Tapered form and natural surface texture that suits modern architecture.'},variants:[V('KP.SS',{})]}),
 P({id:'kpsl',code:'KP.SL',name:{tr:'KP.SL Lale Saksı',en:'KP.SL Tulip Planter'},cat:'saksi',img:'kpsl',fields:['C','Y'],
  desc:{tr:'Bahçe, teras ve balkon için hafif beton lale saksı; zamansız form.',en:'Lightweight concrete tulip planter for gardens, terraces and balconies.'},variants:[V('KP.SL',{})]}),
 P({id:'bb50',code:'BB50-1',name:{tr:'BB50-1 Kase Saksı',en:'BB50-1 Bowl Planter'},cat:'saksi',img:'bb50',fields:['C','Y'],desc:PLANTER_DESC,variants:[V('BB50-1',{C:50,Y:40})]}),
 P({id:'ss60',code:'SS60-1',name:{tr:'SS60-1 Silindir Saksı',en:'SS60-1 Tall Cylinder Planter'},cat:'saksi',img:'ss60',fields:['C','Y'],desc:PLANTER_DESC,variants:[V('SS60-1',{C:42,Y:60})]}),
 P({id:'sb60',code:'SB60-1',name:{tr:'SB60-1 Silindir Saksı',en:'SB60-1 Tall Cylinder Planter'},cat:'saksi',img:'sb60',fields:['C','Y'],desc:PLANTER_DESC,variants:[V('SB60-1',{C:42,Y:60})]}),
 P({id:'db40',code:'DB40-1',name:{tr:'DB40-1 Modern Dikdörtgen Saksı',en:'DB40-1 Modern Rectangular Planter'},cat:'saksi',img:'db40',fields:['U','G','Y'],
  desc:{tr:'Modern tasarım, %100 el işçiliği, uzun ömürlü.',en:'Modern design, 100% handmade, long-lasting.'},variants:[V('DB40-1',{})]}),
 P({id:'tkb50',code:'TKB50-1',name:{tr:'TKB50-1 Konik Saksı',en:'TKB50-1 Tapered Planter'},cat:'saksi',img:'tkb50',fields:['C','Y'],colors:['R03','S01','S02','OZ'],
  desc:{tr:'Restoranlar, kafeler ve geniş teraslar için ideal. İstenilen boyutta üretilebilir.',en:'Ideal for restaurants, cafés and large terraces. Can be made to any size.'},variants:[V('TKB50-1',{C:50,Y:50})]}),
 P({id:'kt61',code:'KT61-1',name:{tr:'KT61-1 Büyük Küre Saksı',en:'KT61-1 Large Sphere Planter'},cat:'saksi',img:'kt61',fields:['C','Y'],desc:PLANTER_DESC,variants:[V('KT61-1',{C:75,Y:61})]}),
 P({id:'seri',code:'MS',name:{tr:'Minimal Seri Saksı',en:'Minimal Series Planter'},cat:'saksi',img:'seri',fields:['C','Y'],
  desc:{tr:'Gereksiz detaylardan arındırılmış, %100 el yapımı, hafifletilmiş beton teknolojisi.',en:'Pared-back forms, 100% handmade with lightweight concrete technology.'},variants:[V('MS',{})]}),
 P({id:'dy40',code:'DY40-1',name:{tr:'DY40-1 Saksı',en:'DY40-1 Planter'},cat:'masaustu',img:'dy40',fields:['U','G','Y'],desc:PLANTER_DESC,variants:[V('DY40-1',{U:40,G:40,Y:40})]}),
 P({id:'ob40',code:'OB40-1',name:{tr:'OB40-1 Saksı',en:'OB40-1 Planter'},cat:'masaustu',img:'ob40',fields:['U','G','Y'],desc:PLANTER_DESC,variants:[V('OB40-1',{U:40,G:40,Y:55})]}),
 P({id:'kk40',code:'KK40-1',name:{tr:'KK40-1 Saksı',en:'KK40-1 Planter'},cat:'masaustu',img:'kk40',fields:['U','G','Y'],desc:PLANTER_DESC,variants:[V('KK40-1',{U:40,G:40,Y:55})]}),
 P({id:'mmb01',code:'MMB01',name:{tr:'MMB01 Bahçe Masası',en:'MMB01 Garden Table'},cat:'mobilya',img:'mmb01',fields:['U','G','Y'],
  desc:{tr:'Bioethanol ateş hazneli beton bahçe masası.',en:'Concrete garden table with bioethanol fire insert.'},variants:[V('MMB01',{})]}),
 P({id:'mma01',code:'MMA01',name:{tr:'MMA01 Yuvarlak Masa',en:'MMA01 Round Table'},cat:'mobilya',img:'mma01',fields:['C','Y'],desc:{tr:'Ateş hazneli yuvarlak beton masa.',en:'Round concrete table with fire insert.'},variants:[V('MMA01',{})]}),
 P({id:'msg01',code:'MSG01',name:{tr:'MSG01 Buzluklu Sehpa',en:'MSG01 Ice-Bucket Table'},cat:'mobilya',img:'msg01',fields:['C','Y'],desc:{tr:'Ortası buzluklu beton servis sehpası.',en:'Concrete serving table with built-in ice bucket.'},variants:[V('MSG01',{})]}),
 P({id:'msoa01',code:'MSOA01',name:{tr:'MSOA01 Orta Sehpa',en:'MSOA01 Coffee Table'},cat:'mobilya',img:'msoa01',fields:['C','Y'],desc:{tr:'Salon ve oturma grupları için beton orta sehpa.',en:'Concrete coffee table for living areas.'},variants:[V('MSOA01',{})]}),
 P({id:'mboa01',code:'MBOA01',name:{tr:'MBOA01 Beton Oturma Grubu',en:'MBOA01 Concrete Seating Set'},cat:'mobilya',img:'mboa01',fields:['U','G','Y'],unit:'takım',colors:['R03','R06','S01','OZ'],
  desc:{tr:'Ahşap oturaklı beton dış mekân oturma grubu.',en:'Outdoor concrete seating set with timber seats.'},variants:[V('MBOA01',{})]}),
 P({id:'sehpa1',code:'ORTA SEHPA_1',name:{tr:'Orta Sehpa 1 (Oval Terrazzo)',en:'Coffee Table 1 (Oval Terrazzo)'},cat:'mobilya',img:'sehpa1',fields:['U','G','Y'],colors:FP_COLORS,
  desc:{tr:'Oval tablalı, çift ayaklı terrazzo orta sehpa.',en:'Oval terrazzo coffee table with twin bases.'},variants:[V('ORTA SEHPA_1',{})]}),
 P({id:'sehpa2',code:'ORTA SEHPA_2',name:{tr:'Orta Sehpa 2 (Yuvarlak Terrazzo)',en:'Side Table 2 (Round Terrazzo)'},cat:'mobilya',img:'sehpa2',fields:['C','Y'],colors:FP_COLORS,
  desc:{tr:'Yuvarlak tablalı, heykelsi ayaklı terrazzo sehpa.',en:'Round terrazzo table with sculptural base.'},variants:[V('ORTA SEHPA_2',{})]}),
 P({id:'kup',code:'KÜPÇÖZÜM',name:{tr:'Küpçözüm Masaüstü Bioethanol Küp',en:'Küpçözüm Tabletop Bioethanol Cube'},cat:'aksesuar',img:'kup',fields:['C'],
  desc:{tr:'Küp çap 9 cm, buton çap 6 cm, ateş çukuru 6×6 cm. QR kodlu kişiselleştirilebilir yüzey.',en:'Cube 9 cm, button Ø6 cm, fire well 6×6 cm. Customisable surface with QR code.'},variants:[V('KÜPÇÖZÜM',{C:9})]}),
 // Ateş çukurları (ürünler1 hedef fiyatları)
 fpR('fp-aris','ARİS','ARİS','fp_aris_m',[vi(V('ARİS M',{C:80,Y:40},10000),'fp_aris_m'),vi(V('ARİS L',{C:120,Y:40},17500),'fp_aris_l')]),
 fpR('fp-aster','ASTER','ASTER','fp_aster',[V('ASTER',{C:110,Y:30},18000)]),
 fpR('fp-atlas','ATLAS','ATLAS','fp_atlas',[V('ATLAS',{C:120,Y:30},18000)]),
 fpR('fp-elano','ELANO','ELANO','fp_elano',[V('ELANO',{C:120,Y:40},18000)]),
 fpR('fp-elis','ELİS','ELİS','fp_elis_m',[vi(V('ELİS S',{C:42,Y:40},4000),'fp_elis_s'),vi(V('ELİS M',{C:42,Y:65},5500),'fp_elis_m'),vi(V('ELİS L',{C:42,Y:80},7000),'fp_elis_l')]),
 fpQ('fp-karen','KAREN','KAREN','fp_karen_m',[vi(V('KAREN S',{U:60,G:60,Y:40},8500),'fp_karen_s'),vi(V('KAREN M',{U:80,G:80,Y:40},11500),'fp_karen_m'),vi(V('KAREN L',{U:100,G:100,Y:40},14500),'fp_karen_l'),vi(V('KAREN XL',{U:120,G:120,Y:40},18000),'fp_karen_xl')]),
 fpR('fp-kilyos','KİLYOS','KİLYOS','fp_kilyos_m',[vi(V('KİLYOS M',{C:100,Y:53},11000),'fp_kilyos_m'),vi(V('KİLYOS L',{C:150,Y:42},25000),'fp_kilyos_l')]),
 fpQ('fp-lior','LİOR','LİOR','fp_lior_m',[vi(V('LİOR S',{U:70,G:100,Y:40},13000),'fp_lior_s'),vi(V('LİOR M',{U:70,G:120,Y:40},14000),'fp_lior_m'),vi(V('LİOR L',{U:80,G:140,Y:40},18500),'fp_lior_l'),vi(V('LİOR XL',{U:80,G:160,Y:40},19000),'fp_lior_xl')]),
 fpQ('fp-liza','LİZA','LİZA','fp_liza',[V('LİZA',{U:80,G:120,Y:40},16000)]),
 fpR('fp-lucent','LUCENT','LUCENT','fp_lucent_m',[vi(V('LUCENT S',{C:50,Y:30},3500),'fp_lucent_s'),vi(V('LUCENT M',{C:70,Y:38},7250),'fp_lucent_m')]),
 fpQ('fp-nova','NOVA','NOVA','fp_nova',[V('NOVA',{U:72,G:118,Y:40},24250)]),
 fpR('fp-olin','OLİN','OLİN','fp_olin',[V('OLİN',{C:44,Y:37},4000)]),
 fpR('fp-rayn','RAYN','RAYN','fp_rayn',[V('RAYN',{C:90,Y:40},11000)]),
 fpQ('fp-riva','RİVA','RİVA','fp_riva',[V('RİVA',{U:120,G:120,Y:40},24000)]),
 fpQ('fp-tera','TERA','TERA','fp_tera',[V('TERA',{U:90,G:120,Y:40},21500)]),
 fpQ('fp-vanta','VANTA','VANTA','fp_vanta',[V('VANTA',{U:120,G:120,Y:30},18000)]),
 P({id:'ozel',code:'ÖZEL',name:{tr:'Özel Ölçü / Özel Tasarım Ürün',en:'Custom Size / Custom Design Product'},cat:'ozel',img:'',fields:['U','G','Y','C'],
  desc:{tr:'Müşteri talebine göre özel ölçü, renk ve tasarımda üretim.',en:'Made to the customer\'s size, colour and design.'},variants:[V('ÖZEL',{})]})
];
DEF_PRODUCTS.forEach((p,i)=>p.order=i);
