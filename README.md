# GrapesJS Page Builder System

Bu proje, açık kaynaklı [GrapesJS](https://grapesjs.com/) sayfa oluşturma kütüphanesini kullanarak geliştirilmiş dinamik bir sayfa yönetim ve düzenleme sistemidir.

Proje, hem hızlı test edilebilmesi için **Dosya Sistemi (JSON)** tabanlı çalışabilen hem de kolayca **MySQL**'e entegre edilebilen esnek bir Node.js (Express) backend yapısına sahiptir.

## Özellikler
- **Modern Arayüz**: Glassmorphism ve şık tasarım.
- **Sayfa Yönetimi**: Sayfaları listeleme, yeni sayfa oluşturma, mevcut sayfayı düzenleme ve silme.
- **GrapesJS Entegrasyonu**: Özel `Storage Manager` ayarlarıyla otomatik kaydetme ve API'den veri yükleme.
- **Esnek Veritabanı**: Varsayılan olarak `.json` dosyalarına kaydeder (veri tabanı kurulumuna gerek kalmadan anında test edilebilir). İstenildiğinde MySQL'e geçiş için gerekli kod ve şemalar hazır bulunmaktadır.

## Kurulum (Yerel Geliştirme)

Projeyi sisteminize sorunsuzca kurmak ve çalıştırmak için aşağıdaki adımları izleyin:

### Ön Gereksinimler
- Node.js (v14 veya daha yeni bir sürüm önerilir)
- Git

### Adımlar

1. **Projeyi Klonlayın veya İndirin**
   ```bash
   git clone <repo-url>
   cd grapesjs-page-builder
   ```

2. **Bağımlılıkları Yükleyin**
   ```bash
   npm install
   ```

3. **Sunucuyu Başlatın**
   ```bash
   npm start
   ```
   *Not: Geliştirme aşamasında değişikliklerin anında yansıması için `npm run dev` komutunu da kullanabilirsiniz.*

4. **Uygulamayı Açın**
   Tarayıcınızda `http://localhost:3000` adresine giderek yönetim paneline erişebilirsiniz.

## MySQL Kurulumu (Opsiyonel)

Eğer projeyi Dosya Sistemi yerine bir MySQL veritabanı ile kullanmak isterseniz:

1. MySQL sunucunuzda yeni bir veritabanı oluşturun.
2. `database/schema.sql` dosyasındaki SQL komutlarını çalıştırarak gerekli `pages` tablosunu oluşturun.
3. `server.js` dosyası içindeki "MySQL Konfigürasyonu" (yorum satırlarıyla belirtilmiş alan) kısmını aktif ederek veritabanı bilgilerinizi girin. İlgili API yönlendirmelerini (Route) Dosya sistemi yerine MySQL sorgularına yönlendirebilirsiniz. (Bunun için `mysql2` paketini `npm install mysql2` ile projenize dahil etmelisiniz).

## Dizin Yapısı

- `data/pages/`: Dosya sistemi kullanıldığında sayfaların `.json` olarak kaydedildiği klasör (Otomatik oluşturulur).
- `database/`: Veritabanı şemalarını (`schema.sql`) içerir.
- `public/`: Frontend tarafında sunulan HTML, CSS ve JavaScript dosyalarını barındırır.
- `server.js`: API endpoint'lerini barındıran ana Node.js sunucu dosyasıdır.
