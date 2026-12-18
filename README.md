# Kudici Prekast Teklif Programı (masaüstü)

Claude'dan ve herhangi bir web sitesinden bağımsız çalışan Windows masaüstü programı (Electron).

## Kısaca
| Ne yapmak istiyorsunuz | Çift tıklayın | ya da terminalde |
|---|---|---|
| Programı buradan çalıştırmak | `Programi-Calistir.cmd` | `npm.cmd start` (veya VS Code'da **F5**) |
| `Kurulum.exe` üretmek | `Kurulum-Olustur.cmd` | `npm.cmd run dist` |

İlk çalıştırmada gerekli paketler otomatik kurulur (Node.js LTS yüklü olmalı: https://nodejs.org).

Giriş: `admin` / `Ad5494` (Ayarlar > Hesabım > Şifremi değiştir ile değiştirin).

## Kurulum dosyası (Kurulum.exe)
`Kurulum-Olustur.cmd` çalışınca bu klasörde `Kurulum.exe` oluşur. Bu dosyayı başka bilgisayarlara kurabilirsiniz
(yönetici izni gerekmez, o bilgisayarda Node.js gerekmez);
masaüstüne ve Başlat menüsüne **Kudici Teklif** simgesi ekler.

## Klasör yapısı
| Yol | Ne işe yarar |
|---|---|
| `src/head.html` | Tasarım (CSS) ve sayfa iskeleti |
| `src/data.js` | Varsayılan ürün kataloğu, renkler, sözleşme maddeleri, firma bilgileri |
| `src/auth.js` | Giriş ve şifre (SHA-256) |
| `src/app1.js` | Veri saklama, hesaplar, PDF teklif şablonu |
| `src/app2.js` | Panel, teklif listesi, teklif düzenleme, PDF/paylaşım |
| `src/app3.js` | Ürünler, müşteriler, ayarlar, kullanıcılar |
| `src/imgs.json` | Ürün görselleri ve logo |
| `src/ayarlar.json` | Firma ve banka ayarları (ilk kurulumda ortak tabloya yüklenir) |
| `src/sunucu.json` | Ortak Google tablosunun web uygulaması adresi |
| `google/Kod.gs` | Google Apps Script sunucusu (e-tabloya yapıştırılır) |
| `google/KURULUM.md` | Google tablosu kurulum adımları |
| `app/main.js` | Masaüstü penceresi (Electron) |
| `build.js` | `src/` parçalarını birleştirip `app/index.html` üretir; Electron eksikse onarır |

Bir değişiklik yaptıktan sonra `npm start` ile tekrar çalıştırmanız yeterli.

## Veriler
`src/sunucu.json` içinde `url` doluysa tüm veriler yöneticinin Google hesabındaki
**Kudici Teklif Veritabanı** e-tablosunda tutulur: telefon, bilgisayar ve tüm kullanıcılar aynı
teklifleri görür (kurulum: `google/KURULUM.md`). Boşsa veriler her cihazda ayrı saklanır.

Telefon/web adresi: https://ozentek.github.io/kudici-teklif/ (`Siteyi-Guncelle.cmd` ile güncellenir).