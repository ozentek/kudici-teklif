// src/ klasöründeki parçaları birleştirip app/index.html dosyasını üretir.
// "node build.js kurulum-tasi" : dist/Kurulum.exe dosyasını proje klasörüne taşır ve dist/ klasörünü siler.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const R=(...p)=>path.join(__dirname,...p);

if(process.argv[2]==='kurulum-tasi'){
  fs.copyFileSync(R('dist','Kurulum.exe'),R('Kurulum.exe'));
  fs.rmSync(R('dist'),{recursive:true,force:true});
  console.log('Kurulum.exe hazır: '+R('Kurulum.exe'));
  process.exit(0);
}

// Electron programı eksikse (zip açma yarıda kalmışsa) onar.
function electronHazirla(){
  const ed=R('node_modules','electron');
  if(!fs.existsSync(ed)||fs.existsSync(path.join(ed,'dist','electron.exe')))return;
  const ver=require(path.join(ed,'package.json')).version,name=`electron-v${ver}-win32-x64.zip`;
  const cache=process.env.electron_config_cache||path.join(process.env.LOCALAPPDATA||os.homedir(),'electron','Cache');
  const bul=()=>{if(!fs.existsSync(cache))return null;for(const d of fs.readdirSync(cache)){const f=path.join(cache,d,name);if(fs.existsSync(f))return f}return null};
  let zip=bul();
  if(!zip){console.log('Electron indiriliyor...');cp.spawnSync(process.execPath,['install.js'],{cwd:ed,stdio:'inherit'});zip=bul()}
  if(!zip)throw new Error('Electron indirilemedi. İnternet bağlantısını kontrol edip "npm install" çalıştırın.');
  console.log('Electron açılıyor...');
  const dist=path.join(ed,'dist');fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
  const r=cp.spawnSync('tar',['-xf',zip,'-C',dist],{stdio:'inherit'});
  if(r.status!==0||!fs.existsSync(path.join(dist,'electron.exe')))throw new Error('Electron zip dosyası açılamadı: '+zip);
  if(fs.existsSync(path.join(dist,'electron.d.ts')))fs.renameSync(path.join(dist,'electron.d.ts'),path.join(ed,'electron.d.ts'));
  fs.writeFileSync(path.join(ed,'path.txt'),'electron.exe');
}
electronHazirla();

const S=f=>fs.readFileSync(R('src',f),'utf8');
const imgs=JSON.parse(S('imgs.json'));
const js=['data.js','auth.js','app1.js','app2.js','app3.js'].map(S).join('\n');
// src/ayarlar.json varsa: firma/banka ayarları olarak her cihaza bir kez yüklenir (AYAR_V değişince yeniden).
const ayarTxt=fs.existsSync(R('src','ayarlar.json'))?JSON.stringify(JSON.parse(S('ayarlar.json'))):'null';
const ayarV=require('crypto').createHash('sha1').update(ayarTxt).digest('hex').slice(0,12);
const ayar='const AYAR='+ayarTxt.replace(/</g,'\\u003c')+',AYAR_V='+JSON.stringify(ayarV)+';\n';
// src/sunucu.json doluysa: ortak veritabanı (Supabase). Tüm cihazlar aynı verileri görür.
const sb=fs.existsSync(R('src','sunucu.json'))?JSON.parse(S('sunucu.json')):{};
const sbLib=R('node_modules','@supabase','supabase-js','dist','umd','supabase.js');
if(fs.existsSync(sbLib))fs.copyFileSync(sbLib,R('app','supabase.js'));
const sbTag=sb.url&&sb.key?'<script src="supabase.js"></script>\n<script>window.KUDICI_SB='+JSON.stringify({url:sb.url,key:sb.key})+';</script>\n':'';
const out=S('head.html')+sbTag+'<script>'+S('qr.min.js')+'</script>\n<script>\nconst IMG='+JSON.stringify(imgs).replace(/</g,'\\u003c')+';\n'+ayar+js+'\n</script>\n</body>\n</html>\n';
fs.writeFileSync(R('app','index.html'),out);console.log('app/index.html hazır ('+Math.round(out.length/1024)+' KB)');
