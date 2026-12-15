import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Layers,
  X,
  CheckCircle2,
  ArrowUpRight,
  ArrowUp,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Sparkles,
  Check,
  Calculator,
  Info,
  Heart,
  Star,
  ChevronDown,
  Wifi,
  Coffee,
  ShieldCheck,
  Eye,
  Quote,
  Scale,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DateRangePicker from '../components/DateRangePicker';
import Pagination from '../components/Pagination';

const SHOWCASE_SLIDES = [
  {
    key: 'Suit',
    tag: 'En Çok Tercih Edilen',
    title: 'Teras Suit Koleksiyonu',
    subtitle: 'Geniş oturma alanı, doğal taş dokular ve gün boyu süren yumuşak ışık.',
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1300&q=85',
  },
  {
    key: 'Deluxe',
    tag: 'Sakin & Ferah',
    title: 'Deluxe Bahçe Odası',
    subtitle: 'Sıcak ahşap detaylar, ergonomik çalışma köşesi ve huzurlu manzara.',
    image:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1300&q=85',
  },
  {
    key: 'Aile Odasi',
    tag: 'Geniş Konfor',
    title: 'Aile & Bağlantılı Odalar',
    subtitle: 'Sevdiklerinizle rahat bir tatil için tasarlanmış geniş yaşam alanı.',
    image:
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1300&q=85',
  },
  {
    key: 'Standart',
    tag: 'Modern Minimal',
    title: 'Standart Şehir Odası',
    subtitle: 'Yalın tasarım, yüksek uyku kalitesi ve eksiksiz günlük konfor.',
    image:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1300&q=85',
  },
];

const MARQUEE_ITEMS = [
  '7/24 Özel Concierge',
  'Organik Serpme Kahvaltı',
  'Ücretsiz Ön Rezervasyon',
  'SPA & Rahatlama Alanı',
  'Yüksek Hızlı Fiber Wi-Fi',
  'Esnek İptal İmkânı',
  'Havalimanı Transfer Hizmeti',
  'Özenle Seçilmiş Oda Koleksiyonu',
];

const FAQ_ITEMS = [
  {
    q: 'Rezervasyon sırasında kredi kartı veya ön ödeme gerekiyor mu?',
    a: 'Hayır. FMÇ Suites üzerinden yapacağınız ön rezervasyonlar tamamen ücretsizdir. Konaklama ve kullandığınız ek hizmetlerin toplam tutarı otelden çıkış (check-out) sırasında nakit veya kredi kartıyla tahsil edilir.',
  },
  {
    q: 'Otele giriş (check-in) ve çıkış (check-out) saatleri nedir?',
    a: 'Odanıza giriş işlemleri saat 14:00 itibarıyla başlamaktadır. Çıkış işlemlerinizi en geç saat 12:00’ye kadar resepsiyonumuzdan hızlıca tamamlayabilirsiniz.',
  },
  {
    q: 'Planım değişirse rezervasyonumu nasıl iptal edebilirim?',
    a: 'Üye hesabınıza giriş yaptıktan sonra “Rezervasyonlarım” ekranından aktif rezervasyonlarınızı tek tıkla iptal edebilirsiniz.',
  },
  {
    q: 'Konaklama sırasında ek hizmet talep edebilir miyim?',
    a: 'Elbette. SPA, oda servisi, kahvaltı veya transfer gibi ek hizmetlerimizi konaklamanız boyunca resepsiyondan talep edebilirsiniz; tüm harcamalarınız çıkış faturanıza otomatik olarak eklenir.',
  },
];

const ROOMS_PER_PAGE = 9;
const REVIEWS_PER_PAGE = 6;

