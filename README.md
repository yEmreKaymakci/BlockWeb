# BlockWeb — Premium GrapesJS Visual Web Page Editor

BlockWeb, açık kaynaklı **GrapesJS** sayfa tasarım kütüphanesini ve **Tailwind CSS** ekosistemini temel alarak geliştirilmiş, son derece kararlı, zengin özelliklere sahip ve premium tasarımlı bir görsel web sayfası oluşturucu (page builder) ve yönetim sistemidir.

Proje, backend olarak hafif ve esnek **Express.js (Node.js)** kullanırken, frontend tarafında tamamen özelleştirilmiş, modern ve göz alıcı bir karanlık mod (dark mode) tasarımı ve **Özel HTML/CSS Sağ Sidebar** mimarisi sunar.

---

## 🌟 Öne Çıkan Özellikler

### 1. Modern & Özelleştirilmiş Sağ Sidebar (Custom HTML Sidebar)
GrapesJS'in karmaşık ve hata vermeye müsait absolute (mutlak) konumlandırma panelleri tamamen devre dışı bırakılmıştır. Yerine, **Flexbox** yerleşimi ile kararlı, akıcı ve göz alıcı cam efekti (glassmorphism) sunan 4 sekmeli özel sağ sidebar entegre edilmiştir:
- 📦 **Tasarım Blokları (Blocks)**: Temel HTML yapı taşlarından modern Tailwind bileşenlerine kadar geniş sürükle-bırak kütüphanesi.
- 🎨 **Stil Düzenleyici (Styles)**: Seçilen bileşenlerin boyut, renk, yazı tipi ve boşluk gibi tüm görsel özelliklerini ayarlayabileceğiniz gelişmiş panel.
- ⚙️ **Bileşen Ayarları (Traits)**: ID, Class, Link hedefleri ve alternatif metinler gibi nitelikleri (attributes) düzenleme paneli.
- ⛑️ **Katman Yöneticisi (Layers)**: Sayfa hiyerarşisini ağaç yapısı şeklinde görerek karmaşık katmanları kolayca yönetme imkanı.

### 2. Zengin Tailwind CSS Modern Blok Kütüphanesi
Editör canvas'ı içine **Tailwind CSS v2** ve **Font Awesome v6** entegre edilmiştir. Bu sayede hiçbir kod yazmadan, sürükleyip bırakarak modern arayüzler tasarlayabilirsiniz. Hazır bloklar:
- **Navigasyon (Header)**: Responsive, kurumsal ve yarı saydam üst menü barı.
- **Giriş (Hero) Alanı**: Dikkat çekici degradeler, büyük başlıklar ve dual CTA butonları barındıran karşılama bölümü.
- **Özellikler Grid (Features)**: İkonlu ve gölgeli, hover animasyonlu 3'lü kart sistemi.
- **Müşteri Yorumları (Testimonials)**: Kullanıcı avatarları ve tırnak işaretleriyle bezenmiş şık geri bildirim kartları.
- **Fiyat Kartları (Pricing)**: "En Popüler" etiketli, vurgulanmış sınırlara sahip esnek 3'lü fiyat listesi.
- **İletişim Formu (Contact)**: Odaklanma animasyonlu modern inputlar ve şık gönder butonu içeren form yapısı.
- **Eylem Çağrısı (CTA)**: Canlı mor/indigo degrade arka planlı, kullanıcıyı harekete geçirici devasa kutu.
- **Alt Bilgi (Footer)**: Sosyal medya ikonları, dinamik link sütunları ve telif yazısı içeren kurumsal alt bilgi alanı.

