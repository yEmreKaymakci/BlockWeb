document.addEventListener('DOMContentLoaded', () => {
    // URL'den sayfa ID'sini al (örn: /editor/12345)
    const urlParts = window.location.pathname.split('/');
    const pageId = urlParts[urlParts.length - 1];

    if (!pageId) {
        alert("Geçersiz Sayfa ID'si");
        window.location.href = '/';
        return;
    }

    // Arayüz Elementleri
    const btnBack = document.getElementById('btn-back');
    const btnSave = document.getElementById('btn-save');
    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');
    const deviceBtns = document.querySelectorAll('.device-btn');
    const pageNameDisplay = document.getElementById('page-name-display');

    // Modaller
    const btnPreview = document.getElementById('btn-preview');
    const previewModal = document.getElementById('preview-modal');
    const previewFrame = document.getElementById('preview-frame');
    const closePreview = document.getElementById('close-preview');

    const btnCode = document.getElementById('btn-code');
    const codeModal = document.getElementById('code-modal');
    const closeCodeModal = document.getElementById('close-code-modal');
    const codeTabs = document.querySelectorAll('.code-tab');
    const codeContents = document.querySelectorAll('.code-content');
    const btnCopyCode = document.getElementById('btn-copy-code');
    const btnDownloadCode = document.getElementById('btn-download-code');

    let pageName = 'Sayfa';
    let fullHtmlContent = '';

    // ── Toast Bildirim Yardımcısı ──
    function showToast(message, type = 'success') {
        const container = document.getElementById('editor-toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'fa-circle-check';
        if (type === 'error') icon = 'fa-circle-xmark';
        if (type === 'info') icon = 'fa-circle-info';

        toast.innerHTML = `
            <i class="toast-icon fa-solid ${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);

        // 3 saniye sonra kaldır
        setTimeout(() => {
            toast.classList.add('removing');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    }

    // ── Sayfa İsmini Yükleme ──
    async function loadPageMeta() {
        try {
            const response = await fetch(`/api/pages/${pageId}/meta`);
            if (response.ok) {
                const meta = await response.json();
                pageName = meta.name;
                if (pageNameDisplay) pageNameDisplay.textContent = meta.name;
            }
        } catch (err) {
            console.error('Meta bilgisi yüklenirken hata oluştu:', err);
        }
    }
    loadPageMeta();

    // Geri Dönüş
    btnBack.addEventListener('click', () => {
        window.location.href = '/';
    });

    // ── GrapesJS Başlatma ──
    const editor = grapesjs.init({
        container: '#gjs',
        height: '100%',
        width: '100%',
        fromElement: true,
        
        // Storage Manager Ayarları (Tam Stabil API Eşleşmesi)
        storageManager: {
            type: 'remote',
            stepsBeforeSave: 1, // 1 değişiklikte otomatik kaydet (Maksimum stabilite)
            contentTypeJson: true,
            options: {
                remote: {
                    urlLoad: `/api/pages/${pageId}/data`,
                    urlStore: `/api/pages/${pageId}/data`,
                    onLoad: result => result,
                }
            }
        },

        // Canvas içine stil ve fontları enjekte et (Önemli!)
        canvas: {
            styles: [
                'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
                'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
                'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css'
            ]
        },

        // Cihaz yapılandırması
        devices: {
            devices: [
                { name: 'Desktop', width: '' },
                { name: 'Tablet', width: '768px', widthMedia: '992px' },
                { name: 'Mobile portrait', width: '320px', widthMedia: '480px' }
            ]
        },

        // Temel Bloklar Eklentisi
        plugins: ['gjs-blocks-basic'],
        pluginsOpts: {
            'gjs-blocks-basic': {
                flexGrid: true,
                category: 'Temel Yapı'
            }
        },

        // GrapesJS Yöneticilerini Özel HTML Bölmelerine Yönlendirme (Stabil & Kusursuz Sidebar)
        blockManager: {
            appendTo: '#blocks-container',
        },
        styleManager: {
            appendTo: '#styles-container',
        },
        selectorManager: {
            appendTo: '#selectors-container',
        },
        layerManager: {
            appendTo: '#layers-container',
        },
        traitManager: {
            appendTo: '#traits-container',
        },

        // Dahili GrapesJS Panellerini Temizle (Kendi HTML Sidebar sekmelerimiz var)
        panels: {
            defaults: []
        }
    });

    // ── Sağ Sidebar Sekme Yönetimi (Tab Switcher) ──
    const sidebarTabs = document.querySelectorAll('.sidebar-tab');
    const sidebarPanels = document.querySelectorAll('.sidebar-panel');

    sidebarTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Aktif sınıflarını temizle
            sidebarTabs.forEach(t => t.classList.remove('active'));
            sidebarPanels.forEach(p => p.classList.remove('active'));

            // Tıklanan sekmeyi aktif et
            tab.classList.add('active');

            // İlgili paneli göster
            const tabId = tab.getAttribute('data-tab');
            const targetPanel = document.getElementById(`${tabId}-panel`);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
            
            // Eğer stil paneli açıldıysa ve seçili eleman varsa GrapesJS style manager'ı tetikle
            if (tabId === 'styles') {
                const selected = editor.getSelected();
                if (selected) {
                    editor.runCommand('open-sm');
                }
            }
        });
    });

    // ── Cihaz Geçişleri (Topbar) ──
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            deviceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const device = btn.getAttribute('data-device');
            editor.setDevice(device);
        });
    });

    // ── Geri Al / İleri Al Kontrolleri ──
    if (btnUndo) {
        btnUndo.addEventListener('click', () => {
            editor.UndoManager.undo();
            showToast('Geri alındı.', 'info');
        });
    }
    if (btnRedo) {
        btnRedo.addEventListener('click', () => {
            editor.UndoManager.redo();
            showToast('İleri alındı.', 'info');
        });
    }

    // ── Önizleme Modalı ──
    btnPreview.addEventListener('click', () => {
        previewModal.classList.add('active');
        const html = editor.getHtml();
        const css = editor.getCss();
        
        const fullHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageName} - Önizleme</title>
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

        const doc = previewFrame.contentDocument || previewFrame.contentWindow.document;
        doc.open();
        doc.write(fullHtml);
        doc.close();
    });

    closePreview.addEventListener('click', () => {
        previewModal.classList.remove('active');
    });

    // ── Kod Export Modalı ──
    btnCode.addEventListener('click', () => {
        codeModal.classList.add('active');
        const html = editor.getHtml();
        const css = editor.getCss();

        const full = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageName}</title>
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

        fullHtmlContent = full;

        document.getElementById('code-html-pre').textContent = html;
        document.getElementById('code-css-pre').textContent = css;
        document.getElementById('code-full-pre').textContent = full;
    });

    closeCodeModal.addEventListener('click', () => {
        codeModal.classList.remove('active');
    });

    // Sekme Değiştirme (Tab Switch)
    codeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            codeTabs.forEach(t => t.classList.remove('active'));
            codeContents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const tabId = tab.getAttribute('data-tab');
            document.getElementById(`code-${tabId}`).classList.add('active');
        });
    });

    // Kodu Kopyala
    btnCopyCode.addEventListener('click', () => {
        const activeTab = document.querySelector('.code-tab.active').getAttribute('data-tab');
        let textToCopy = '';
        if (activeTab === 'html') textToCopy = editor.getHtml();
        else if (activeTab === 'css') textToCopy = editor.getCss();
        else textToCopy = fullHtmlContent;

        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                showToast('Kod başarıyla kopyalandı!', 'success');
            })
            .catch(err => {
                console.error('Kopyalama başarısız:', err);
                showToast('Kopyalama başarısız oldu.', 'error');
            });
    });

    // Kodu İndir
    btnDownloadCode.addEventListener('click', () => {
        const blob = new Blob([fullHtmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pageName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('HTML dosyası indirildi!', 'success');
    });

    // ── GrapesJS Kayıt Bildirimleri (Otomatik Kayıt) ──
    editor.on('storage:start:store', () => {
        btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Kaydediliyor...';
    });

    editor.on('storage:end:store', () => {
        btnSave.innerHTML = '<i class="fa-solid fa-check"></i> Kaydedildi';
        setTimeout(() => {
            btnSave.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Kaydet';
        }, 2000);
    });

    editor.on('storage:error:store', (err) => {
        console.error('Kayıt Hatası:', err);
        btnSave.innerHTML = '<i class="fa-solid fa-xmark"></i> Hata Oluştu';
        showToast('Sayfa kaydedilirken sunucu hatası oluştu.', 'error');
        setTimeout(() => {
            btnSave.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Kaydet';
        }, 3000);
    });

    // Manuel Kaydet Butonu Tıklanması
    btnSave.addEventListener('click', () => {
        editor.store(); // Storage Manager tetiklenir
    });

    // ── Modern Tasarım Blok Kütüphanesi (Tailwind Bileşenleri) ──
    const blockManager = editor.BlockManager;

    // 1. NAVİGASYON (HEADER)
    blockManager.add('modern-header', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-bars"></i></div>
            <div style="font-size: 11px; font-weight:500;">Navigasyon (Header)</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <header class="text-gray-400 bg-gray-900 body-font shadow-lg">
                <div class="container mx-auto flex flex-wrap p-5 flex-col md:flex-row items-center justify-between">
                    <a class="flex title-font font-medium items-center text-white mb-4 md:mb-0">
                        <div class="w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-lg text-white"><i class="fa-solid fa-cubes"></i></div>
                        <span class="ml-3 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">BlockWeb</span>
                    </a>
                    <nav class="md:ml-auto md:mr-auto flex flex-wrap items-center text-base justify-center gap-6">
                        <a class="hover:text-white transition duration-200 cursor-pointer">Ana Sayfa</a>
                        <a class="hover:text-white transition duration-200 cursor-pointer">Hizmetler</a>
                        <a class="hover:text-white transition duration-200 cursor-pointer">Ürünler</a>
                        <a class="hover:text-white transition duration-200 cursor-pointer">İletişim</a>
                    </nav>
                    <button class="inline-flex items-center bg-indigo-600 border-0 py-2 px-4 focus:outline-none hover:bg-indigo-700 rounded-lg text-white font-medium transition duration-200 mt-4 md:mt-0">
                        Kayıt Ol <i class="fa-solid fa-arrow-right ml-2"></i>
                    </button>
                </div>
            </header>
        `
    });

    // 2. KAHRAMAN (HERO)
    blockManager.add('modern-hero', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-bullhorn"></i></div>
            <div style="font-size: 11px; font-weight:500;">Giriş (Hero) Alanı</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-24 px-6 text-center bg-gray-950 text-white relative overflow-hidden">
                <div class="absolute inset-0 opacity-10 bg-radial-gradient"></div>
                <div class="max-w-4xl mx-auto relative z-10">
                    <span class="px-3.5 py-1.5 text-xs font-semibold tracking-wider text-indigo-400 uppercase bg-indigo-900 bg-opacity-30 rounded-full border border-indigo-800 border-opacity-40">BLOCKWEB DÜZENLEYİCİ</span>
                    <h1 class="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 leading-tight">
                        Harika Web Sayfaları Tasarlayın
                    </h1>
                    <p class="mt-6 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        Hiçbir kodlama bilgisine ihtiyaç duymadan, sürükle-bırak yöntemiyle modern, mobil uyumlu ve göz alıcı arayüzler oluşturun.
                    </p>
                    <div class="mt-10 flex flex-wrap justify-center gap-4">
                        <a href="#" class="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-indigo-500/20 transition duration-150 transform hover:-translate-y-0.5">Hemen Başla</a>
                        <a href="#" class="px-8 py-3.5 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 font-semibold rounded-xl transition duration-150 transform hover:-translate-y-0.5">Düzene Göz At</a>
                    </div>
                </div>
            </section>
        `
    });

    // 3. ÖZELLİKLER (FEATURES)
    blockManager.add('modern-features', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-list-check"></i></div>
            <div style="font-size: 11px; font-weight:500;">Özellikler Grid</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-20 bg-gray-900 text-gray-300">
                <div class="container mx-auto px-5">
                    <div class="text-center max-w-2xl mx-auto mb-16">
                        <h2 class="text-3xl font-extrabold text-white sm:text-4xl">Neden Bizi Seçmelisiniz?</h2>
                        <p class="mt-4 text-gray-400 text-base">Üstün özelliklerimizle projenizi bir sonraki seviyeye taşıyın.</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <!-- Card 1 -->
                        <div class="p-8 bg-gray-950 rounded-xl border border-gray-800 hover:border-indigo-500 hover:border-opacity-60 transition duration-300 transform hover:-translate-y-1">
                            <div class="w-12 h-12 inline-flex items-center justify-center rounded-lg bg-indigo-900 bg-opacity-30 text-indigo-400 mb-5">
                                <i class="fa-solid fa-bolt text-xl"></i>
                            </div>
                            <h3 class="text-lg text-white font-semibold mb-3">Ultra Hızlı</h3>
                            <p class="leading-relaxed text-sm text-gray-400">Optimize edilmiş kod yapısı ile sayfalarınız göz açıp kapayıncaya kadar yüklenir.</p>
                        </div>
                        <!-- Card 2 -->
                        <div class="p-8 bg-gray-950 rounded-xl border border-gray-800 hover:border-indigo-500 hover:border-opacity-60 transition duration-300 transform hover:-translate-y-1">
                            <div class="w-12 h-12 inline-flex items-center justify-center rounded-lg bg-indigo-900 bg-opacity-30 text-indigo-400 mb-5">
                                <i class="fa-solid fa-mobile-screen text-xl"></i>
                            </div>
                            <h3 class="text-lg text-white font-semibold mb-3">Mobil Uyumlu</h3>
                            <p class="leading-relaxed text-sm text-gray-400">Tüm ekran boyutlarında kusursuz görüntülenen responsive düzenler.</p>
                        </div>
                        <!-- Card 3 -->
                        <div class="p-8 bg-gray-950 rounded-xl border border-gray-800 hover:border-indigo-500 hover:border-opacity-60 transition duration-300 transform hover:-translate-y-1">
                            <div class="w-12 h-12 inline-flex items-center justify-center rounded-lg bg-indigo-900 bg-opacity-30 text-indigo-400 mb-5">
                                <i class="fa-solid fa-shield-halved text-xl"></i>
                            </div>
                            <h3 class="text-lg text-white font-semibold mb-3">Güvenli ve Sağlam</h3>
                            <p class="leading-relaxed text-sm text-gray-400">En son güvenlik standartları ile korunan, modern ve temiz altyapı.</p>
                        </div>
                    </div>
                </div>
            </section>
        `
    });

    // 4. YORUMLAR (TESTIMONIALS)
    blockManager.add('modern-testimonials', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-comments"></i></div>
            <div style="font-size: 11px; font-weight:500;">Müşteri Yorumları</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-20 bg-gray-950 text-gray-300">
                <div class="container mx-auto px-5">
                    <div class="text-center max-w-2xl mx-auto mb-16">
                        <h2 class="text-3xl font-extrabold text-white">Kullanıcı Yorumları</h2>
                        <p class="mt-4 text-gray-400">Kullanıcılarımızın deneyimleri hakkında ne düşündüklerine göz atın.</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <!-- Testimonial 1 -->
                        <div class="p-8 bg-gray-900 rounded-xl border border-gray-800 shadow-md">
                            <p class="leading-relaxed mb-6 text-gray-300 italic">"BlockWeb sayesinde sadece birkaç saat içinde tüm web sitemi tasarladım. Kodları kopyalayıp kendi sunucuma attım, her şey harika çalışıyor!"</p>
                            <div class="inline-flex items-center">
                                <div class="w-11 h-11 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-base shadow">AÖ</div>
                                <span class="flex-grow flex flex-col pl-4">
                                    <span class="title-font font-bold text-white text-sm">Ahmet Özkan</span>
                                    <span class="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-0.5">Frontend Geliştirici</span>
                                </span>
                            </div>
                        </div>
                        <!-- Testimonial 2 -->
                        <div class="p-8 bg-gray-900 rounded-xl border border-gray-800 shadow-md">
                            <p class="leading-relaxed mb-6 text-gray-300 italic">"Göz alıcı şablonlar ve sürükle bırak kolaylığı gerçekten işimizi çok hızlandırdı. Tasarımcımızın çıkardığı işi doğrudan koda dökebiliyoruz."</p>
                            <div class="inline-flex items-center">
                                <div class="w-11 h-11 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold text-base shadow">EY</div>
                                <span class="flex-grow flex flex-col pl-4">
                                    <span class="title-font font-bold text-white text-sm">Elif Yılmaz</span>
                                    <span class="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-0.5">Ürün Yöneticisi</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        `
    });

    // 5. FİYAT TABLOSU (PRICING)
    blockManager.add('modern-pricing', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-tags"></i></div>
            <div style="font-size: 11px; font-weight:500;">Fiyat Kartları</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-20 bg-gray-900 text-gray-300">
                <div class="container mx-auto px-5">
                    <div class="text-center max-w-2xl mx-auto mb-16">
                        <h2 class="text-3xl font-extrabold text-white sm:text-4xl">Esnek Fiyatlandırma</h2>
                        <p class="mt-4 text-gray-400">İhtiyacınıza en uygun planı seçin, hemen başlayın.</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        <!-- Plan 1 -->
                        <div class="p-8 bg-gray-950 rounded-xl border border-gray-850 text-center flex flex-col justify-between shadow-md">
                            <div>
                                <h3 class="text-xs tracking-widest title-font mb-1 font-bold text-gray-400 uppercase">BAŞLANGIÇ</h3>
                                <div class="my-6">
                                    <span class="text-4xl font-extrabold text-white">₺0</span>
                                    <span class="text-gray-400 text-sm">/ay</span>
                                </div>
                                <ul class="text-left text-sm space-y-4 mb-8 text-gray-400">
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> 3 Sayfa Oluşturma</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Temel Tasarım Blokları</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> HTML/CSS İndirme</li>
                                </ul>
                            </div>
                            <button class="w-full py-3 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-white font-medium rounded-lg transition duration-150">Hemen Başla</button>
                        </div>
                        <!-- Plan 2 (Popular) -->
                        <div class="p-8 bg-gray-950 rounded-xl border-2 border-indigo-500 text-center relative flex flex-col justify-between shadow-xl">
                            <span class="bg-indigo-600 text-white px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full absolute -top-3 left-1/2 transform -translate-x-1/2">EN POPÜLER</span>
                            <div>
                                <h3 class="text-xs tracking-widest title-font mb-1 font-bold text-indigo-400 uppercase">PROFESYONEL</h3>
                                <div class="my-6">
                                    <span class="text-4xl font-extrabold text-white">₺149</span>
                                    <span class="text-gray-400 text-sm">/ay</span>
                                </div>
                                <ul class="text-left text-sm space-y-4 mb-8 text-gray-300">
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Sınırsız Sayfa Oluşturma</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Tüm Tasarım Blokları</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> HTML/CSS İndirme</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> 7/24 Teknik Destek</li>
                                </ul>
                            </div>
                            <button class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition duration-150 shadow-md hover:shadow-indigo-500/20">Hemen Satın Al</button>
                        </div>
                        <!-- Plan 3 -->
                        <div class="p-8 bg-gray-950 rounded-xl border border-gray-850 text-center flex flex-col justify-between shadow-md">
                            <div>
                                <h3 class="text-xs tracking-widest title-font mb-1 font-bold text-gray-400 uppercase">KURUMSAL</h3>
                                <div class="my-6">
                                    <span class="text-4xl font-extrabold text-white">₺399</span>
                                    <span class="text-gray-400 text-sm">/ay</span>
                                </div>
                                <ul class="text-left text-sm space-y-4 mb-8 text-gray-400">
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Özel Alan Adı Bağlama</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Gelişmiş API Erişimi</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Ekip Yönetim Paneli</li>
                                    <li><i class="fa-solid fa-check text-green-500 mr-2"></i> Özel Entegrasyonlar</li>
                                </ul>
                            </div>
                            <button class="w-full py-3 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-white font-medium rounded-lg transition duration-150">İletişime Geç</button>
                        </div>
                    </div>
                </div>
            </section>
        `
    });

    // 6. İLETİŞİM FORMU (CONTACT)
    blockManager.add('modern-contact', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-envelope"></i></div>
            <div style="font-size: 11px; font-weight:500;">İletişim Formu</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-20 bg-gray-950 text-gray-300">
                <div class="container mx-auto px-5 max-w-lg">
                    <div class="text-center mb-10">
                        <h2 class="text-3xl font-extrabold text-white">İletişime Geçin</h2>
                        <p class="mt-3 text-gray-400 text-sm">Sorularınız, destek talepleriniz veya teklif almak için formu doldurun.</p>
                    </div>
                    <form class="bg-gray-900 p-8 rounded-xl border border-gray-800 shadow-xl space-y-6">
                        <div>
                            <label class="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Adınız Soyadınız</label>
                            <input type="text" class="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition duration-200" placeholder="Örn: John Doe">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">E-posta Adresiniz</label>
                            <input type="email" class="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition duration-200" placeholder="Örn: john@example.com">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Mesajınız</label>
                            <textarea class="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition duration-200 h-32 resize-none" placeholder="Mesajınızı buraya yazın..."></textarea>
                        </div>
                        <button type="submit" class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition duration-200 shadow-md hover:shadow-indigo-500/20">Gönder</button>
                    </form>
                </div>
            </section>
        `
    });

    // 7. EYLEM ÇAĞRISI (CTA)
    blockManager.add('modern-cta', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-square-check"></i></div>
            <div style="font-size: 11px; font-weight:500;">Eylem Çağrısı (CTA)</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <section class="py-16 bg-gray-900 text-white px-6">
                <div class="max-w-5xl mx-auto bg-gradient-to-r from-indigo-800 to-purple-800 p-10 sm:p-14 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-indigo-700">
                    <div class="max-w-xl text-center md:text-left">
                        <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">Kendi Web Sitenizi Bugün Tasarlayın</h2>
                        <p class="mt-4 text-indigo-200 text-sm sm:text-base leading-relaxed">Hızlı, kolay ve tamamen mobil uyumlu web arayüzleri oluşturmak için daha fazla beklemeyin.</p>
                    </div>
                    <div class="flex-shrink-0">
                        <a href="#" class="px-8 py-4 bg-white hover:bg-gray-100 text-indigo-900 font-bold rounded-xl shadow-lg transition duration-150 inline-block text-center w-full sm:w-auto">Hemen Ücretsiz Deneyin</a>
                    </div>
                </div>
            </section>
        `
    });

    // 8. ALT BİLGİ (FOOTER)
    blockManager.add('modern-footer', {
        label: `
            <div style="font-size: 1.5rem; margin-bottom: 4px; color: #6366F1;"><i class="fa-solid fa-shoe-prints"></i></div>
            <div style="font-size: 11px; font-weight:500;">Alt Bilgi (Footer)</div>
        `,
        category: 'Modern Bloklar',
        content: `
            <footer class="text-gray-400 bg-gray-950 body-font border-t border-gray-900">
                <div class="container px-5 py-12 mx-auto flex md:items-center lg:items-start md:flex-row md:flex-nowrap flex-wrap flex-col">
                    <div class="w-64 flex-shrink-0 md:mx-0 mx-auto text-center md:text-left">
                        <a class="flex title-font font-medium items-center md:justify-start justify-center text-white">
                            <span class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">BlockWeb</span>
                        </a>
                        <p class="mt-4 text-sm text-gray-500">Yaratıcı web projeleriniz için en kolay, en hızlı ve modern görsel tasarım platformu.</p>
                    </div>
                    <div class="flex-grow flex flex-wrap md:pl-20 -mb-10 md:mt-0 mt-10 md:text-left text-center">
                        <div class="lg:w-1/3 md:w-1/2 w-full px-4">
                            <h2 class="title-font font-bold text-white tracking-widest text-xs mb-3 uppercase">Ürünler</h2>
                            <nav class="list-none mb-10 space-y-2.5 text-sm">
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Özellikler</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Fiyatlandırma</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Destek</a></li>
                            </nav>
                        </div>
                        <div class="lg:w-1/3 md:w-1/2 w-full px-4">
                            <h2 class="title-font font-bold text-white tracking-widest text-xs mb-3 uppercase">Topluluk</h2>
                            <nav class="list-none mb-10 space-y-2.5 text-sm">
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Dökümantasyon</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Blog</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Forum</a></li>
                            </nav>
                        </div>
                        <div class="lg:w-1/3 md:w-1/2 w-full px-4">
                            <h2 class="title-font font-bold text-white tracking-widest text-xs mb-3 uppercase">Kurumsal</h2>
                            <nav class="list-none mb-10 space-y-2.5 text-sm">
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Hakkımızda</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">Gizlilik Politikası</a></li>
                                <li><a class="hover:text-white transition duration-200 cursor-pointer">İletişim</a></li>
                            </nav>
                        </div>
                    </div>
                </div>
                <div class="bg-gray-950 border-t border-gray-900">
                    <div class="container mx-auto py-4 px-5 flex flex-wrap flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
                        <p>© 2026 BlockWeb — Tüm Hakları Saklıdır.</p>
                        <div class="flex gap-4 mt-2 sm:mt-0 justify-center">
                            <a class="hover:text-white cursor-pointer"><i class="fa-brands fa-twitter"></i></a>
                            <a class="hover:text-white cursor-pointer"><i class="fa-brands fa-linkedin"></i></a>
                            <a class="hover:text-white cursor-pointer"><i class="fa-brands fa-github"></i></a>
                        </div>
                    </div>
                </div>
            </footer>
        `
    });

    // ── GrapesJS Editor Yüklendiğinde ──
    editor.on('load', () => {
        console.log('GrapesJS yüklendi.');
    });
});