const getRoomImage = (tipAdi) => {
  const found = SHOWCASE_SLIDES.find((s) => s.key === tipAdi);
  return found ? found.image : SHOWCASE_SLIDES[1].image;
};

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (baseDate, days) => {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
  return formatDate(d);
};

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const resultsRef = useRef(null);

  const today = new Date();
  const todayStr = formatDate(today);
  const [giris, setGiris] = useState(addDays(today, 1));
  const [cikis, setCikis] = useState(addDays(today, 4));
  const [odaTipiId, setOdaTipiId] = useState('');

  const [activeSlide, setActiveSlide] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  // Veriler
  const [odaTipleri, setOdaTipleri] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [puanOzet, setPuanOzet] = useState(null);
  const [yorumlar, setYorumlar] = useState([]);
  const [yorumFiltre, setYorumFiltre] = useState('hepsi');
  const [yorumPage, setYorumPage] = useState(1);
  const [musaitOdalar, setMusaitOdalar] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);

  // Filtre / Sıralama / Görünüm / Favoriler / Sayfalama
  const [katFiltre, setKatFiltre] = useState('hepsi');
  const [sadeceFavoriler, setSadeceFavoriler] = useState(false);
  const [siralama, setSiralama] = useState('fiyat_artan');
  const [gorunum, setGorunum] = useState('grid');
  const [odaPage, setOdaPage] = useState(1);
  const [favoriler, setFavoriler] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fmc_fav_rooms') || '[]');
    } catch {
      return [];
    }
  });

  // Yan Yana Oda Karşılaştırma (Maks. 3 Oda)
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Hızlı İnceleme ve SSS
  const [previewRoom, setPreviewRoom] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  // Planlayıcı
  const [simTipId, setSimTipId] = useState('');
  const [simGece, setSimGece] = useState(3);
  const [simHizmetIds, setSimHizmetIds] = useState([]);

  // Rezervasyon Modal
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [kisiSayisi, setKisiSayisi] = useState(1);
  const [misafirId, setMisafirId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (slidePaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slidePaused]);

  useEffect(() => {
    Promise.all([
      api.get('/oda-tipleri'),
      api.get('/ek-hizmetler'),
      api.get('/degerlendirmeler/ozet').catch(() => ({ data: null })),
      api.get('/degerlendirmeler/liste').catch(() => ({ data: [] })),
    ])
      .then(([tipRes, hizmetRes, puanRes, yorumRes]) => {
        const tips = tipRes.data || [];
        setOdaTipleri(tips);
        setEkHizmetler(hizmetRes.data || []);
        setPuanOzet(puanRes.data || null);
        setYorumlar(yorumRes.data || []);
        if (tips.length > 0) setSimTipId(String(tips[0].id));
      })
      .catch(() => toast.error('Oda bilgileri şu an yüklenemedi.'));

    handleSearch(addDays(today, 1), addDays(today, 4), '');
  }, []);

  const toggleFavori = (odaId, e) => {
    e?.stopPropagation();
    setFavoriler((prev) => {
      const exists = prev.includes(odaId);
      const next = exists ? prev.filter((id) => id !== odaId) : [...prev, odaId];
      localStorage.setItem('fmc_fav_rooms', JSON.stringify(next));
      toast(exists ? 'Favorilerden çıkarıldı' : 'Favorilerinize eklendi', {
        icon: exists ? '🤍' : '🧡',
      });
      return next;
    });
  };

  const toggleCompare = (odaId, e) => {
    e?.stopPropagation();
    setCompareIds((prev) => {
      if (prev.includes(odaId)) {
        return prev.filter((id) => id !== odaId);
      }
      if (prev.length >= 3) {
        toast.error('En fazla 3 odayı yan yana karşılaştırabilirsiniz.');
        return prev;
      }
      return [...prev, odaId];
    });
  };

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
      const list = data || [];
      setMusaitOdalar(list);
      setKatFiltre('hepsi');
      setOdaPage(1);
      setCompareIds((prev) => prev.filter((id) => list.some((o) => o.oda_id === id)));
      setSearchedOnce(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Müsait odalar yüklenemedi.');
    } finally {
      setSearching(false);
    }
  };

  const applyQuickPreset = (preset) => {
    const now = new Date();
    let start = addDays(now, 1);
    let end = addDays(now, 4);

    if (preset === 'weekend') {
      const dayOfWeek = now.getDay();
      const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7;
      start = addDays(now, daysUntilFriday);
      end = addDays(now, daysUntilFriday + 2);
    } else if (preset === '3nights') {
      start = addDays(now, 1);
      end = addDays(now, 4);
    } else if (preset === '5nights') {
      start = addDays(now, 2);
      end = addDays(now, 7);
    }

    setGiris(start);
    setCikis(end);
    handleSearch(start, end, odaTipiId);
  };

  const nightsCount = () => {
    const [gy, gm, gd] = giris.split('-').map(Number);
    const [cy, cm, cd] = cikis.split('-').map(Number);
    const diff = (Date.UTC(cy, cm - 1, cd) - Date.UTC(gy, gm - 1, gd)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.round(diff) : 1;
  };

  const mevcutKatlar = useMemo(() => {
    const set = new Set(musaitOdalar.map((o) => o.kat));
    return Array.from(set).sort((a, b) => a - b);
  }, [musaitOdalar]);

  const gosterilenOdalar = useMemo(() => {
    return musaitOdalar
      .filter((o) => katFiltre === 'hepsi' || String(o.kat) === String(katFiltre))
      .filter((o) => !sadeceFavoriler || favoriler.includes(o.oda_id))
      .sort((a, b) => {
        if (siralama === 'fiyat_artan') return Number(a.temel_fiyat) - Number(b.temel_fiyat);
        if (siralama === 'fiyat_azalan') return Number(b.temel_fiyat) - Number(a.temel_fiyat);
        if (siralama === 'kapasite') return Number(b.kapasite) - Number(a.kapasite);
        return Number(a.oda_numarasi) - Number(b.oda_numarasi);
      });
  }, [musaitOdalar, katFiltre, sadeceFavoriler, favoriler, siralama]);

  const pagedOdalar = useMemo(
    () => gosterilenOdalar.slice((odaPage - 1) * ROOMS_PER_PAGE, odaPage * ROOMS_PER_PAGE),
    [gosterilenOdalar, odaPage]
  );

  const compareRooms = useMemo(
    () => musaitOdalar.filter((o) => compareIds.includes(o.oda_id)),
    [musaitOdalar, compareIds]
  );

  const yorumKategorileri = useMemo(() => {
    const set = new Set(yorumlar.map((y) => y.odaTipi).filter(Boolean));
    return Array.from(set);
  }, [yorumlar]);

  const filtrelenmisYorumlar = useMemo(() => {
    if (yorumFiltre === 'hepsi') return yorumlar;
    return yorumlar.filter((y) => y.odaTipi === yorumFiltre);
  }, [yorumlar, yorumFiltre]);

  const pagedYorumlar = useMemo(
    () => filtrelenmisYorumlar.slice((yorumPage - 1) * REVIEWS_PER_PAGE, yorumPage * REVIEWS_PER_PAGE),
    [filtrelenmisYorumlar, yorumPage]
  );

  const previewRoomYorumlari = useMemo(() => {
    if (!previewRoom) return [];
    return yorumlar.filter((y) => y.odaTipi === previewRoom.tip_adi).slice(0, 3);
  }, [previewRoom, yorumlar]);

  const toggleSimHizmet = (id) => {
    setSimHizmetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const simSonuc = useMemo(() => {
    const seciliTip = odaTipleri.find((t) => String(t.id) === String(simTipId));
    const odaToplam = seciliTip ? Number(seciliTip.temelFiyat) * Number(simGece) : 0;
    const hizmetToplam = ekHizmetler
      .filter((h) => simHizmetIds.includes(h.id))
      .reduce((sum, h) => sum + Number(h.birimFiyat || 0), 0);
    return {
      tipAdi: seciliTip?.tipAdi || '-',
      odaToplam,
      hizmetToplam,
      genelToplam: odaToplam + hizmetToplam,
    };
  }, [odaTipleri, ekHizmetler, simTipId, simGece, simHizmetIds]);

  const openBookingModal = (room) => {
    setPreviewRoom(null);
    setCompareModalOpen(false);
    if (!isAuthenticated) {
      toast('Rezervasyon oluşturmak için giriş yapmalısınız.');
      navigate('/login');
      return;
    }
    setSelectedRoom(room);
    setKisiSayisi(1);
    setMisafirId('');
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
      toast.success(`Rezervasyonunuz alındı (#${data.id})`);
      setSelectedRoom(null);
      handleSearch();
      if (user.rol === 'misafir') navigate('/hesabim');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rezervasyon oluşturulamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  const slide = SHOWCASE_SLIDES[activeSlide];

  return (
    <div className="min-h-screen bg-linen pb-28 overflow-x-hidden">
      {/* 1. MODERN BÖLÜNMÜŞ HERO */}
      <section className="relative pt-8 pb-14 lg:pt-12 lg:pb-16">
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-terracotta/10 blur-3xl" />
        <div className="pointer-events-none absolute top-32 right-0 w-96 h-96 rounded-full bg-pine/5 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* SOL: Editorial Başlık & Modern Takvimli Arama Kartı */}
            <div className="lg:col-span-6 space-y-7 animate-fade-up relative z-20">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-hairline shadow-xs text-xs font-medium text-pine mb-5">
                  <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                  FMÇ Suites • Şehirde Sakin Bir Mola
                </span>

                <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold text-pine leading-[1.06]">
                  Kendinize ait,
                  <br />
                  <span className="italic font-normal text-terracotta">huzurlu</span> bir alan.
                </h1>

                <p className="mt-4 text-sage text-base max-w-lg leading-relaxed">
                  Konaklamanız için tarihlerinizi seçin, size en uygun odayı keşfedin. Ön rezervasyonunuzu ücretsiz oluşturun, ödemenizi konaklamanız sonunda güvenle tamamlayın.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearch();
                  resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="bg-white/95 backdrop-blur-md rounded-3xl border border-hairline/80 p-5 sm:p-6 shadow-xl shadow-pine/5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hairline/70">
                  <span className="text-xs font-semibold text-sage">Hızlı Planla</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'weekend', label: 'Bu Hafta Sonu' },
                      { id: '3nights', label: '3 Gece Kaçamağı' },
                      { id: '5nights', label: '5 Gece Tatil' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyQuickPreset(p.id)}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-linen text-pine hover:bg-terracotta hover:text-linen transition-all duration-200 cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <DateRangePicker
                  giris={giris}
                  cikis={cikis}
                  minDate={todayStr}
                  onChange={({ giris: yeniGiris, cikis: yeniCikis }) => {
                    setGiris(yeniGiris);
                    setCikis(yeniCikis);
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-7">
                    <label className="block text-xs font-medium text-sage mb-1.5">
                      Oda Kategorisi
                    </label>
                    <select
                      value={odaTipiId}
                      onChange={(e) => setOdaTipiId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/60 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                    >
                      <option value="">Tüm Oda Tipleri</option>
                      {odaTipleri.map((tip) => (
                        <option key={tip.id} value={tip.id}>
                          {tip.tipAdi} — {Number(tip.temelFiyat).toLocaleString('tr-TR')} ₺ / gece
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={searching}
                    className="sm:col-span-5 py-3 px-5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Search className="w-4 h-4" />
                    {searching ? 'Aranıyor...' : 'Odaları Keşfet'}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-5 text-xs text-sage pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-terracotta" />
                  Ön Ödemesiz Rezervasyon
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Coffee className="w-4 h-4 text-terracotta" />
                  Özel Kahvaltı & SPA
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wifi className="w-4 h-4 text-terracotta" />
                  Yüksek Hızlı Wi-Fi
                </span>
              </div>
            </div>

            {/* SAĞ: Ken Burns Efektli & Otomatik Geçişli Atmosfer Vitrini */}
            <div
              className="lg:col-span-6 space-y-3.5 relative z-10"
              onMouseEnter={() => setSlidePaused(true)}
              onMouseLeave={() => setSlidePaused(false)}
            >
              <div className="relative h-[400px] sm:h-[480px] rounded-[2rem] overflow-hidden shadow-2xl shadow-pine/15 border border-white/60">
                <img
                  key={slide.key}
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover animate-kenburns"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pine/85 via-pine/20 to-transparent" />

                {puanOzet && puanOzet.toplamYorum > 0 ? (
                  <a
                    href="#yorumlar"
                    className="absolute top-5 right-5 px-4 py-2.5 rounded-2xl bg-white/92 backdrop-blur-md shadow-lg border border-white/60 flex items-center gap-2.5 animate-float hover:scale-105 transition-transform"
                  >
                    <div className="w-8 h-8 rounded-full bg-terracotta/15 flex items-center justify-center">
                      <Star className="w-4 h-4 text-terracotta fill-terracotta" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-sm font-bold text-pine block">
                        {puanOzet.genelOrtalama} / 5.0
                      </span>
                      <span className="text-[10px] text-sage">
                        {puanOzet.toplamYorum} Değerlendirme • Oku
                      </span>
                    </div>
                  </a>
                ) : (
                  odaTipleri.length > 0 && (
                    <div className="absolute top-5 right-5 px-4 py-2.5 rounded-2xl bg-white/92 backdrop-blur-md shadow-lg border border-white/60 animate-float">
                      <span className="text-[10px] uppercase tracking-wider text-sage block">
                        Başlayan Fiyatlarla
                      </span>
                      <span className="text-base font-bold text-pine">
                        {Math.min(
                          ...odaTipleri.map((t) => Number(t.temelFiyat || 0))
                        ).toLocaleString('tr-TR')}{' '}
                        ₺<span className="text-xs font-normal text-sage"> / gece</span>
                      </span>
                    </div>
                  )
                )}

                <div className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-pine/80 backdrop-blur-md text-linen text-xs font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {musaitOdalar.length} Oda Müsait
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-linen">
                  <span className="inline-block px-3 py-1 rounded-full bg-terracotta/90 text-[11px] font-semibold mb-2.5">
                    {slide.tag}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-semibold">{slide.title}</h2>
                  <p className="text-sm text-linen/85 mt-1 max-w-md">{slide.subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {SHOWCASE_SLIDES.map((s, idx) => {
                  const isActive = activeSlide === idx;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`relative overflow-hidden p-3 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'bg-pine text-linen border-pine shadow-md'
                          : 'bg-white text-pine border-hairline hover:border-terracotta/60'
                      }`}
                    >
                      <span className="text-[10px] opacity-65 block">0{idx + 1}</span>
                      <span className="text-xs font-semibold truncate block mt-0.5">{s.key}</span>
                      {isActive && !slidePaused && (
                        <span
                          key={`bar-${activeSlide}`}
                          className="absolute bottom-0 left-0 h-1 bg-terracotta animate-progress"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AKAN DENEYİM ŞERİDİ */}
      <div className="bg-pine text-linen/90 py-4 border-y border-pine-light overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs sm:text-sm tracking-wide">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-8 whitespace-nowrap">
              <span className="font-medium">{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. MÜSAİT ODALAR & ETKİLEŞİMLİ FİLTRE + KARŞILAŞTIRMA + SAYFALAMA */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              {giris} — {cikis} ({nightsCount()} Gece)
            </span>
            <h2 className="text-3xl sm:text-4xl text-pine font-semibold mt-1">
              Müsait Odalarımız{' '}
              <span className="text-xl text-sage font-normal">({gosterilenOdalar.length})</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-white border border-hairline rounded-full p-1">
              <button
                type="button"
                onClick={() => {
                  setKatFiltre('hepsi');
                  setOdaPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  katFiltre === 'hepsi' ? 'bg-pine text-linen' : 'text-sage hover:text-pine'
                }`}
              >
                Tümü
              </button>
              {mevcutKatlar.map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => {
                    setKatFiltre(String(kat));
                    setOdaPage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    String(katFiltre) === String(kat)
                      ? 'bg-pine text-linen'
                      : 'text-sage hover:text-pine'
                  }`}
                >
                  {kat}. Kat
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSadeceFavoriler((prev) => !prev);
                setOdaPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                sadeceFavoriler
                  ? 'bg-terracotta text-linen border-terracotta'
                  : 'bg-white text-pine border-hairline hover:border-terracotta'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${sadeceFavoriler ? 'fill-linen' : 'text-terracotta'}`} />
              Favoriler ({favoriler.length})
            </button>

            <div className="flex items-center gap-1.5 bg-white border border-hairline rounded-full px-3.5 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-terracotta" />
              <select
                value={siralama}
                onChange={(e) => {
                  setSiralama(e.target.value);
                  setOdaPage(1);
                }}
                className="text-xs font-medium text-pine bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="fiyat_artan">Fiyat: Artan</option>
                <option value="fiyat_azalan">Fiyat: Azalan</option>
                <option value="kapasite">Kapasite: Yüksek</option>
                <option value="oda_no">Oda Numarası</option>
              </select>
            </div>

            <div className="flex items-center bg-white border border-hairline rounded-full p-1">
              <button
                type="button"
                onClick={() => setGorunum('grid')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  gorunum === 'grid' ? 'bg-pine text-linen' : 'text-sage'
                }`}
                aria-label="Kart görünümü"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGorunum('list')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  gorunum === 'list' ? 'bg-pine text-linen' : 'text-sage'
                }`}
                aria-label="Liste görünümü"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {searching ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 rounded-3xl bg-stone animate-pulse" />
              ))}
            </div>
          ) : gosterilenOdalar.length === 0 && searchedOnce ? (
            <div className="bg-white rounded-3xl border border-hairline p-14 text-center">
              <p className="font-serif text-2xl text-pine">Aradığınız kriterlerde müsait oda bulunamadı</p>
              <p className="text-sm text-sage mt-1.5">
                Tarih aralığını, kat seçimini veya favori filtresini değiştirerek tekrar göz atabilirsiniz.
              </p>
            </div>
          ) : gorunum === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {pagedOdalar.map((oda) => {
                const isFav = favoriler.includes(oda.oda_id);
                const isCompared = compareIds.includes(oda.oda_id);
                const katPuan = puanOzet?.kategoriler?.[oda.tip_adi];
                return (
                  <article
                    key={oda.oda_id}
                    className={`group bg-white rounded-3xl border overflow-hidden shadow-xs hover:shadow-2xl hover:shadow-pine/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col ${
                      isCompared ? 'border-terracotta ring-2 ring-terracotta/25' : 'border-hairline/80'
                    }`}
                  >
                    <div
                      onClick={() => setPreviewRoom(oda)}
                      className="relative h-56 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={getRoomImage(oda.tip_adi)}
                        alt={`${oda.tip_adi} #${oda.oda_numarasi}`}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-pine/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-pine text-xs font-semibold shadow-xs">
                        {oda.tip_adi} • #{oda.oda_numarasi}
                      </span>

                      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => toggleCompare(oda.oda_id, e)}
                          className={`w-9 h-9 rounded-full backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-110 transition-all cursor-pointer ${
                            isCompared
                              ? 'bg-terracotta text-linen'
                              : 'bg-white/90 text-pine/70 hover:text-terracotta'
                          }`}
                          title={isCompared ? 'Karşılaştırmadan çıkar' : 'Yan yana karşılaştır'}
                          aria-label="Karşılaştır"
                        >
                          <Scale className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleFavori(oda.oda_id, e)}
                          className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-110 transition-transform cursor-pointer"
                          aria-label="Favorilere ekle"
                        >
                          <Heart
                            className={`w-4 h-4 transition-colors ${
                              isFav ? 'text-terracotta fill-terracotta' : 'text-pine/70'
                            }`}
                          />
                        </button>
                      </div>

                      <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pine/85 text-linen text-[11px] font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        <Eye className="w-3 h-3" />
                        Hızlı İncele
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xl font-semibold text-pine">
                            {oda.tip_adi} — Oda {oda.oda_numarasi}
                          </h3>
                          {katPuan && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-terracotta/15 text-terracotta text-xs font-semibold shrink-0">
                              <Star className="w-3 h-3 fill-terracotta" />
                              {katPuan.ortalama}
                              <span className="opacity-75 font-normal">({katPuan.adet})</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-sage mt-2.5">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-terracotta" />
                            Maks. {oda.kapasite} Kişi
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-terracotta" />
                            {oda.kat}. Kat
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-hairline/70 flex items-end justify-between">
                        <div>
                          <span className="text-[11px] text-sage block">
                            {nightsCount()} gece tahmini
                          </span>
                          <span className="text-xl font-bold text-pine">
                            {(Number(oda.temel_fiyat) * nightsCount()).toLocaleString('tr-TR')} ₺
                          </span>
                          <span className="text-[11px] text-sage block">
                            {Number(oda.temel_fiyat).toLocaleString('tr-TR')} ₺ / gece
                          </span>
                        </div>

                        <button
                          onClick={() => openBookingModal(oda)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-all duration-300 cursor-pointer"
                        >
                          Ayırt
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-hairline divide-y divide-hairline overflow-hidden shadow-xs">
              {pagedOdalar.map((oda) => {
                const isFav = favoriler.includes(oda.oda_id);
                const isCompared = compareIds.includes(oda.oda_id);
                const katPuan = puanOzet?.kategoriler?.[oda.tip_adi];
                return (
                  <div
                    key={oda.oda_id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-linen/60 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={getRoomImage(oda.tip_adi)}
                        alt={oda.tip_adi}
                        onClick={() => setPreviewRoom(oda)}
                        className="w-24 h-20 rounded-2xl object-cover cursor-pointer shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-semibold text-pine">
                            {oda.tip_adi} — Oda {oda.oda_numarasi}
                          </h3>
                          {katPuan && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-terracotta/15 text-terracotta text-[11px] font-semibold">
                              <Star className="w-3 h-3 fill-terracotta" />
                              {katPuan.ortalama}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => toggleCompare(oda.oda_id, e)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer ${
                              isCompared
                                ? 'bg-terracotta text-linen border-terracotta'
                                : 'border-hairline text-sage hover:text-pine'
                            }`}
                          >
                            {isCompared ? 'Kıyaslanıyor' : 'Karşılaştır'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => toggleFavori(oda.oda_id, e)}
                            className="cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isFav ? 'text-terracotta fill-terracotta' : 'text-sage'
                              }`}
                            />
                          </button>
                        </div>
                        <p className="text-xs text-sage mt-1">
                          {oda.kat}. Kat • Maks. {oda.kapasite} Kişi •{' '}
                          {Number(oda.temel_fiyat).toLocaleString('tr-TR')} ₺ / gece
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="text-right">
                        <span className="text-lg font-bold text-pine block">
                          {(Number(oda.temel_fiyat) * nightsCount()).toLocaleString('tr-TR')} ₺
                        </span>
                        <span className="text-[11px] text-sage">{nightsCount()} gece toplam</span>
                      </div>
                      <button
                        onClick={() => openBookingModal(oda)}
                        className="px-5 py-2.5 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                      >
                        Rezervasyon Yap
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Müsait Odalar Sayfalama */}
          {!searching && gosterilenOdalar.length > ROOMS_PER_PAGE && (
            <div className="bg-white rounded-2xl border border-hairline overflow-hidden shadow-xs">
              <Pagination
                currentPage={odaPage}
                totalItems={gosterilenOdalar.length}
                pageSize={ROOMS_PER_PAGE}
                onPageChange={(page) => {
                  setOdaPage(page);
                  resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* 4. ETKİLEŞİMLİ KONAKLAMA & DENEYİM PLANLAYICI */}
      {odaTipleri.length > 0 && (
        <section id="planlayici" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 scroll-mt-24">
          <div className="relative bg-pine text-linen rounded-[2.5rem] p-7 sm:p-12 overflow-hidden shadow-2xl shadow-pine/20">
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-terracotta/20 blur-3xl" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-terracotta">
                    <Calculator className="w-3.5 h-3.5" />
                    Tatilini Tasarla
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-semibold mt-1">
                    Konaklama & Deneyim Planlayıcı
                  </h2>
                  <p className="text-sm text-linen/75 mt-2 max-w-xl">
                    Oda kategorinizi, kalacağınız gece sayısını ve eklemek istediğiniz otel deneyimlerimizi seçin; tahmini bütçenizi anında görün.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-linen/75 block mb-1.5">Oda Kategorisi</label>
                    <select
                      value={simTipId}
                      onChange={(e) => setSimTipId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-pine-light border border-linen/15 text-linen text-sm focus:outline-none focus:border-terracotta"
                    >
                      {odaTipleri.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.tipAdi} ({Number(t.temelFiyat).toLocaleString('tr-TR')} ₺ / gece)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-pine-light/60 rounded-xl p-3.5 border border-linen/10">
                    <div className="flex justify-between text-xs text-linen/80 mb-2">
                      <span>Konaklama Süresi</span>
                      <span className="text-terracotta font-semibold">{simGece} Gece</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={14}
                      value={simGece}
                      onChange={(e) => setSimGece(Number(e.target.value))}
                      className="w-full accent-terracotta cursor-pointer"
                    />
                  </div>
                </div>

                {ekHizmetler.length > 0 && (
                  <div>
                    <span className="text-xs text-linen/75 block mb-2.5">
                      Konaklamanıza ekleyebileceğiniz ayrıcalıklar:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ekHizmetler.map((h) => {
                        const checked = simHizmetIds.includes(h.id);
                        return (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => toggleSimHizmet(h.id)}
                            className={`p-3.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer ${
                              checked
                                ? 'bg-terracotta border-terracotta text-linen shadow-md scale-[1.01]'
                                : 'bg-pine-light/50 border-linen/15 text-linen/90 hover:border-linen/40'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                                  checked
                                    ? 'bg-linen text-terracotta border-linen'
                                    : 'border-linen/35'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <span className="text-xs font-medium truncate">
                                {h.hizmetAdi || h.ad}
                              </span>
                            </div>
                            <span className="text-xs font-semibold shrink-0">
                              +{Number(h.birimFiyat).toLocaleString('tr-TR')} ₺
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-linen text-pine rounded-3xl p-7 space-y-5 shadow-xl">
                <div className="flex items-center justify-between border-b border-hairline pb-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sage">
                    Tahmini Konaklama Özeti
                  </span>
                  <Sparkles className="w-4 h-4 text-terracotta" />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-sage">
                      {simSonuc.tipAdi} × {simGece} Gece
                    </span>
                    <span className="font-semibold">
                      {simSonuc.odaToplam.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage">Seçili Deneyimler ({simHizmetIds.length})</span>
                    <span className="font-semibold">
                      {simSonuc.hizmetToplam.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-hairline flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase text-sage">Tahmini Toplam</span>
                  <span className="font-serif text-3xl font-bold text-pine">
                    {simSonuc.genelToplam.toLocaleString('tr-TR')} ₺
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOdaTipiId(simTipId);
                    handleSearch(giris, cikis, simTipId);
                    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="w-full py-3.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Bu Kategoride Müsait Odaları Gör
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. HAKKIMIZDA BÖLÜMÜ */}
      <section id="hakkimizda" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white rounded-[2.5rem] border border-hairline p-7 sm:p-12 shadow-xs">
          <div className="lg:col-span-5 relative h-72 sm:h-96 rounded-3xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85"
              alt="FMÇ Suites Mimarisi"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pine/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 text-linen">
              <span className="text-xs uppercase tracking-widest text-linen/80">Trabzon</span>
              <p className="font-serif text-xl font-semibold">FMÇ Suites</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                Hakkımızda
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-pine mt-1">
                Sadelik ve Özenli Misafirperverlik
              </h2>
              <p className="text-sm sm:text-base text-sage mt-3 leading-relaxed">
                FMÇ Suites, kalabalık ve karmaşık otel alışkanlıklarının aksine dinginlik, doğal malzemeler ve kişisel ilgi odağıyla tasarlandı. İster kısa bir iş seyahati ister uzun bir tatil için gelin; her detayı önceden düşünülmüş odalarımızda kendinizi evinizde hissedersiniz.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-hairline">
              <div>
                <span className="font-serif text-3xl font-bold text-pine block">
                  {odaTipleri.length}
                </span>
                <span className="text-xs text-sage">Farklı Oda Kategorisi</span>
              </div>
              <div>
                <span className="font-serif text-3xl font-bold text-pine block">
                  {ekHizmetler.length}
                </span>
                <span className="text-xs text-sage">Ek Hizmet & Olanak</span>
              </div>
              <div>
                <span className="font-serif text-3xl font-bold text-pine block">7/24</span>
                <span className="text-xs text-sage">Resepsiyon Desteği</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. MİSAFİR DEĞERLENDİRMELERİ + SAYFALAMA */}
      <section id="yorumlar" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Gerçek Konaklama Deneyimleri
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-pine mt-1">
              Misafir Değerlendirmeleri
            </h2>
            {puanOzet && puanOzet.toplamYorum > 0 && (
              <div className="flex items-center gap-2.5 mt-2.5">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(puanOzet.genelOrtalama)
                          ? 'text-terracotta fill-terracotta'
                          : 'text-hairline'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-pine">{puanOzet.genelOrtalama} / 5.0</span>
                <span className="text-xs text-sage">
                  ({puanOzet.toplamYorum} doğrulanmış konaklama)
                </span>
              </div>
            )}
          </div>

          {yorumKategorileri.length > 0 && (
            <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-full border border-hairline w-fit">
              <button
                type="button"
                onClick={() => {
                  setYorumFiltre('hepsi');
                  setYorumPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  yorumFiltre === 'hepsi' ? 'bg-pine text-linen' : 'text-sage hover:text-pine'
                }`}
              >
                Tümü ({yorumlar.length})
              </button>
              {yorumKategorileri.map((tip) => (
                <button
                  key={tip}
                  type="button"
                  onClick={() => {
                    setYorumFiltre(tip);
                    setYorumPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    yorumFiltre === tip ? 'bg-pine text-linen' : 'text-sage hover:text-pine'
                  }`}
                >
                  {tip}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtrelenmisYorumlar.length === 0 ? (
          <div className="bg-white rounded-3xl border border-hairline p-12 text-center space-y-2">
            <Quote className="w-8 h-8 text-terracotta/60 mx-auto" />
            <p className="font-serif text-xl text-pine">Henüz paylaşılan değerlendirme bulunmuyor</p>
            <p className="text-sm text-sage">
              Konaklamanızı tamamladıktan sonra hesabınızdan odanızı puanlayıp yorumunuzu paylaşabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagedYorumlar.map((y) => (
                <article
                  key={y.id}
                  className="bg-white rounded-3xl border border-hairline p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= y.puan ? 'text-terracotta fill-terracotta' : 'text-hairline'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="px-3 py-1 rounded-full bg-linen border border-hairline text-[11px] font-semibold text-pine">
                        {y.odaTipi} • #{y.odaNumarasi}
                      </span>
                    </div>

                    <p className="text-sm text-pine/80 leading-relaxed">
                      {y.yorum && y.yorum.trim().length > 0
                        ? `“${y.yorum}”`
                        : 'Konaklama deneyimi yıldızla değerlendirildi.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-hairline/70 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-pine text-linen font-semibold flex items-center justify-center uppercase">
                        {(y.misafir || 'M')[0]}
                      </span>
                      <div>
                        <span className="font-semibold text-pine block">{y.misafir}</span>
                        <span className="text-[10px] text-sage">Doğrulanmış Misafir</span>
                      </div>
                    </div>
                    <span className="text-sage">
                      {y.tarih
                        ? new Date(y.tarih).toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : ''}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {filtrelenmisYorumlar.length > REVIEWS_PER_PAGE && (
              <div className="bg-white rounded-2xl border border-hairline overflow-hidden shadow-xs">
                <Pagination
                  currentPage={yorumPage}
                  totalItems={filtrelenmisYorumlar.length}
                  pageSize={REVIEWS_PER_PAGE}
                  onPageChange={setYorumPage}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* 7. SIKÇA SORULAN SORULAR */}
      <section id="sss" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 scroll-mt-24">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Merak Edilenler
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold text-pine mt-1">
            Sıkça Sorulan Sorular
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-hairline overflow-hidden transition-shadow hover:shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-semibold text-pine text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-terracotta shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-sage leading-relaxed border-t border-hairline/60 pt-3.5">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* YÜZEN KARŞILAŞTIRMA ÇUBUĞU */}
      {compareRooms.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl bg-pine text-linen rounded-full px-5 py-3 shadow-2xl border border-linen/15 flex items-center justify-between gap-4 animate-fade-up">
          <div className="flex items-center gap-2.5 min-w-0">
            <Scale className="w-4 h-4 text-terracotta shrink-0" />
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {compareRooms.map((r) => (
                <span
                  key={r.oda_id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pine-light text-xs font-medium whitespace-nowrap"
                >
                  #{r.oda_numarasi} {r.tip_adi}
                  <button
                    type="button"
                    onClick={() => toggleCompare(r.oda_id)}
                    className="hover:text-terracotta cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-linen/70 hover:text-white cursor-pointer"
            >
              Temizle
            </button>
            <button
              type="button"
              disabled={compareRooms.length < 2}
              onClick={() => setCompareModalOpen(true)}
              className="px-4 py-1.5 rounded-full bg-terracotta text-linen text-xs font-semibold hover:bg-terracotta-dark disabled:opacity-50 cursor-pointer"
            >
              Karşılaştır ({compareRooms.length}/3)
            </button>
          </div>
        </div>
      )}

      {/* YUKARI ÇIK BUTONU */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-30 w-12 h-12 rounded-full bg-pine text-linen shadow-xl hover:bg-terracotta hover:-translate-y-1 transition-all flex items-center justify-center cursor-pointer"
          aria-label="Yukarı çık"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* YAN YANA ODA KARŞILAŞTIRMA MODALI */}
      {compareModalOpen && compareRooms.length >= 2 && (
        <div
          onClick={() => setCompareModalOpen(false)}
          className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full border border-hairline shadow-2xl overflow-hidden my-8 animate-fade-up"
          >
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-terracotta" />
                <div>
                  <h3 className="text-lg text-linen font-semibold">Oda Karşılaştırma</h3>
                  <p className="text-xs text-linen/70">
                    {giris} → {cikis} ({nightsCount()} Gece)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCompareModalOpen(false)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-hairline">
                    <th className="py-3 pr-4 text-xs uppercase text-sage w-40">Özellik</th>
                    {compareRooms.map((r) => (
                      <th key={r.oda_id} className="py-3 px-3 min-w-[180px]">
                        <img
                          src={getRoomImage(r.tip_adi)}
                          alt={r.tip_adi}
                          className="w-full h-28 object-cover rounded-2xl mb-2.5"
                        />
                        <span className="font-serif text-base font-semibold text-pine block">
                          {r.tip_adi}
                        </span>
                        <span className="text-xs text-sage font-normal">Oda #{r.oda_numarasi}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  <tr>
                    <td className="py-3.5 pr-4 text-xs font-semibold uppercase text-sage">Gecelik Fiyat</td>
                    {compareRooms.map((r) => (
                      <td key={r.oda_id} className="py-3.5 px-3 font-bold text-pine">
                        {Number(r.temel_fiyat).toLocaleString('tr-TR')} ₺
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs font-semibold uppercase text-sage">
                      {nightsCount()} Gece Toplam
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.oda_id} className="py-3.5 px-3 font-bold text-terracotta text-base">
                        {(Number(r.temel_fiyat) * nightsCount()).toLocaleString('tr-TR')} ₺
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs font-semibold uppercase text-sage">Kapasite</td>
                    {compareRooms.map((r) => (
                      <td key={r.oda_id} className="py-3.5 px-3 text-pine">
                        Maks. {r.kapasite} Misafir
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs font-semibold uppercase text-sage">Kat</td>
                    {compareRooms.map((r) => (
                      <td key={r.oda_id} className="py-3.5 px-3 text-pine">
                        {r.kat}. Kat
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs font-semibold uppercase text-sage">Misafir Puanı</td>
                    {compareRooms.map((r) => {
                      const p = puanOzet?.kategoriler?.[r.tip_adi];
                      return (
                        <td key={r.oda_id} className="py-3.5 px-3">
                          {p ? (
                            <span className="inline-flex items-center gap-1 text-terracotta font-semibold">
                              <Star className="w-3.5 h-3.5 fill-terracotta" />
                              {p.ortalama} / 5 ({p.adet})
                            </span>
                          ) : (
                            <span className="text-xs text-sage">Henüz puanlanmadı</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4" />
                    {compareRooms.map((r) => (
                      <td key={r.oda_id} className="py-4 px-3">
                        <button
                          type="button"
                          onClick={() => openBookingModal(r)}
                          className="w-full py-2.5 px-4 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                        >
                          Bu Odayı Ayırt
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* HIZLI İNCELEME (QUICK-VIEW) MODALI */}
      {previewRoom && (
        <div
          onClick={() => setPreviewRoom(null)}
          className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-hairline animate-fade-up my-8"
          >
            <div className="relative h-60">
              <img
                src={getRoomImage(previewRoom.tip_adi)}
                alt={previewRoom.tip_adi}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setPreviewRoom(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-pine flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="absolute bottom-4 left-5 px-3.5 py-1 rounded-full bg-pine/85 text-linen text-xs font-medium">
                {previewRoom.tip_adi} • Oda #{previewRoom.oda_numarasi}
              </span>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-semibold text-pine">
                    {previewRoom.tip_adi} — Oda {previewRoom.oda_numarasi}
                  </h3>
                  <p className="text-sm text-sage mt-1">
                    {previewRoom.kat}. Kat • Maksimum {previewRoom.kapasite} Misafir
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-pine block">
                    {Number(previewRoom.temel_fiyat).toLocaleString('tr-TR')} ₺
                  </span>
                  <span className="text-xs text-sage">gecelik</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs text-pine">
                <div className="p-3 rounded-2xl bg-linen text-center">Ücretsiz Wi-Fi</div>
                <div className="p-3 rounded-2xl bg-linen text-center">Klima & Minibar</div>
                <div className="p-3 rounded-2xl bg-linen text-center">7/24 Oda Servisi</div>
              </div>

              {previewRoomYorumlari.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-hairline">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sage block">
                    Bu Kategorideki Misafir Yorumları ({previewRoomYorumlari.length})
                  </span>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {previewRoomYorumlari.map((y) => (
                      <div key={y.id} className="p-3 rounded-2xl bg-linen border border-hairline/70 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-pine">{y.misafir}</span>
                          <span className="inline-flex items-center gap-0.5 text-terracotta font-semibold">
                            <Star className="w-3 h-3 fill-terracotta" />
                            {y.puan}/5
                          </span>
                        </div>
                        {y.yorum && <p className="text-sage">{y.yorum}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewRoom(null)}
                  className="flex-1 py-3 rounded-full border border-hairline text-sm font-medium text-pine hover:bg-linen cursor-pointer"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => openBookingModal(previewRoom)}
                  className="flex-1 py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Bu Odayı Ayırt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REZERVASYON ONAY MODALI */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-hairline overflow-hidden shadow-2xl animate-fade-up">
            <div className="bg-pine px-6 py-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Rezervasyonunuzu Tamamlayın</h3>
                <p className="text-xs text-terracotta">
                  {selectedRoom.tip_adi} • Oda #{selectedRoom.oda_numarasi}
                </p>
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReservation} className="p-6 space-y-4">
              <div className="bg-linen rounded-2xl p-4 text-sm space-y-2 border border-hairline/70">
                <div className="flex justify-between">
                  <span className="text-sage">Tarih Aralığı:</span>
                  <span className="font-medium text-pine">
                    {giris} → {cikis}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sage">Süre:</span>
                  <span className="font-medium text-pine">{nightsCount()} Gece</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-hairline">
                  <span className="text-sage">Tahmini Konaklama Tutarı:</span>
                  <span className="font-bold text-pine">
                    {(Number(selectedRoom.temel_fiyat) * nightsCount()).toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-stone/70 text-xs text-pine">
                <Info className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span>
                  Ön rezervasyon ücretsizdir. Kesin fatura sezon tarifesi ve ek hizmetlerle birlikte otelden çıkış sırasında tahsil edilir.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1.5">
                  Misafir Sayısı (Maks. {selectedRoom.kapasite})
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedRoom.kapasite}
                  required
                  value={kisiSayisi}
                  onChange={(e) => setKisiSayisi(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                />
              </div>

              {user?.rol !== 'misafir' && (
                <div>
                  <label className="block text-xs font-medium text-sage mb-1.5">
                    Misafir ID
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Örn: 1"
                    value={misafirId}
                    onChange={(e) => setMisafirId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 focus:bg-white focus:border-terracotta focus:outline-none text-sm"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  className="flex-1 py-3 rounded-full border border-hairline text-pine text-sm font-medium hover:bg-linen cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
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