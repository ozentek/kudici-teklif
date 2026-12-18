# Ortak Google tablosu kurulumu (bir kez, yaklaşık 10 dakika)

Tüm teklifler, müşteriler, ürünler, ayarlar ve kullanıcılar yöneticinin Google hesabındaki
(**kudiciprekast@gmail.com**) bir e-tabloda tutulur. Ücretsizdir.

## 1. E-tabloyu oluşturun
1. Bilgisayarda Chrome'da **kudiciprekast@gmail.com** ile Google'a girin.
2. https://sheets.new adresini açın. Sol üstteki "Adsız e-tablo" yazısına tıklayıp adını
   **Kudici Teklif Veritabanı** yapın.

## 2. Sunucu kodunu yapıştırın
1. Menüden **Uzantılar > Apps Script** açın (yeni sekme açılır).
2. Sol üstteki "Adsız proje" yazısına tıklayıp adını **Kudici Teklif Sunucu** yapın.
3. Ortadaki `Kod.gs` içindeki her şeyi silin.
4. VS Code'da bu klasördeki `google/Kod.gs` dosyasını açın, **Ctrl+A**, **Ctrl+C**;
   Apps Script'e dönüp **Ctrl+V**. Üstteki **💾 Kaydet** simgesine basın.

## 3. Kurulumu bir kez çalıştırın (izin verme)
1. Üstteki işlev listesinden **kurulum** seçili olsun, **▶ Çalıştır** deyin.
2. "Yetkilendirme gerekli" penceresi çıkar: **İzinleri incele** > hesabınızı seçin.
3. "Google bu uygulamayı doğrulamadı" uyarısı çıkarsa: **Gelişmiş** >
   **Kudici Teklif Sunucu (güvenli değil) sayfasına git** > **İzin ver**.
   (Kodu siz eklediğiniz için Google böyle uyarır; kod yalnızca bu e-tabloyu okur/yazar ve
   yeni kullanıcılara giriş bilgisi e-postası gönderir.)
4. Altta "Kurulum tamam" yazısını görmelisiniz. E-tabloda **Teklifler, Müşteriler, Ürünler,
   Ayarlar, Kullanıcılar** sayfaları oluşur.

## 4. Web uygulaması olarak yayınlayın
1. Sağ üstte **Dağıt > Yeni dağıtım**.
2. Sol üstteki ⚙ simgesinden **Web uygulaması** seçin.
3. Ayarlar:
   - Açıklama: `Kudici Teklif`
   - Şu kullanıcı olarak yürüt: **Ben (kudiciprekast@gmail.com)**
   - Erişimi olan kullanıcılar: **Herkes**
4. **Dağıt** deyin. Çıkan **Web uygulaması URL'sini** (`https://script.google.com/macros/s/.../exec`)
   kopyalayın ve programa eklenmesi için iletin (`src/sunucu.json` içindeki `"url"`).

"Herkes" ayarı, programın giriş ekranına ulaşabilmesi içindir. Kullanıcı adı ve şifre olmadan
hiçbir veri okunamaz veya yazılamaz; e-tablonun kendisi yalnızca sizin hesabınızda kalır.

## Sonra
- İlk giriş: `admin` (ya da `kudiciprekast@gmail.com`) / `Ad5494`. Hemen
  **Ayarlar > Hesabım > Şifremi değiştir** ile değiştirin.
- Kullanıcıları programda **Ayarlar > Kullanıcılar > Kullanıcı ekle** ile açın: ad, kullanıcı adı,
  şifre, Gmail adresi ve izinler. "E-postayla gönder" işaretliyse giriş bilgileri o Gmail adresine gider.
- E-tabloyu elle düzenlemeyin (özellikle **Veri** sütunu); okumak serbesttir.
  Yanlışlıkla bozulursa **Dosya > Sürüm geçmişi** ile geri alınır.
- `Kod.gs` değişirse: Apps Script'te kodu yapıştırıp kaydedin, sonra
  **Dağıt > Dağıtımları yönet > ✏ > Sürüm: Yeni sürüm > Dağıt** (URL değişmez).
