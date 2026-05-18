const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid'); // ID oluşturmak için (MySQL kullanırsanız Auto Increment kullanabilirsiniz)

const app = express();
const PORT = process.env.PORT || 3000;

// Klasör yolları
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data', 'pages');

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' })); // GrapesJS verileri büyük olabilir
app.use(express.static(PUBLIC_DIR));

// Dosya sistemi için klasörün var olduğundan emin ol
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

/* =========================================
   DOSYA SİSTEMİ (JSON) TABANLI API ENDPOINT'LERİ
   ========================================= */

// Tüm sayfaları listele
app.get('/api/pages', (req, res) => {
    try {
        const files = fs.readdirSync(DATA_DIR);
        const pages = files
            .filter(file => file.endsWith('.json'))
            .map(file => {
                const filePath = path.join(DATA_DIR, file);
                const fileContent = fs.readFileSync(filePath, 'utf-8');
                const pageData = JSON.parse(fileContent);
                return {
                    id: pageData.id,
                    name: pageData.name,
                    createdAt: pageData.createdAt,
                    updatedAt: pageData.updatedAt
                };
            });
        
        // Yeniden eskiye sırala
        pages.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        res.json(pages);
    } catch (error) {
        console.error("Listeleme Hatası:", error);
        res.status(500).json({ error: "Sayfalar listelenemedi." });
    }
});

// Yeni sayfa oluştur
app.post('/api/pages/create', (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: "Sayfa adı zorunludur." });

        const id = uuidv4();
        const newPage = {
            id,
            name,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            // GrapesJS verileri başlangıçta boş
            data: {}
        };

        const filePath = path.join(DATA_DIR, `${id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(newPage, null, 2), 'utf-8');
        res.status(201).json(newPage);
    } catch (error) {
        console.error("Oluşturma Hatası:", error);
        res.status(500).json({ error: "Sayfa oluşturulamadı." });
    }
});

// Sayfayı sil
app.delete('/api/pages/:id', (req, res) => {
    try {
        const filePath = path.join(DATA_DIR, `${req.params.id}.json`);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.json({ message: "Sayfa silindi." });
        } else {
            res.status(404).json({ error: "Sayfa bulunamadı." });
        }
    } catch (error) {
        console.error("Silme Hatası:", error);
        res.status(500).json({ error: "Sayfa silinemedi." });
    }
});

// Belirli bir sayfanın verisini GrapesJS için getir (Load)
app.get('/api/pages/:id', (req, res) => {
    try {
        const filePath = path.join(DATA_DIR, `${req.params.id}.json`);
        if (fs.existsSync(filePath)) {
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            const pageData = JSON.parse(fileContent);
            // GrapesJS loadProjectData objesini bekler, bu yüzden data kısmını dönüyoruz
            res.json(pageData.data || {});
        } else {
            res.status(404).json({ error: "Sayfa bulunamadı." });
        }
    } catch (error) {
        console.error("Okuma Hatası:", error);
        res.status(500).json({ error: "Sayfa verisi alınamadı." });
    }
});

// GrapesJS'ten gelen veriyi kaydet (Store)
app.post('/api/pages/:id', (req, res) => {
    try {
        const filePath = path.join(DATA_DIR, `${req.params.id}.json`);
        if (fs.existsSync(filePath)) {
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            let pageData = JSON.parse(fileContent);
            
            // GrapesJS'ten gelen veriyi (components, styles, html, css vb.) güncelle
            pageData.data = req.body;
            pageData.updatedAt = new Date().toISOString();

            fs.writeFileSync(filePath, JSON.stringify(pageData, null, 2), 'utf-8');
            res.json({ message: "Başarıyla kaydedildi." });
        } else {
            res.status(404).json({ error: "Sayfa bulunamadı." });
        }
    } catch (error) {
        console.error("Kaydetme Hatası:", error);
        res.status(500).json({ error: "Veri kaydedilemedi." });
    }
});


/* =========================================
   MYSQL (OPSİYONEL) KULLANIM ÖRNEĞİ
   Aşağıdaki kod blokları, Dosya Sistemi yerine 
   MySQL kullanmak istediğinizde referans alabileceğiniz yapılardır.
   Kullanmak için: npm install mysql2
   ========================================= */

/*
const mysql = require('mysql2/promise');
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'password',
    database: 'grapesjs_db'
});

// MySQL: Sayfaları Listeleme
// app.get('/api/pages', async (req, res) => {
//     const [rows] = await pool.query('SELECT id, name, created_at, updated_at FROM pages ORDER BY updated_at DESC');
//     res.json(rows);
// });

// MySQL: Sayfa Yükleme (Load)
// app.get('/api/pages/:id', async (req, res) => {
//     const [rows] = await pool.query('SELECT components, styles, html, css FROM pages WHERE id = ?', [req.params.id]);
//     if (rows.length > 0) {
//         // GrapesJS JSON formatını beklediği için dönüştürüyoruz
//         const data = {
//             components: rows[0].components,
//             styles: rows[0].styles,
//             html: rows[0].html,
//             css: rows[0].css
//         };
//         res.json(data);
//     } else {
//         res.status(404).json({error: "Bulunamadı"});
//     }
// });

// MySQL: Sayfa Kaydetme (Store)
// app.post('/api/pages/:id', async (req, res) => {
//     // Gelen veriyi JSON formatından çek
//     const { components, styles, html, css } = req.body;
//     await pool.query(
//         'UPDATE pages SET components=?, styles=?, html=?, css=? WHERE id=?',
//         [JSON.stringify(components), JSON.stringify(styles), html, css, req.params.id]
//     );
//     res.json({message: "Başarıyla güncellendi."});
// });
*/

// Sadece editor.html sayfasına yönlendirme (SPA tarzı fallback)
app.get('/editor/:id', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'editor.html'));
});


app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
});