### 3. Profesyonel Üst Bar & Editör Kontrolleri
- 🔄 **Undo / Redo (Geri & İleri Al)**: Hata yapmaktan korkmadan, dahili undo manager ile yaptığınız işlemleri tek tıkla geri veya ileri alabilirsiniz.
- 📱 **Responsive Cihaz Görünümleri**: **Masaüstü**, **Tablet (768px)** ve **Mobil (320px)** ekran boyutlarına tek tıkla geçerek tasarımlarınızın uyumluluğunu test edebilirsiniz.
- 👁️ **Gelişmiş Önizleme**: Tasarladığınız sayfayı modal içerisinde yalıtılmış bir `iframe` sandbox içinde, tüm responsive yetenekleri aktif olarak anında görüntüleyebilirsiniz.
- 💻 **Zengin Kod Dışa Aktarma (Export)**:
  - Sadece **HTML** kodunu görüntüleme.
  - Sadece **CSS** kodunu görüntüleme.
  - Google Fonts, Font Awesome ve Tailwind CDN bağlantılarının otomatik enjekte edildiği **Tam Standalone HTML** kodunu alma.
  - **Tek Tıkla Kopyalama** ve `.html` uzantılı dosya olarak **İndirme** desteği.

### 4. Maksimum Kararlılık & Otomatik Kayıt Sunucusu
- Editördeki her sürükle-bırak hareketi veya stil değişikliği, Express API üzerinden otomatik olarak backend sunucusuna kaydedilir (Autosave).
- Sayfalarınız varsayılan olarak `data/pages/` klasörü altında JSON formatında güvenli bir şekilde saklanır.
- Yönetim paneli, **Toplam Sayfa** sayısını ve **Son Güncelleme** zamanını dinamik olarak hesaplar ve şık **Toast Bildirimleri** eşliğinde sayfaları listeler, ekler veya siler.

---

## 📂 Proje Dizin Yapısı

```text
BlockWeb/
├── data/pages/        # Kayıtlı sayfaların JSON dosyaları (Otomatik oluşturulur)
├── database/          # Veritabanı şemalarını içerir
│   └── schema.sql     # MySQL tablo yapısı şeması
├── public/            # Tarayıcıya sunulan statik dosyalar
│   ├── css/
│   │   ├── editor.css # Editör teması ve Sağ Sidebar stilleri
│   │   └── style.css  # Yönetim Paneli (Dashboard) stilleri
│   ├── js/
│   │   ├── editor.js  # GrapesJS yapılandırması ve sekme yönetimi
│   │   └── main.js    # Dashboard etkileşimleri ve API çağrıları
│   ├── index.html     # Yönetim Paneli (Dashboard)
│   └── editor.html    # Editör Arayüzü (Canvas & Custom Sidebar)
├── package.json       # Bağımlılıklar ve scriptler
├── README.md          # Proje dökümantasyonu
└── server.js          # Express.js REST API backend sunucusu
```

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin:

### 1. Ön Gereksinimler
- Bilgisayarınızda **Node.js** (v16 veya üzeri önerilir) yüklü olmalıdır.

### 2. Projeyi İndirin ve Diziye Geçin
```bash
git clone <repo-adresi>
cd BlockWeb
```

### 3. Bağımlılıkları Yükleyin
Proje klasöründe terminali açarak gerekli backend paketlerini (express, cors vb.) kurun:
```bash
npm install
```

### 4. Sunucuyu Başlatın
```bash
npm start
```
*Not: Geliştirme aşamasında değişikliklerin anında yansıması için sunucuyu `npm run dev` komutuyla da başlatabilirsiniz.*

### 5. Tarayıcıda Açın
Uygulama başarıyla başlatıldığında tarayıcınızdan şu adrese gidin:
```text
http://localhost:3000
```
Yönetim panelinden **"Yeni Sayfa Oluştur"** butonuna basarak ilk sayfanızı oluşturun ve hemen tasarlamaya başlayın!

---

## 🛢️ MySQL Geçiş Kılavuzu (Opsiyonel)

Sistemi JSON dosyaları yerine bir ilişkisel veritabanı (MySQL) üzerinde çalıştırmak isterseniz:
1. `database/schema.sql` içerisindeki SQL kodunu çalıştırarak veritabanınızda `pages` tablosunu oluşturun.
2. `npm install mysql2` komutuyla MySQL sürücüsünü projenize yükleyin.
3. `server.js` dosyasının en üstünde yer alan ve yorum satırlarıyla belirtilmiş MySQL bağlantı ayarlarını ve API CRUD rotalarını (JSON tabanlı yolların yerine) aktif edin.

---

## 📄 Lisans
Bu proje MIT lisansı altında lisanslanmıştır. GrapesJS ve Tailwind CSS açık kaynaklı kütüphanelerdir.
