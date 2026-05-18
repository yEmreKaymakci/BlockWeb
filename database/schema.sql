-- GrapesJS Sayfa Yönetim Sistemi Veritabanı Şeması
-- Bu şema, sayfaların HTML, CSS ve GrapesJS JSON objesini (components & styles) saklamak içindir.

CREATE TABLE IF NOT EXISTS pages (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    html LONGTEXT,
    css LONGTEXT,
    components JSON,
    styles JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Örnek bir kayıt (opsiyonel)
-- INSERT INTO pages (id, name, html, css) VALUES ('default-id', 'Ana Sayfa', '<h1>Merhaba Dünya</h1>', 'h1 { color: red; }');
