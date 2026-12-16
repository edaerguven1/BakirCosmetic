(() => {
    const modalMarkup = `
        <div id="kvkk-modal" class="kvkk-modal" role="dialog" aria-modal="true" aria-labelledby="kvkk-modal-title" aria-hidden="true">
            <div class="kvkk-modal-overlay close-kvkk-modal"></div>
            <div class="kvkk-modal-content">
                <button class="close-kvkk-btn close-kvkk-modal" type="button" aria-label="KVKK penceresini kapat">
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
                <div class="kvkk-modal-header">
                    <h2 id="kvkk-modal-title">İnternet Sitesi ve İletişim Kanalları KVKK Aydınlatma Metni</h2>
                </div>
                <div class="kvkk-modal-body">
                    <p class="kvkk-updated"><strong>Yürürlük tarihi ve son güncelleme:</strong> 14 Aralık 2026</p>
                    <p>İşbu Aydınlatma Metni; 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (“Kanun”) 10. maddesi ile Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca, internet sitemizi ziyaret eden veya telefon, e-posta, WhatsApp, Instagram ve mağaza kanalları üzerinden bizimle iletişim kuran ilgili kişileri bilgilendirmek amacıyla hazırlanmıştır.</p>

                    <h3>1. Veri Sorumlusunun Kimliği</h3>
                    <p>Kişisel verileriniz; veri sorumlusu sıfatıyla <strong>Bakır Cosmetic unvanı altında faaliyet gösteren işletme</strong> (“Bakır Cosmetic”) tarafından, aşağıda açıklanan kapsam ve şartlarla işlenmektedir.</p>
                    <ul>
                        <li><strong>Adres:</strong> Ertuğrul Gazi Mahallesi, 330. Sokak, 63300 Haliliye / Şanlıurfa</li>
                        <li><strong>Telefon:</strong> <a href="tel:+905321750818">0532 175 08 18</a></li>
                        <li><strong>E-posta:</strong> <a href="mailto:info@bakircosmetic.com">info@bakircosmetic.com</a></li>
                    </ul>

                    <h3>2. Kapsam ve Temel İlkeler</h3>
                    <p>Bakır Cosmetic; kişisel verileri hukuka ve dürüstlük kurallarına uygun, doğru ve gerektiğinde güncel, belirli, açık ve meşru amaçlarla, işlendikleri amaçla bağlantılı, sınırlı ve ölçülü olarak işler; ilgili mevzuatta öngörülen veya işleme amacı için gerekli olan süre kadar muhafaza eder.</p>
                    <p>İnternet sitemizde üyelik, çevrim içi ödeme veya kişisel veri toplayan bir iletişim formu bulunmamaktadır. Arama ve filtreleme alanlarına yazılan ifadeler sunucumuza bir kullanıcı hesabıyla ilişkilendirilerek kaydedilmez.</p>

                    <h3>3. İşlenebilecek Kişisel Veri Kategorileri</h3>
                    <p>Kullandığınız kanalın ve talebinizin niteliğine göre aşağıdaki kişisel veriler işlenebilir:</p>
                    <ul>
                        <li><strong>Kimlik bilgileri:</strong> ad, soyad ve sosyal medya kullanıcı adı;</li>
                        <li><strong>İletişim bilgileri:</strong> telefon numarası, e-posta adresi ve tarafınızca bildirilen diğer iletişim bilgileri;</li>
                        <li><strong>Müşteri işlem ve talep bilgileri:</strong> ürün, fiyat, stok, sipariş, teklif, salon tasarımı veya proje talebi; mesaj ve yazışma içerikleri; tarafınızca gönderilen ölçü, fotoğraf, çizim ve benzeri proje belgeleri;</li>
                        <li><strong>İşlem güvenliği bilgileri:</strong> internet protokolü (IP) adresi, erişim tarih ve saati, tarayıcı/cihaz bilgisi ile güvenlik ve hata kayıtları;</li>
                        <li><strong>Hukuki işlem bilgileri:</strong> uyuşmazlık, talep, başvuru ve bunlara ilişkin yazışma ve kayıtlar.</li>
                    </ul>
                    <p>Bakır Cosmetic, iletişim kanalları üzerinden özel nitelikli kişisel veri talep etmez. Talebinizin değerlendirilmesi için zorunlu olmayan sağlık, biyometrik veri, kimlik belgesi görüntüsü ve benzeri özel veya hassas bilgileri paylaşmamanızı önemle rica ederiz.</p>

                    <h3>4. Kişisel Verilerin İşlenme Amaçları</h3>
                    <p>Kişisel verileriniz; iletişim taleplerinin karşılanması, ürün ve hizmetler hakkında bilgi verilmesi, fiyat ve stok taleplerinin yanıtlanması, teklif ve sözleşme öncesi süreçlerin yürütülmesi, sipariş ve müşteri ilişkilerinin yönetilmesi, salon tasarımı ve proje keşif süreçlerinin planlanması, satış sonrası destek sunulması, bilgi güvenliğinin sağlanması, hukuki ve ticari yükümlülüklerin yerine getirilmesi ile olası uyuşmazlıklarda hakların tesisi, kullanılması veya korunması amaçlarıyla işlenebilir.</p>

                    <h3>5. Toplama Yöntemleri ve Hukuki Sebepler</h3>
                    <p>Kişisel veriler; internet sitesi ve barındırma altyapısı, telefon görüşmeleri, e-posta, WhatsApp, Instagram, mağaza ziyaretleri, yüz yüze görüşmeler ve tarafınızca iletilen belgeler üzerinden tamamen veya kısmen otomatik yollarla ya da bir veri kayıt sisteminin parçası olmak kaydıyla otomatik olmayan yollarla elde edilir.</p>
                    <p>Veri işleme faaliyetleri, somut sürecin niteliğine göre Kanun'un 5. maddesinin ikinci fıkrasında düzenlenen;</p>
                    <ul>
                        <li>bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olma,</li>
                        <li>veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi için zorunlu olma,</li>
                        <li>bir hakkın tesisi, kullanılması veya korunması için zorunlu olma ve</li>
                        <li>ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati için zorunlu olma</li>
                    </ul>
                    <p>hukuki sebeplerine dayanır. Açık rıza gerektiren ayrı bir veri işleme faaliyeti söz konusu olursa aydınlatma ve açık rıza süreçleri birbirinden ayrı olarak yürütülür.</p>

                    <h3>6. Kişisel Verilerin Aktarılması</h3>
                    <p>Kişisel verileriniz, yukarıdaki amaçların yerine getirilmesiyle sınırlı ve ölçülü olmak üzere; internet sitesi barındırma, bilişim, bakım ve güvenlik hizmeti sunan tedarikçilere; iletişim için tercih ettiğiniz platform sağlayıcılarına; hukuki, mali ve teknik danışmanlara; sözleşmenin yürütülmesi için gerekli iş ortaklarına ve kanunen yetkili kamu kurumları ile adli mercilere aktarılabilir.</p>
                    <p>Yurt içi aktarımlar Kanun'un 8. maddesinde, yurt dışına aktarımlar ise Kanun'un 9. maddesinde öngörülen şart ve güvencelere uygun olarak gerçekleştirilir. WhatsApp, Instagram veya Google Maps gibi yurt dışı merkezli hizmetlerin kullanılması hâlinde IP adresi, cihaz bilgisi ve ilgili platform üzerinden paylaştığınız veriler, hizmet sağlayıcının kendi gizlilik koşulları ve teknik altyapısı kapsamında yurt dışında işlenebilir.</p>

                    <h3>7. İnternet Sitesi Teknolojileri ve Üçüncü Taraf Hizmetleri</h3>
                    <p>Sitede reklam, kullanıcı profili oluşturma veya birinci taraf davranışsal analiz amacıyla çerez kullanılmamaktadır. Katalogda kaldığınız sayfayı ve koleksiyon/ürün gezinme durumunu hatırlamak için tarayıcınızın yerel ve oturum depolama alanlarından yalnızca işlevsel amaçlarla yararlanılır; bu kayıtlar doğrudan kimliğinizi belirlemek amacıyla kullanılmaz.</p>
                    <p>İletişim sayfasındaki Google Maps haritası, görünür alana geldiğinde üçüncü taraf içeriği yükleyebilir. WhatsApp, Instagram ve Google Maps bağlantı veya içeriklerinin kullanımı sırasında ilgili hizmet sağlayıcıların çerezleri ve benzeri teknolojileri devreye girebilir. Bu sağlayıcıların bağımsız veri işleme faaliyetleri kendi gizlilik metinlerine tabidir.</p>

                    <h3>8. Saklama, İmha ve Veri Güvenliği</h3>
                    <p>Kişisel veriler; işleme amacının gerektirdiği süre, ilgili mevzuatta öngörülen saklama süreleri ve olası hukuki uyuşmazlıklara ilişkin zamanaşımı süreleri boyunca muhafaza edilir. Bu sürelerin sona ermesi ve verinin işlenmesini gerektiren başka bir hukuki sebep kalmaması hâlinde veriler, mevzuata uygun yöntemlerle silinir, yok edilir veya anonim hâle getirilir.</p>
                    <p>Bakır Cosmetic, kişisel verilerin hukuka aykırı işlenmesini ve erişilmesini önlemek ile muhafazasını sağlamak amacıyla, işlenen verinin niteliğine uygun makul teknik ve idari tedbirleri uygular.</p>

                    <h3>9. Kanun'un 11. Maddesi Kapsamındaki Haklarınız</h3>
                    <p>Bakır Cosmetic'e başvurarak; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini isteme, Kanun'daki şartlar çerçevesinde silinmesini veya yok edilmesini isteme, düzeltme ve silme/yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini talep etme, yalnızca otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme ve Kanun'a aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz.</p>

                    <h3>10. Veri Sorumlusuna Başvuru Usulü</h3>
                    <p>Kanun'un 11. maddesi kapsamındaki taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ'e uygun olarak;</p>
                    <ul>
                        <li>yazılı ve imzalı başvurunuzu kimliğinizi tevsik edici bilgilerle birlikte yukarıdaki mağaza adresine elden veya posta yoluyla ileterek,</li>
                        <li>varsa kayıtlı elektronik posta (KEP), güvenli elektronik imza veya mobil imza kullanarak ya da</li>
                        <li>daha önce Bakır Cosmetic'e bildirdiğiniz ve sistemlerimizde kayıtlı bulunan e-posta adresiniz üzerinden <a href="mailto:info@bakircosmetic.com">info@bakircosmetic.com</a> adresine göndererek</li>
                    </ul>
                    <p>iletebilirsiniz. Başvuruda ad-soyad, yazılı başvuruda imza, Türkiye Cumhuriyeti vatandaşları için T.C. kimlik numarası; yabancılar için uyruğu, pasaport numarası veya varsa kimlik numarası; tebligata esas adres, varsa bildirime esas e-posta/telefon bilgisi ve talep konusu bulunmalıdır. Konuya ilişkin bilgi ve belgeler başvuruya eklenmelidir.</p>
                    <p>Usulüne uygun başvurular, talebin niteliğine göre en kısa sürede ve en geç otuz gün içinde ücretsiz olarak sonuçlandırılır. İşlemin ayrıca bir maliyet gerektirmesi hâlinde Kurulca belirlenen tarifedeki ücret talep edilebilir. Başvurunun reddedilmesi, cevabın yetersiz bulunması veya süresinde cevap verilmemesi hâlinde Kanun'un 14. maddesindeki süreler içinde Kişisel Verileri Koruma Kuruluna şikâyette bulunabilirsiniz.</p>

                    <h3>11. Metinde Yapılabilecek Değişiklikler</h3>
                    <p>Mevzuat, hizmetler veya kişisel veri işleme faaliyetlerinde değişiklik olması hâlinde bu metin güncellenebilir. Güncel metin, internet sitesinde yayımlandığı tarihte yürürlüğe girer.</p>
                </div>
            </div>
        </div>`;

    function initPrivacyModal() {
        if (!document.getElementById('kvkk-modal')) {
            document.body.insertAdjacentHTML('beforeend', modalMarkup);
        }

        const modal = document.getElementById('kvkk-modal');
        const openButtons = document.querySelectorAll('.open-kvkk-modal');
        const closeButtons = modal.querySelectorAll('.close-kvkk-modal');
        let lastTrigger = null;
        let previousBodyOverflow = '';

        const focusableElements = () => Array.from(modal.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(element => element.offsetParent !== null);

        const openModal = trigger => {
            lastTrigger = trigger;
            previousBodyOverflow = document.body.style.overflow;
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            window.setTimeout(() => modal.querySelector('.close-kvkk-btn')?.focus(), 100);
        };

        const closeModal = () => {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousBodyOverflow;
            lastTrigger?.focus();
        };

        openButtons.forEach(button => {
            button.addEventListener('click', event => {
                event.preventDefault();
                openModal(button);
            });
        });

        closeButtons.forEach(button => button.addEventListener('click', closeModal));

        document.addEventListener('keydown', event => {
            if (!modal.classList.contains('active')) return;

            if (event.key === 'Escape') {
                closeModal();
                return;
            }

            if (event.key !== 'Tab') return;
            const focusable = focusableElements();
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPrivacyModal);
    } else {
        initPrivacyModal();
    }
})();
