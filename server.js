const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Klasör yolları
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data', 'pages');

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(PUBLIC_DIR));

// Dosya sistemi için klasörün var olduğundan emin ol
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ── Yardımcı fonksiyon: Dosya okuma ──
function readPageFile(id) {
    const filePath = path.join(DATA_DIR, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}

// ── Yardımcı fonksiyon: Dosya yazma ──
function writePageFile(id, data) {
    const filePath = path.join(DATA_DIR, `${id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

/* =========================================
   API ENDPOINT'LERİ
   ========================================= */

// Tüm sayfaları listele
app.get('/api/pages', (req, res) => {
    try {
        const files = fs.readdirSync(DATA_DIR);
        const pages = files
            .filter(f => f.endsWith('.json'))
            .map(f => {
                try {
                    const pageData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf-8'));
                    return {
                        id: pageData.id,
                        name: pageData.name,
                        createdAt: pageData.createdAt,
                        updatedAt: pageData.updatedAt
                    };
                } catch { return null; }
            })
            .filter(Boolean);

        pages.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        res.json(pages);
    } catch (error) {
        console.error('Listeleme Hatası:', error);
        res.status(500).json({ error: 'Sayfalar listelenemedi.' });
    }
});

// Yeni sayfa oluştur
app.post('/api/pages/create', (req, res) => {
    try {
        const { name } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ error: 'Sayfa adı zorunludur.' });
        }

        const id = uuidv4();
        const newPage = {
            id,
            name: name.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            data: {}
        };

        writePageFile(id, newPage);
        res.status(201).json(newPage);
    } catch (error) {
        console.error('Oluşturma Hatası:', error);
        res.status(500).json({ error: 'Sayfa oluşturulamadı.' });
    }
});

// Sayfa adını güncelle
app.patch('/api/pages/:id', (req, res) => {
    try {
        const pageData = readPageFile(req.params.id);
        if (!pageData) return res.status(404).json({ error: 'Sayfa bulunamadı.' });

        const { name } = req.body;
        if (name && name.trim()) {
            pageData.name = name.trim();
            pageData.updatedAt = new Date().toISOString();
            writePageFile(req.params.id, pageData);
        }
        res.json({ message: 'Sayfa güncellendi.', name: pageData.name });
    } catch (error) {
        console.error('Güncelleme Hatası:', error);
        res.status(500).json({ error: 'Sayfa güncellenemedi.' });
    }
});

// Sayfayı sil
app.delete('/api/pages/:id', (req, res) => {
    try {
        const filePath = path.join(DATA_DIR, `${req.params.id}.json`);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'Sayfa bulunamadı.' });
        }
        fs.unlinkSync(filePath);
        res.json({ message: 'Sayfa silindi.' });
    } catch (error) {
        console.error('Silme Hatası:', error);
        res.status(500).json({ error: 'Sayfa silinemedi.' });
    }
});

// GrapesJS verisini yükle (Load)
app.get('/api/pages/:id/data', (req, res) => {
    try {
        const pageData = readPageFile(req.params.id);
        if (!pageData) return res.status(404).json({ error: 'Sayfa bulunamadı.' });
        res.json(pageData.data || {});
    } catch (error) {
        console.error('Okuma Hatası:', error);
        res.status(500).json({ error: 'Sayfa verisi alınamadı.' });
    }
});

// GrapesJS verisini kaydet (Store)
app.post('/api/pages/:id/data', (req, res) => {
    try {
        const pageData = readPageFile(req.params.id);
        if (!pageData) return res.status(404).json({ error: 'Sayfa bulunamadı.' });

        pageData.data = req.body;
        pageData.updatedAt = new Date().toISOString();
        writePageFile(req.params.id, pageData);
        res.json({ message: 'Başarıyla kaydedildi.' });
    } catch (error) {
        console.error('Kaydetme Hatası:', error);
        res.status(500).json({ error: 'Veri kaydedilemedi.' });
    }
});

// Sayfa meta bilgisi (isim vb.) getir
app.get('/api/pages/:id/meta', (req, res) => {
    try {
        const pageData = readPageFile(req.params.id);
        if (!pageData) return res.status(404).json({ error: 'Sayfa bulunamadı.' });
        res.json({ id: pageData.id, name: pageData.name, createdAt: pageData.createdAt, updatedAt: pageData.updatedAt });
    } catch (error) {
        console.error('Meta Hatası:', error);
        res.status(500).json({ error: 'Sayfa bilgisi alınamadı.' });
    }
});

// Sayfayı HTML olarak dışa aktar
app.get('/api/pages/:id/export', (req, res) => {
    try {
        const pageData = readPageFile(req.params.id);
        if (!pageData) return res.status(404).json({ error: 'Sayfa bulunamadı.' });

        const gjsData = pageData.data || {};
        // GrapesJS project data'dan html ve css'i al
        const html = gjsData.html || '';
        const css = gjsData.css || '';

        const fullHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageData.name}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css">
    <style>
${css}
    </style>
</head>
<body class="bg-gray-900">
${html}
</body>
</html>`;

        res.json({ html: fullHtml, rawHtml: html, rawCss: css, name: pageData.name });
    } catch (error) {
        console.error('Export Hatası:', error);
        res.status(500).json({ error: 'Sayfa dışa aktarılamadı.' });
    }
});

// Editör sayfası yönlendirmesi
app.get('/editor/:id', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'editor.html'));
});

/* =========================================
   MYSQL (OPSİYONEL) KULLANIM ÖRNEĞİ
   npm install mysql2 yaparak aktif edebilirsiniz.
   ========================================= */
/*
const mysql = require('mysql2/promise');
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'password',
    database: 'grapesjs_db'
});
*/

app.listen(PORT, () => {
    console.log(`\n  ✅ BlockWeb sunucu çalışıyor`);
    console.log(`  🌐 http://localhost:${PORT}\n`);
});
