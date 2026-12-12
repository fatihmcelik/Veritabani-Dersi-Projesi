import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Search,
  BedDouble,
  Layers,
  X,
  CheckCircle2,
  Sparkles,
  ConciergeBell,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=80';

const ROOM_IMAGES = {
  Standart:
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
  Deluxe:
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
  'Aile Odasi':
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
  Suit:
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
};

const getRoomImage = (tipAdi) =>
  ROOM_IMAGES[tipAdi] ||
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80';

const formatDate = (date) => date.toISOString().split('T')[0];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const resultsRef = useRef(null);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const checkoutDefault = new Date();
  checkoutDefault.setDate(checkoutDefault.getDate() + 4);

  const [giris, setGiris] = useState(formatDate(tomorrow));
  const [cikis, setCikis] = useState(formatDate(checkoutDefault));
  const [odaTipiId, setOdaTipiId] = useState('');

  const [odaTipleri, setOdaTipleri] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [musaitOdalar, setMusaitOdalar] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);

  // Rezervasyon Modal State
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [kisiSayisi, setKisiSayisi] = useState(1);
  const [misafirId, setMisafirId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/oda-tipleri'), api.get('/ek-hizmetler')])
      .then(([tipRes, hizmetRes]) => {
        setOdaTipleri(tipRes.data || []);
        setEkHizmetler(hizmetRes.data || []);
      })
      .catch(() => toast.error('Otel katalog bilgileri yüklenemedi.'));

    handleSearch(formatDate(tomorrow), formatDate(checkoutDefault), '');
  }, []);

  const handleSearch = async (g = giris, c = cikis, tip = odaTipiId) => {
    if (!g || !c || c <= g) {
      toast.error('Çıkış tarihi giriş tarihinden sonra olmalıdır.');
      return;
    }
    setSearching(true);
    try {
      const params = { giris: g, cikis: c };
      if (tip) params.odaTipiId = tip;
      const { data } = await api.get('/odalar/musait', { params });
      setMusaitOdalar(data);
      setSearchedOnce(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Müsait odalar sorgulanamadı.');
    } finally {
      setSearching(false);
    }
  };

  const handleFilterByRoomType = (tipId) => {
    const idStr = String(tipId);
    setOdaTipiId(idStr);
    handleSearch(giris, cikis, idStr);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openBookingModal = (room) => {
    if (!isAuthenticated) {
      toast('Rezervasyon oluşturmak için lütfen giriş yapın.');
      navigate('/login');
      return;
    }
    setSelectedRoom(room);
    setKisiSayisi(1);
    setMisafirId('');
  };

  const nightsCount = () => {
    const diff = (new Date(cikis) - new Date(giris)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.round(diff) : 1;
  };

  const handleCreateReservation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        odaId: selectedRoom.oda_id,
        girisTarihi: giris,
        cikisTarihi: cikis,
        kisiSayisi: Number(kisiSayisi),
      };
      if (user.rol !== 'misafir') {
        payload.misafirId = Number(misafirId);
      }

      const { data } = await api.post('/rezervasyonlar', payload);
      toast.success(`Rezervasyonunuz oluşturuldu (#${data.id})`);
      setSelectedRoom(null);
      handleSearch();
      if (user.rol === 'misafir') navigate('/hesabim');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rezervasyon oluşturulamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory pb-20">
      {/* HERO BÖLÜMÜ */}
      <section className="relative h-[520px] flex items-center justify-center overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Grand Horizon Hotel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/75 via-navy/55 to-navy/85" />

        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 -mt-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs uppercase tracking-[0.2em] mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Zamansız Konfor & Zarafet
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl text-ivory font-semibold leading-tight">
            Huzurun ve Lüksün Buluşma Noktası
          </h1>
          <p className="mt-4 text-ivory/85 text-base sm:text-lg max-w-xl mx-auto font-light">
            Seçkin oda koleksiyonumuzda tarihlerinizi seçin, anlık müsaitliği görün ve saniyeler içinde rezervasyonunuzu tamamlayın.
          </p>
        </div>
      </section>

      {/* YÜZEN ARAMA KUTUSU */}
      <div className="max-w-5xl mx-auto px-4 -mt-16 relative z-20">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="bg-white rounded-2xl shadow-xl border border-cream p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold" />
              Giriş Tarihi
            </label>
            <input
              type="date"
              required
              value={giris}
              onChange={(e) => setGiris(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/60 focus:bg-white focus:border-gold focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold" />
              Çıkış Tarihi
            </label>
            <input
              type="date"
              required
              value={cikis}
              onChange={(e) => setCikis(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/60 focus:bg-white focus:border-gold focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70 mb-1.5">
              <BedDouble className="w-3.5 h-3.5 text-gold" />
              Oda Tipi
            </label>
            <select
              value={odaTipiId}
              onChange={(e) => setOdaTipiId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/60 focus:bg-white focus:border-gold focus:outline-none text-sm"
            >
              <option value="">Tüm Oda Tipleri</option>
              {odaTipleri.map((tip) => (
                <option key={tip.id} value={tip.id}>
                  {tip.tipAdi} ({Number(tip.temelFiyat).toLocaleString('tr-TR')} ₺)
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={searching}
            className="w-full py-2.5 px-5 rounded-xl bg-navy text-ivory font-medium text-sm hover:bg-navy-light transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
          >
            <Search className="w-4 h-4 text-gold" />
            {searching ? 'Aranıyor...' : 'Müsait Oda Ara'}
          </button>
        </form>
      </div>

      {/* MÜSAİT ODALAR LİSTESİ */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
              Seçili Tarihler İçin Müsaitlik
            </span>
            <h2 className="text-3xl text-navy font-semibold mt-1">
              Müsait Odalarımız
            </h2>
          </div>
          <p className="text-sm text-navy/65">
            {giris} — {cikis} ({nightsCount()} gece) •{' '}
            <strong className="text-navy">{musaitOdalar.length} oda</strong> bulundu
          </p>
        </div>

        {searching ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-cream/60 animate-pulse" />
            ))}
          </div>
        ) : musaitOdalar.length === 0 && searchedOnce ? (
          <div className="bg-white rounded-2xl border border-cream p-12 text-center shadow-sm">
            <BedDouble className="w-10 h-10 text-gold mx-auto mb-3" />
            <h3 className="text-xl text-navy font-semibold">Seçilen tarihlerde müsait oda bulunamadı</h3>
            <p className="text-sm text-navy/60 mt-1">
              Lütfen farklı bir tarih aralığı veya oda tipi deneyin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {musaitOdalar.map((oda) => (
              <div
                key={oda.oda_id}
                className="group bg-white rounded-2xl overflow-hidden border border-cream shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={getRoomImage(oda.tip_adi)}
                    alt={`${oda.tip_adi} - Oda ${oda.oda_numarasi}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy/85 backdrop-blur-sm text-ivory text-xs font-medium">
                    Oda {oda.oda_numarasi}
                  </div>
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-gold text-navy text-xs font-semibold">
                    {oda.tip_adi}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl text-navy font-semibold">
                      {oda.tip_adi} #{oda.oda_numarasi}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-navy/65 mt-3">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-gold-dark" />
                        Maks. {oda.kapasite} Kişi
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-gold-dark" />
                        {oda.kat}. Kat
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-cream flex items-center justify-between">
                    <div>
                      <span className="text-xs text-navy/55 block">Gecelik başlangıç</span>
                      <span className="text-xl font-bold text-navy">
                        {Number(oda.temel_fiyat).toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                    <button
                      onClick={() => openBookingModal(oda)}
                      className="px-4 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-gold hover:text-navy transition-colors cursor-pointer"
                    >
                      Rezervasyon Yap
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ODA KOLEKSİYONUMUZ (TÜM ODA TİPLERİ) */}
      {odaTipleri.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
              Oda Koleksiyonumuz
            </span>
            <h2 className="text-3xl text-navy font-semibold mt-1">
              Her Konaklamaya Özel Tasarım
            </h2>
            <p className="text-sm text-navy/65 mt-2">
              Farklı beklentilere göre özenle hazırlanmış oda kategorilerimizi keşfedin ve seçtiğiniz tarihlerdeki müsaitliğini anında sorgulayın.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {odaTipleri.map((tip) => (
              <div
                key={tip.id}
                className="bg-white rounded-2xl border border-cream overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col"
              >
                <div className="h-40 overflow-hidden relative">
                  <img
                    src={getRoomImage(tip.tipAdi)}
                    alt={tip.tipAdi}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-navy/85 text-gold text-xs font-semibold">
                    {Number(tip.temelFiyat).toLocaleString('tr-TR')} ₺ / gece
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-navy">{tip.tipAdi}</h3>
                    <p className="text-xs text-navy/60 mt-1">
                      Maksimum {tip.kapasite} kişilik konaklama kapasitesi
                    </p>
                    {tip.aciklama && (
                      <p className="text-xs text-navy/70 mt-2 line-clamp-2">{tip.aciklama}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleFilterByRoomType(tip.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark hover:text-navy transition-colors cursor-pointer"
                  >
                    Bu tipte müsait oda gör
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* OTEL OLANAKLARI & EK HİZMETLER */}
      {ekHizmetler.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="bg-navy rounded-3xl p-8 sm:p-10 text-ivory shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
                  Ayrıcalıklı Deneyim
                </span>
                <h2 className="text-3xl font-semibold mt-1">Otel Olanakları & Ek Hizmetler</h2>
              </div>
              <p className="text-xs text-ivory/70 max-w-md">
                Konaklamanız boyunca resepsiyon üzerinden talep edebileceğiniz tüm özel hizmetlerimiz faturanıza tek dokunuşla eklenir.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ekHizmetler.map((h) => (
                <div
                  key={h.id}
                  className="bg-navy-light/70 border border-gold/20 rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gold/15 flex items-center justify-center shrink-0">
                      <ConciergeBell className="w-4 h-4 text-gold" />
                    </div>
                    <span className="text-sm font-medium text-ivory">{h.hizmetAdi || h.ad}</span>
                  </div>
                  <span className="text-sm font-semibold text-gold whitespace-nowrap">
                    {Number(h.birimFiyat).toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* REZERVASYON ONAY MODALI */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-cream overflow-hidden">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-ivory font-semibold">Rezervasyonu Tamamla</h3>
                <p className="text-xs text-gold">
                  {selectedRoom.tip_adi} • Oda {selectedRoom.oda_numarasi}
                </p>
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReservation} className="p-6 space-y-4">
              <div className="bg-ivory rounded-xl p-4 text-sm space-y-1.5 border border-cream">
                <div className="flex justify-between">
                  <span className="text-navy/65">Tarih Aralığı:</span>
                  <span className="font-medium text-navy">
                    {giris} → {cikis}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy/65">Süre:</span>
                  <span className="font-medium text-navy">{nightsCount()} Gece</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-cream">
                  <span className="text-navy/65">Tahmini Temel Tutar:</span>
                  <span className="font-bold text-navy">
                    {(Number(selectedRoom.temel_fiyat) * nightsCount()).toLocaleString('tr-TR')} ₺
                  </span>
                </div>
                <p className="text-[11px] text-navy/50 pt-1">
                  * Kesin fatura sezon fiyatları ve ek hizmetlerle check-out anında hesaplanır.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Kişi Sayısı (Maks. {selectedRoom.kapasite})
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedRoom.kapasite}
                  required
                  value={kisiSayisi}
                  onChange={(e) => setKisiSayisi(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
                />
              </div>

              {user?.rol !== 'misafir' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                    Misafir ID (Personel İşlemi)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Örn: 1"
                    value={misafirId}
                    onChange={(e) => setMisafirId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 focus:bg-white focus:border-gold focus:outline-none text-sm"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  className="flex-1 py-2.5 rounded-xl border border-navy/20 text-navy text-sm font-medium hover:bg-ivory cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4 text-gold" />
                  {submitting ? 'Kaydediliyor...' : 'Onayla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}