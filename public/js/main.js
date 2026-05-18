document.addEventListener('DOMContentLoaded', () => {
    const pagesList = document.getElementById('pages-list');
    const newPageBtn = document.getElementById('new-page-btn');
    const modal = document.getElementById('new-page-modal');
    const closeBtns = document.querySelectorAll('.close-modal');
    const createBtn = document.getElementById('create-page-btn');
    const pageNameInput = document.getElementById('page-name');

    // Sayfaları Yükle
    async function loadPages() {
        try {
            const response = await fetch('/api/pages');
            const pages = await response.json();
            
            pagesList.innerHTML = ''; // Temizle

            if (pages.length === 0) {
                pagesList.innerHTML = '<div class="loading-state">Henüz hiç sayfa oluşturulmamış. Yeni bir sayfa ekleyerek başlayın.</div>';
                return;
            }

            pages.forEach(page => {
                const date = new Date(page.updatedAt).toLocaleDateString('tr-TR', {
                    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                });

                const card = document.createElement('div');
                card.className = 'page-card';
                card.innerHTML = `
                    <h3>${page.name}</h3>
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
            pagesList.innerHTML = '<div class="loading-state" style="color: red;">Sayfalar yüklenemedi. Lütfen sunucu bağlantısını kontrol edin.</div>';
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
            alert('Lütfen bir sayfa adı girin.');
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
                window.location.href = `/editor/${newPage.id}`; // Direkt editöre yönlendir
            } else {
                const err = await response.json();
                alert(err.error || 'Bir hata oluştu.');
            }
        } catch (error) {
            console.error('Sayfa oluşturma hatası:', error);
            alert('Sunucuya bağlanılamadı.');
        } finally {
            createBtn.disabled = false;
            createBtn.innerHTML = 'Oluştur';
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
                loadPages(); // Listeyi yenile
            } else {
                alert('Sayfa silinemedi.');
            }
        } catch (error) {
            console.error('Silme hatası:', error);
            alert('Sunucuya bağlanılamadı.');
        }
    };

    // İlk Yükleme
    loadPages();
});
