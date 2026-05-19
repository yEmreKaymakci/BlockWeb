document.addEventListener('DOMContentLoaded', () => {
    const pagesList = document.getElementById('pages-list');
    const newPageBtn = document.getElementById('new-page-btn');
    const modal = document.getElementById('new-page-modal');
    const closeBtns = document.querySelectorAll('.close-modal, .close-modal-action');
    const createBtn = document.getElementById('create-page-btn');
    const pageNameInput = document.getElementById('page-name');

    // ── Toast Bildirim Fonksiyonu ──
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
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

        // 3 saniye sonra toast'u kaldır
        setTimeout(() => {
            toast.classList.add('removing');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    }

    // Sayfaları Yükle
    async function loadPages() {
        try {
            const response = await fetch('/api/pages');
            const pages = await response.json();
            
            // İstatistikleri Güncelle
            const totalStatEl = document.getElementById('stat-total');
            const recentStatEl = document.getElementById('stat-recent');
            
            if (totalStatEl) totalStatEl.textContent = pages.length;
            
            if (recentStatEl) {
                if (pages.length > 0) {
                    const latestPage = pages[0]; // API son güncellenene göre sıralı dönüyor
                    const latestDate = new Date(latestPage.updatedAt).toLocaleDateString('tr-TR', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                    });
                    recentStatEl.textContent = latestDate;
                } else {
                    recentStatEl.textContent = '-';
                }
            }

            pagesList.innerHTML = ''; // Temizle

            if (pages.length === 0) {
                pagesList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon"><i class="fa-solid fa-folder-open"></i></div>
                        <h3>Henüz Sayfa Yok</h3>
                        <p>Henüz hiç sayfa oluşturulmamış. Yeni bir sayfa ekleyerek başlayın.</p>
                    </div>
                `;
                return;
            }

            pages.forEach(page => {
                const date = new Date(page.updatedAt).toLocaleDateString('tr-TR', {
                    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                });

                const card = document.createElement('div');
                card.className = 'page-card';
                card.innerHTML = `
                    <div class="page-card-header">
                        <div class="page-card-icon"><i class="fa-solid fa-file-code"></i></div>
                        <h3>${page.name}</h3>
                    </div>
                    <div class="page-meta">
                        <i class="fa-regular fa-clock"></i> Son güncelleme: ${date}
                    </div>
                    <div class="page-actions">
                        <a href="/editor/${page.id}" class="btn btn-primary">
                            <i class="fa-solid fa-pen"></i> Düzenle
                        </a>
                        <button class="btn btn-danger" onclick="deletePage('${page.id}')">
                            <i class="fa-solid fa-trash"></i> Sil
                        </button>
                    </div>
                `;
                pagesList.appendChild(card);
            });
        } catch (error) {
            console.error('Sayfalar yüklenirken hata oluştu:', error);
            pagesList.innerHTML = '<div class="loading-state" style="color: #F87171;">Sayfalar yüklenemedi. Lütfen sunucu bağlantısını kontrol edin.</div>';
            showToast('Sayfalar yüklenirken sunucu hatası oluştu!', 'error');
        }
    }

    // Modal İşlemleri
    newPageBtn.addEventListener('click', () => {
        modal.classList.add('active');
        pageNameInput.focus();
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('active');
            pageNameInput.value = '';
        });
    });

    // Yeni Sayfa Oluştur
    createBtn.addEventListener('click', async () => {
        const name = pageNameInput.value.trim();
        if (!name) {
            showToast('Lütfen geçerli bir sayfa adı girin.', 'error');
            return;
        }

        try {
            createBtn.disabled = true;
            createBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Oluşturuluyor...';

            const response = await fetch('/api/pages/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });

            if (response.ok) {
                const newPage = await response.json();
                showToast('Sayfa başarıyla oluşturuldu! Yönlendiriliyorsunuz...', 'success');
                setTimeout(() => {
                    window.location.href = `/editor/${newPage.id}`; // Direkt editöre yönlendir
                }, 1000);
            } else {
                const err = await response.json();
                showToast(err.error || 'Bir hata oluştu.', 'error');
            }
        } catch (error) {
            console.error('Sayfa oluşturma hatası:', error);
            showToast('Sunucuya bağlanılamadı.', 'error');
        } finally {
            createBtn.disabled = false;
            createBtn.innerHTML = '<i class="fa-solid fa-rocket"></i> Oluştur ve Düzenle';
        }
    });

    // Sayfa Silme İşlemi (Global scope'a taşıyoruz ki onclick erişebilsin)
    window.deletePage = async (id) => {
        if (!confirm('Bu sayfayı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) {
            return;
        }

        try {
            const response = await fetch(`/api/pages/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                showToast('Sayfa başarıyla silindi.', 'success');
                loadPages(); // Listeyi yenile
            } else {
                showToast('Sayfa silinemedi.', 'error');
            }
        } catch (error) {
            console.error('Silme hatası:', error);
            showToast('Sunucuya bağlanılamadı.', 'error');
        }
    };

    // İlk Yükleme
    loadPages();
});
