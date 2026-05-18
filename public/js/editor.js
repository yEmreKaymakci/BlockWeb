document.addEventListener('DOMContentLoaded', () => {
    // URL'den sayfa ID'sini al (örn: /editor/12345)
    const urlParts = window.location.pathname.split('/');
    const pageId = urlParts[urlParts.length - 1];

    if (!pageId) {
        alert("Geçersiz Sayfa ID'si");
        window.location.href = '/';
        return;
    }

    // Topbar Butonları
    const btnBack = document.getElementById('btn-back');
    const btnSave = document.getElementById('btn-save');

    btnBack.addEventListener('click', () => {
        window.location.href = '/';
    });

    // GrapesJS Başlatma
    const editor = grapesjs.init({
        container: '#gjs',
        height: '100%',
        width: '100%',
        fromElement: true,
        
        // Storage Manager Ayarları
        storageManager: {
            type: 'remote',
            stepsBeforeSave: 3, // 3 değişiklikten sonra otomatik kaydet
            options: {
                remote: {
                    // API Endpoint'leri
                    urlLoad: `/api/pages/${pageId}`,
                    urlStore: `/api/pages/${pageId}`,
                    
                    // Fetch API'yi kullanması için ayarlar
                    fetchOptions: opts => (opts.method === 'POST' ? { method: 'POST' } : {}),
                    
                    // Gelen veriyi GrapesJS formatına parse etme
                    onLoad: result => result,
                }
            }
        },

        // Eklentiler (Plugins)
        plugins: ['gjs-blocks-basic'],
        pluginsOpts: {
            'gjs-blocks-basic': {
                flexGrid: true
            }
        },

        // Panelleri özelleştirme
        panels: { defaults: [] }
    });

    // Editor Yüklendiğinde
    editor.on('load', () => {
        console.log('GrapesJS yüklendi.');
        // GrapesJS'in kendi default panellerini eklemesi için
        const panelManager = editor.Panels;
        panelManager.addPanel({
            id: 'panel-top',
            el: '.panel__top',
        });
    });

    // Kaydetme işlemi (Hem manuel buton hem de GrapesJS içi events için)
    editor.on('storage:start:store', () => {
        btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Kaydediliyor...';
    });

    editor.on('storage:end:store', () => {
        btnSave.innerHTML = '<i class="fa-solid fa-check"></i> Kaydedildi';
        setTimeout(() => {
            btnSave.innerHTML = '<i class="fa-solid fa-save"></i> Değişiklikleri Kaydet';
        }, 2000);
    });

    editor.on('storage:error:store', (err) => {
        console.error('Kayıt Hatası:', err);
        btnSave.innerHTML = '<i class="fa-solid fa-xmark"></i> Hata Oluştu';
        setTimeout(() => {
            btnSave.innerHTML = '<i class="fa-solid fa-save"></i> Değişiklikleri Kaydet';
        }, 3000);
    });

    // Manuel Kaydet Butonu Tıklanması
    btnSave.addEventListener('click', () => {
        editor.store(); // Storage Manager tetiklenir
    });
});
