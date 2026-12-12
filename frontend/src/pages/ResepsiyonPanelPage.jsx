import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  KeyRound,
  Sparkles,
  Users,
  BedDouble,
  CheckCircle2,
  XCircle,
  Plus,
  CreditCard,
  Banknote,
  Receipt,
  Search,
  RefreshCw,
  AlertTriangle,
  X,
  LogIn,
  LogOut,
  Pencil,
  FileText,
  CalendarPlus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const ODA_DURUM_STIL = {
  bos: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', border: 'border-emerald-200', label: 'Boş' },
  dolu: { badge: 'bg-rose-100 text-rose-800 border-rose-200', border: 'border-rose-200', label: 'Dolu' },
  temizlikte: { badge: 'bg-amber-100 text-amber-800 border-amber-200', border: 'border-amber-200', label: 'Temizlikte' },
  bakimda: { badge: 'bg-slate-200 text-slate-700 border-slate-300', border: 'border-slate-300', label: 'Bakımda' },
};

const REZ_DURUM_STIL = {
  beklemede: 'bg-amber-100 text-amber-800 border-amber-200',
  onayli: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  iptal: 'bg-rose-100 text-rose-800 border-rose-200',
  tamamlandi: 'bg-slate-100 text-slate-700 border-slate-200',
};

const MENU_ITEMS = [
  { id: 'genel', label: 'Genel Bakış & Odalar', icon: LayoutDashboard },
  { id: 'rezervasyonlar', label: 'Rezervasyonlar & Check-in', icon: CalendarCheck },
  { id: 'konaklamalar', label: 'Aktif Konaklamalar', icon: KeyRound },
  { id: 'temizlik', label: 'Temizlik Takibi', icon: Sparkles },
  { id: 'misafirler', label: 'Misafirler', icon: Users },
];

const PAGE_SIZE = 15;
const formatDate = (date) => date.toISOString().split('T')[0];

export default function ResepsiyonPanelPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('genel');
  const [loading, setLoading] = useState(true);

  // Ana Veriler
  const [odalar, setOdalar] = useState([]);
  const [bugunListe, setBugunListe] = useState([]);
  const [odaTemizlikView, setOdaTemizlikView] = useState([]);
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [aktifKonaklamalar, setAktifKonaklamalar] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [bekleyenTemizlik, setBekleyenTemizlik] = useState([]);
  const [katGorevlileri, setKatGorevlileri] = useState([]);
  const [misafirler, setMisafirler] = useState([]);

  // Filtreler ve Sayfalama
  const [rezFiltre, setRezFiltre] = useState('hepsi');
  const [rezArama, setRezArama] = useState('');
  const [rezPage, setRezPage] = useState(1);
  const [misafirArama, setMisafirArama] = useState('');
  const [misafirPage, setMisafirPage] = useState(1);

  // Resepsiyon İçi Yeni Rezervasyon Modalı
  const todayStr = formatDate(new Date());
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 2);
  const [yeniRezModalOpen, setYeniRezModalOpen] = useState(false);
  const [yeniRezForm, setYeniRezForm] = useState({
    misafirId: '',
    girisTarihi: todayStr,
    cikisTarihi: formatDate(nextDay),
    odaId: '',
    kisiSayisi: 1,
  });
  const [modalMusaitOdalar, setModalMusaitOdalar] = useState([]);
  const [modalOdaLoading, setModalOdaLoading] = useState(false);

  // Ek Hizmet Modal
  const [ekHizmetModalKonaklama, setEkHizmetModalKonaklama] = useState(null);
  const [seciliEkHizmetId, setSeciliEkHizmetId] = useState('');
  const [ekHizmetAdet, setEkHizmetAdet] = useState(1);

  // Folio (Harcama & Ödeme Detayı) Modal
  const [folioKonaklama, setFolioKonaklama] = useState(null);
  const [folioHizmetler, setFolioHizmetler] = useState([]);
  const [folioOdemeler, setFolioOdemeler] = useState([]);
  const [folioTutar, setFolioTutar] = useState(null);
  const [folioLoading, setFolioLoading] = useState(false);

  // Check-out Modal
  const [checkOutKonaklama, setCheckOutKonaklama] = useState(null);
  const [tutarDetay, setTutarDetay] = useState(null);
  const [tutarLoading, setTutarLoading] = useState(false);
  const [odemeTuru, setOdemeTuru] = useState('nakit');
  const [hataSimulasyonu, setHataSimulasyonu] = useState(false);
  const [kartBilgisi, setKartBilgisi] = useState({
    kartSahibi: '',
    kartNumarasi: '',
    sonKullanmaAy: '',
    sonKullanmaYil: '',
    cvc: '',
  });
  const [checkOutSubmitting, setCheckOutSubmitting] = useState(false);

  // Yeni Temizlik Görevi Formu
  const [temizlikOdaId, setTemizlikOdaId] = useState('');
  const [temizlikPersonelId, setTemizlikPersonelId] = useState('');

  // Misafir Ekle / Düzenle Modal
  const [misafirModalOpen, setMisafirModalOpen] = useState(false);
  const [duzenlenenMisafirId, setDuzenlenenMisafirId] = useState(null);
  const [misafirForm, setMisafirForm] = useState({
    ad: '',
    soyad: '',
    tcPasaport: '',
    telefon: '',
    eposta: '',
    dogumTarihi: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [
        odaRes,
        bugunRes,
        odaTemizlikRes,
        rezRes,
        aktifRes,
        hizmetRes,
        temizlikRes,
        gorevliRes,
        misafirRes,
      ] = await Promise.all([
        api.get('/odalar'),
        api.get('/resepsiyon/bugunku-giris-cikislar'),
        api.get('/resepsiyon/oda-durum-temizlik'),
        api.get('/rezervasyonlar'),
        api.get('/konaklamalar/aktif'),
        api.get('/ek-hizmetler'),
        api.get('/temizlik/bekleyenler'),
        api.get('/personeller/kat-gorevlileri'),
        api.get('/misafirler'),
      ]);

      setOdalar(odaRes.data || []);
      setBugunListe(bugunRes.data || []);
      setOdaTemizlikView(odaTemizlikRes.data || []);
      setRezervasyonlar(rezRes.data || []);
      setAktifKonaklamalar(aktifRes.data || []);
      setEkHizmetler(hizmetRes.data || []);
      setBekleyenTemizlik(temizlikRes.data || []);
      setKatGorevlileri(gorevliRes.data || []);
      setMisafirler(misafirRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resepsiyon verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // --- AKSİYONLAR ---

  const handleOdaDurumDegistir = async (odaId, yeniDurum) => {
    try {
      await api.patch(`/odalar/${odaId}/durum`, null, { params: { durum: yeniDurum } });
      toast.success('Oda durumu güncellendi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oda durumu güncellenemedi.');
    }
  };

  const handleRezDurumGuncelle = async (id, durum) => {
    try {
      await api.patch(`/rezervasyonlar/${id}/durum`, null, { params: { durum } });
      toast.success(`Rezervasyon #${id} → ${durum}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rezervasyon durumu güncellenemedi.');
    }
  };

  const handleCheckIn = async (rezervasyonId) => {
    try {
      await api.post('/konaklamalar/check-in', { rezervasyonId });
      toast.success(`Rezervasyon #${rezervasyonId} için Check-in tamamlandı.`);
      loadAll();
      setActiveTab('konaklamalar');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in başarısız.');
    }
  };

  // Resepsiyon İçi Rezervasyon Modalı Müsait Oda Sorgusu
  const fetchModalMusaitOdalar = async (giris, cikis) => {
    if (!giris || !cikis || cikis <= giris) {
      setModalMusaitOdalar([]);
      return;
    }
    setModalOdaLoading(true);
    try {
      const { data } = await api.get('/odalar/musait', { params: { giris, cikis } });
      setModalMusaitOdalar(data || []);
    } catch {
      setModalMusaitOdalar([]);
    } finally {
      setModalOdaLoading(false);
    }
  };

  const openYeniRezModal = () => {
    setYeniRezModalOpen(true);
    fetchModalMusaitOdalar(yeniRezForm.girisTarihi, yeniRezForm.cikisTarihi);
  };

  const handleYeniRezSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/rezervasyonlar', {
        misafirId: Number(yeniRezForm.misafirId),
        odaId: Number(yeniRezForm.odaId),
        girisTarihi: yeniRezForm.girisTarihi,
        cikisTarihi: yeniRezForm.cikisTarihi,
        kisiSayisi: Number(yeniRezForm.kisiSayisi),
      });
      toast.success(`Rezervasyon #${data.id} onaylı olarak oluşturuldu.`);
      setYeniRezModalOpen(false);
      setYeniRezForm((prev) => ({ ...prev, misafirId: '', odaId: '', kisiSayisi: 1 }));
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rezervasyon oluşturulamadı.');
    }
  };

  const handleEkHizmetSubmit = async (e) => {
    e.preventDefault();
    if (!seciliEkHizmetId) {
      toast.error('Lütfen bir ek hizmet seçin.');
      return;
    }
    try {
      await api.post(`/konaklamalar/${ekHizmetModalKonaklama.id}/ek-hizmet`, {
        ekHizmetId: Number(seciliEkHizmetId),
        adet: Number(ekHizmetAdet),
      });
      toast.success('Ek hizmet konaklamaya işlendi.');
      setEkHizmetModalKonaklama(null);
      setSeciliEkHizmetId('');
      setEkHizmetAdet(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ek hizmet eklenemedi.');
    }
  };

  const openFolioModal = async (konaklama) => {
    setFolioKonaklama(konaklama);
    setFolioLoading(true);
    try {
      const [hizRes, odemeRes, tutarRes] = await Promise.all([
        api.get(`/odemeler/konaklama/${konaklama.id}/hizmetler`),
        api.get(`/odemeler/konaklama/${konaklama.id}`),
        api.get(`/konaklamalar/${konaklama.id}/tutar`),
      ]);
      setFolioHizmetler(hizRes.data || []);
      setFolioOdemeler(odemeRes.data || []);
      setFolioTutar(Array.isArray(tutarRes.data) ? tutarRes.data[0] : tutarRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Folio detayları alınamadı.');
    } finally {
      setFolioLoading(false);
    }
  };

  const openCheckOutModal = async (konaklama) => {
    setCheckOutKonaklama(konaklama);
    setOdemeTuru('nakit');
    setHataSimulasyonu(false);
    setTutarDetay(null);
    setTutarLoading(true);
    try {
      const { data } = await api.get(`/konaklamalar/${konaklama.id}/tutar`);
      const detay = Array.isArray(data) ? data[0] : data;
      setTutarDetay(detay);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Fatura tutarı hesaplanamadı.');
    } finally {
      setTutarLoading(false);
    }
  };

  const handleCheckOutSubmit = async (e) => {
    e.preventDefault();
    setCheckOutSubmitting(true);
    try {
      const payload = {
        odemeTuru,
        hataSimulasyonu: user?.rol === 'yonetici' ? hataSimulasyonu : false,
      };
      if (odemeTuru === 'kart') {
        payload.kartBilgisi = kartBilgisi;
      }

      const { data } = await api.post(`/konaklamalar/${checkOutKonaklama.id}/check-out`, payload);
      toast.success(
        `Check-out tamamlandı! Tahsil edilen: ${Number(data.odenenTutar || 0).toLocaleString('tr-TR')} ₺`
      );
      setCheckOutKonaklama(null);
      setKartBilgisi({ kartSahibi: '', kartNumarasi: '', sonKullanmaAy: '', sonKullanmaYil: '', cvc: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out / ödeme işlemi başarısız (ROLLBACK).');
    } finally {
      setCheckOutSubmitting(false);
    }
  };

  const handleTemizlikAta = async (e) => {
    e.preventDefault();
    if (!temizlikOdaId || !temizlikPersonelId) {
      toast.error('Oda ve kat görevlisi seçmelisiniz.');
      return;
    }
    try {
      await api.post('/temizlik', {
        odaId: Number(temizlikOdaId),
        personelId: Number(temizlikPersonelId),
      });
      toast.success('Temizlik görevi atandı.');
      setTemizlikOdaId('');
      setTemizlikPersonelId('');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Temizlik görevi atanamadı.');
    }
  };

  const handleTemizlikTamamla = async (id) => {
    try {
      await api.patch(`/temizlik/${id}/tamamla`);
      toast.success('Temizlik tamamlandı, oda boş durumuna alındı.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Temizlik tamamlanamadı.');
    }
  };

  const openYeniMisafirModal = () => {
    setDuzenlenenMisafirId(null);
    setMisafirForm({ ad: '', soyad: '', tcPasaport: '', telefon: '', eposta: '', dogumTarihi: '' });
    setMisafirModalOpen(true);
  };

  const openDuzenleMisafirModal = (m) => {
    setDuzenlenenMisafirId(m.id);
    setMisafirForm({
      ad: m.ad || '',
      soyad: m.soyad || '',
      tcPasaport: m.tcPasaport || '',
      telefon: m.telefon || '',
      eposta: m.eposta || m.ePosta || '',
      dogumTarihi: m.dogumTarihi || '',
    });
    setMisafirModalOpen(true);
  };

  const handleMisafirSubmit = async (e) => {
    e.preventDefault();
    try {
      if (duzenlenenMisafirId) {
        await api.put(`/misafirler/${duzenlenenMisafirId}`, misafirForm);
        toast.success('Misafir bilgileri güncellendi.');
      } else {
        await api.post('/misafirler', misafirForm);
        toast.success('Yeni misafir kaydedildi.');
      }
      setMisafirModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Misafir kaydedilemedi.');
    }
  };

  // Hesaplamalar & Filtreler
  const odaSayac = {
    bos: odalar.filter((o) => o.durum === 'bos').length,
    dolu: odalar.filter((o) => o.durum === 'dolu').length,
    temizlikte: odalar.filter((o) => o.durum === 'temizlikte').length,
    bakimda: odalar.filter((o) => o.durum === 'bakimda').length,
  };

  const filtrelenmisRezervasyonlar = rezervasyonlar
    .filter((r) => rezFiltre === 'hepsi' || r.durum === rezFiltre)
    .filter((r) => {
      if (!rezArama.trim()) return true;
      const q = rezArama.toLowerCase();
      const adSoyad = `${r.misafir?.ad || ''} ${r.misafir?.soyad || ''}`.toLowerCase();
      const odaNo = String(r.oda?.odaNumarasi || '');
      return adSoyad.includes(q) || odaNo.includes(q) || String(r.id).includes(q);
    })
    .sort((a, b) => b.id - a.id);

  const pagedRezervasyonlar = filtrelenmisRezervasyonlar.slice(
    (rezPage - 1) * PAGE_SIZE,
    rezPage * PAGE_SIZE
  );

  const filtrelenmisMisafirler = misafirler.filter((m) => {
    if (!misafirArama.trim()) return true;
    const q = misafirArama.toLowerCase();
    const mail = (m.eposta || m.ePosta || '').toLowerCase();
    return (
      `${m.ad} ${m.soyad}`.toLowerCase().includes(q) ||
      (m.tcPasaport || '').toLowerCase().includes(q) ||
      mail.includes(q)
    );
  });

  const pagedMisafirler = filtrelenmisMisafirler.slice(
    (misafirPage - 1) * PAGE_SIZE,
    misafirPage * PAGE_SIZE
  );

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-ivory flex flex-col lg:flex-row">
      {/* SOL MENÜ */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-cream p-4 lg:p-5 shrink-0">
        <div className="mb-5 px-2 hidden lg:block">
          <span className="text-[11px] uppercase tracking-[0.2em] text-gold-dark font-semibold">
            Operasyon Merkezi
          </span>
          <h2 className="text-xl text-navy font-semibold mt-0.5">Resepsiyon</h2>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy text-ivory shadow-sm'
                    : 'text-navy/75 hover:bg-cream/60 hover:text-navy'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-gold' : 'text-navy/50'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={openYeniRezModal}
          className="hidden lg:flex mt-5 w-full items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gold text-navy text-xs font-semibold hover:bg-gold-dark hover:text-white transition-colors cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          Hızlı Rezervasyon Aç
        </button>

        <button
          onClick={loadAll}
          disabled={loading}
          className="hidden lg:flex mt-2.5 w-full items-center justify-center gap-2 px-3 py-2 rounded-xl border border-cream text-xs font-medium text-navy/70 hover:bg-ivory cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Verileri Yenile
        </button>
      </aside>

      {/* ANA İÇERİK */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-cream/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* 1. SEKME: GENEL BAKIŞ & ODALAR */}
            {activeTab === 'genel' && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                      Günlük Resepsiyon Özeti
                    </h1>
                    <p className="text-sm text-navy/60 mt-0.5">
                      Oda durumları, bugünkü giriş/çıkış hareketleri ve aktif konaklamalar
                    </p>
                  </div>
                  <button
                    onClick={openYeniRezModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 text-gold" />
                    Yeni Rezervasyon
                  </button>
                </div>

                {/* KPI Kartları */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase text-emerald-700">Boş Odalar</span>
                    <p className="text-3xl font-bold text-navy mt-1">{odaSayac.bos}</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase text-rose-700">Dolu Odalar</span>
                    <p className="text-3xl font-bold text-navy mt-1">{odaSayac.dolu}</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase text-amber-700">Temizlikte</span>
                    <p className="text-3xl font-bold text-navy mt-1">{odaSayac.temizlikte}</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-cream p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase text-slate-600">Bakımda</span>
                    <p className="text-3xl font-bold text-navy mt-1">{odaSayac.bakimda}</p>
                  </div>
                </div>

                {/* Bugünkü Giriş/Çıkışlar (MySQL View 1) */}
                <section className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-cream flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-navy">
                      Bugünkü Giriş & Çıkışlar ({bugunListe.length})
                    </h2>
                    <span className="text-xs text-navy/50">vw_bugunku_giris_cikislar</span>
                  </div>
                  {bugunListe.length === 0 ? (
                    <div className="p-8 text-center text-sm text-navy/60">
                      Bugün için planlanmış giriş veya çıkış kaydı bulunmuyor.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                          <tr>
                            {Object.keys(bugunListe[0]).map((col) => (
                              <th key={col} className="px-4 py-3 whitespace-nowrap">
                                {col.replace(/_/g, ' ')}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-cream">
                          {bugunListe.map((row, idx) => (
                            <tr key={idx} className="hover:bg-ivory/40">
                              {Object.values(row).map((val, cIdx) => (
                                <td key={cIdx} className="px-4 py-3 whitespace-nowrap">
                                  {val !== null && val !== undefined ? String(val) : '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                {/* Oda Durum Matrisi */}
                <section>
                  <h2 className="text-xl font-semibold text-navy mb-4">
                    Tüm Odalar ({odalar.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {odalar.map((oda) => {
                      const stil = ODA_DURUM_STIL[oda.durum] || ODA_DURUM_STIL.bos;
                      return (
                        <div
                          key={oda.id}
                          className={`bg-white rounded-2xl border ${stil.border} p-4 shadow-sm flex flex-col justify-between gap-3`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <BedDouble className="w-4 h-4 text-gold-dark" />
                                <span className="font-bold text-navy">Oda {oda.odaNumarasi}</span>
                              </div>
                              <p className="text-xs text-navy/60 mt-0.5">
                                {oda.odaTipi?.tipAdi} • {oda.kat}. Kat
                              </p>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${stil.badge}`}>
                              {stil.label}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-cream">
                            <select
                              value={oda.durum}
                              onChange={(e) => handleOdaDurumDegistir(oda.id, e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-navy/15 bg-ivory/60 focus:outline-none focus:border-gold cursor-pointer"
                            >
                              <option value="bos">Durum: Boş</option>
                              <option value="dolu">Durum: Dolu</option>
                              <option value="temizlikte">Durum: Temizlikte</option>
                              <option value="bakimda">Durum: Bakımda</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* 2. SEKME: REZERVASYONLAR & CHECK-IN */}
            {activeTab === 'rezervasyonlar' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                    Rezervasyonlar ({filtrelenmisRezervasyonlar.length})
                  </h1>

                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Misafir, oda veya #ID ara..."
                        value={rezArama}
                        onChange={(e) => {
                          setRezArama(e.target.value);
                          setRezPage(1);
                        }}
                        className="pl-9 pr-3 py-2 rounded-xl border border-navy/15 bg-white text-sm focus:outline-none focus:border-gold"
                      />
                    </div>
                    <select
                      value={rezFiltre}
                      onChange={(e) => {
                        setRezFiltre(e.target.value);
                        setRezPage(1);
                      }}
                      className="px-3 py-2 rounded-xl border border-navy/15 bg-white text-sm focus:outline-none focus:border-gold"
                    >
                      <option value="hepsi">Tüm Durumlar</option>
                      <option value="beklemede">Beklemede</option>
                      <option value="onayli">Onaylı</option>
                      <option value="tamamlandi">Tamamlandı</option>
                      <option value="iptal">İptal</option>
                    </select>
                    <button
                      onClick={openYeniRezModal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-gold" />
                      Yeni
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3.5">#</th>
                          <th className="px-4 py-3.5">Misafir</th>
                          <th className="px-4 py-3.5">Oda</th>
                          <th className="px-4 py-3.5">Tarihler</th>
                          <th className="px-4 py-3.5">Kişi</th>
                          <th className="px-4 py-3.5">Durum</th>
                          <th className="px-4 py-3.5 text-right">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {pagedRezervasyonlar.map((rez) => (
                          <tr key={rez.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium">#{rez.id}</td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-navy">
                                {rez.misafir?.ad} {rez.misafir?.soyad}
                              </div>
                              <div className="text-xs text-navy/55">{rez.misafir?.telefon}</div>
                            </td>
                            <td className="px-4 py-3">
                              Oda {rez.oda?.odaNumarasi}
                              <span className="block text-xs text-navy/55">{rez.oda?.odaTipi?.tipAdi}</span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {rez.girisTarihi} → {rez.cikisTarihi}
                            </td>
                            <td className="px-4 py-3">{rez.kisiSayisi}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                                  REZ_DURUM_STIL[rez.durum] || 'bg-slate-100'
                                }`}
                              >
                                {rez.durum}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {rez.durum === 'beklemede' && (
                                  <button
                                    onClick={() => handleRezDurumGuncelle(rez.id, 'onayli')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Onayla
                                  </button>
                                )}
                                {rez.durum === 'onayli' && (
                                  <button
                                    onClick={() => handleCheckIn(rez.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy text-ivory text-xs font-medium hover:bg-navy-light cursor-pointer"
                                  >
                                    <LogIn className="w-3.5 h-3.5 text-gold" />
                                    Check-in
                                  </button>
                                )}
                                {(rez.durum === 'beklemede' || rez.durum === 'onayli') && (
                                  <button
                                    onClick={() => handleRezDurumGuncelle(rez.id, 'iptal')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-medium hover:bg-rose-50 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    İptal
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={rezPage}
                    totalItems={filtrelenmisRezervasyonlar.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setRezPage}
                  />
                </div>
              </div>
            )}

            {/* 3. SEKME: AKTİF KONAKLAMALAR, FOLIO, EK HİZMET & CHECK-OUT */}
            {activeTab === 'konaklamalar' && (
              <div className="space-y-5">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Aktif Konaklamalar ({aktifKonaklamalar.length})
                </h1>

                {aktifKonaklamalar.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-cream p-10 text-center text-navy/60">
                    Şu an otelde aktif konaklama bulunmuyor. Onaylı bir rezervasyondan Check-in yapabilirsiniz.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {aktifKonaklamalar.map((k) => (
                      <div
                        key={k.id}
                        className="bg-white rounded-2xl border border-cream p-5 shadow-sm flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-xs font-semibold uppercase text-gold-dark">
                              Konaklama #{k.id}
                            </span>
                            <h3 className="text-xl font-semibold text-navy mt-0.5">
                              {k.rezervasyon?.misafir?.ad} {k.rezervasyon?.misafir?.soyad}
                            </h3>
                            <p className="text-sm text-navy/65 mt-1">
                              Oda {k.rezervasyon?.oda?.odaNumarasi} ({k.rezervasyon?.oda?.odaTipi?.tipAdi})
                            </p>
                            <p className="text-xs text-navy/55 mt-1">
                              Giriş:{' '}
                              {k.gercekGirisZamani
                                ? new Date(k.gercekGirisZamani).toLocaleString('tr-TR')
                                : '-'}{' '}
                              • Planlanan Çıkış: {k.rezervasyon?.cikisTarihi}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                            Konaklıyor
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-cream">
                          <button
                            onClick={() => openFolioModal(k)}
                            className="py-2 px-2.5 rounded-xl border border-cream bg-ivory text-navy text-xs font-semibold hover:bg-cream flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-gold-dark" />
                            Folio
                          </button>
                          <button
                            onClick={() => setEkHizmetModalKonaklama(k)}
                            className="py-2 px-2.5 rounded-xl border border-navy/20 text-navy text-xs font-semibold hover:bg-ivory flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-gold-dark" />
                            Ek Hizmet
                          </button>
                          <button
                            onClick={() => openCheckOutModal(k)}
                            className="py-2 px-2.5 rounded-xl bg-navy text-ivory text-xs font-semibold hover:bg-navy-light flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5 text-gold" />
                            Check-out
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. SEKME: TEMİZLİK TAKİBİ + 2. MYSQL VIEW */}
            {activeTab === 'temizlik' && (
              <div className="space-y-6">
                <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                  Temizlik Görevleri ve Oda Temizlik Raporu
                </h1>

                {/* Yeni Görev Atama */}
                <form
                  onSubmit={handleTemizlikAta}
                  className="bg-white rounded-2xl border border-cream p-5 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                      Oda Seçin
                    </label>
                    <select
                      required
                      value={temizlikOdaId}
                      onChange={(e) => setTemizlikOdaId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    >
                      <option value="">Oda seçiniz...</option>
                      {odalar.map((o) => (
                        <option key={o.id} value={o.id}>
                          Oda {o.odaNumarasi} ({o.durum})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                      Kat Görevlisi
                    </label>
                    <select
                      required
                      value={temizlikPersonelId}
                      onChange={(e) => setTemizlikPersonelId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                    >
                      <option value="">Görevli seçiniz...</option>
                      {katGorevlileri.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.ad} {p.soyad}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                  >
                    Görev Ata
                  </button>
                </form>

                {/* Bekleyen Temizlikler */}
                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-cream font-semibold text-navy">
                    Bekleyen Temizlikler ({bekleyenTemizlik.length})
                  </div>
                  {bekleyenTemizlik.length === 0 ? (
                    <div className="p-8 text-center text-sm text-navy/60">
                      Bekleyen temizlik görevi bulunmuyor.
                    </div>
                  ) : (
                    <div className="divide-y divide-cream">
                      {bekleyenTemizlik.map((t) => (
                        <div
                          key={t.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <span className="font-semibold text-navy">Oda {t.oda?.odaNumarasi}</span>{' '}
                            <span className="text-xs text-navy/60">
                              • Görevli: {t.personel?.ad} {t.personel?.soyad}
                            </span>
                            <p className="text-xs text-navy/50 mt-0.5">
                              Kayıt #{t.id} • Durum: {t.durum}
                            </p>
                          </div>
                          <button
                            onClick={() => handleTemizlikTamamla(t.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Temizliği Tamamla (Odayı Boşalt)
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Oda Durum ve Son Temizlik Özeti (MySQL View 2) */}
                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-cream flex items-center justify-between">
                    <span className="font-semibold text-navy">
                      Oda Durum ve Son Temizlik Özeti ({odaTemizlikView.length})
                    </span>
                    <span className="text-xs text-navy/50">vw_oda_durum_ve_son_temizlik</span>
                  </div>
                  {odaTemizlikView.length === 0 ? (
                    <div className="p-8 text-center text-sm text-navy/60">Kayıt bulunamadı.</div>
                  ) : (
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-ivory text-navy/70 uppercase border-b border-cream sticky top-0">
                          <tr>
                            {Object.keys(odaTemizlikView[0]).map((col) => (
                              <th key={col} className="px-4 py-3 whitespace-nowrap">
                                {col.replace(/_/g, ' ')}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-cream">
                          {odaTemizlikView.map((row, idx) => (
                            <tr key={idx} className="hover:bg-ivory/40">
                              {Object.values(row).map((val, cIdx) => (
                                <td key={cIdx} className="px-4 py-2.5 whitespace-nowrap">
                                  {val !== null && val !== undefined ? String(val) : '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 5. SEKME: MİSAFİRLER */}
            {activeTab === 'misafirler' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h1 className="text-2xl sm:text-3xl text-navy font-semibold">
                    Misafir Kayıtları ({filtrelenmisMisafirler.length})
                  </h1>

                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Ad, TC veya e-posta ara..."
                        value={misafirArama}
                        onChange={(e) => {
                          setMisafirArama(e.target.value);
                          setMisafirPage(1);
                        }}
                        className="pl-9 pr-3 py-2 rounded-xl border border-navy/15 bg-white text-sm focus:outline-none focus:border-gold"
                      />
                    </div>
                    <button
                      onClick={openYeniMisafirModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-gold" />
                      Yeni Misafir
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                        <tr>
                          <th className="px-4 py-3.5">ID</th>
                          <th className="px-4 py-3.5">Ad Soyad</th>
                          <th className="px-4 py-3.5">TC / Pasaport</th>
                          <th className="px-4 py-3.5">Telefon</th>
                          <th className="px-4 py-3.5">E-Posta</th>
                          <th className="px-4 py-3.5 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream">
                        {pagedMisafirler.map((m) => (
                          <tr key={m.id} className="hover:bg-ivory/40">
                            <td className="px-4 py-3 font-medium">#{m.id}</td>
                            <td className="px-4 py-3 font-medium text-navy">
                              {m.ad} {m.soyad}
                            </td>
                            <td className="px-4 py-3">{m.tcPasaport}</td>
                            <td className="px-4 py-3">{m.telefon}</td>
                            <td className="px-4 py-3">{m.eposta || m.ePosta}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openDuzenleMisafirModal(m)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-navy/15 text-navy text-xs font-medium hover:bg-cream cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5 text-gold-dark" />
                                Düzenle
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={misafirPage}
                    totalItems={filtrelenmisMisafirler.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setMisafirPage}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* MODAL 0: RESEPSİYON İÇİ HIZLI REZERVASYON */}
      {yeniRezModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-cream overflow-hidden">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg text-ivory font-semibold">Resepsiyon Yeni Rezervasyon</h3>
              <button
                onClick={() => setYeniRezModalOpen(false)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleYeniRezSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Misafir Seçin
                </label>
                <select
                  required
                  value={yeniRezForm.misafirId}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, misafirId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                >
                  <option value="">Misafir seçiniz...</option>
                  {misafirler.map((m) => (
                    <option key={m.id} value={m.id}>
                      #{m.id} — {m.ad} {m.soyad} ({m.tcPasaport})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                    Giriş Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={yeniRezForm.girisTarihi}
                    onChange={(e) => {
                      const val = e.target.value;
                      setYeniRezForm((prev) => ({ ...prev, girisTarihi: val, odaId: '' }));
                      fetchModalMusaitOdalar(val, yeniRezForm.cikisTarihi);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                    Çıkış Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={yeniRezForm.cikisTarihi}
                    onChange={(e) => {
                      const val = e.target.value;
                      setYeniRezForm((prev) => ({ ...prev, cikisTarihi: val, odaId: '' }));
                      fetchModalMusaitOdalar(yeniRezForm.girisTarihi, val);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Müsait Oda ({modalOdaLoading ? 'Sorgulanıyor...' : `${modalMusaitOdalar.length} oda`})
                </label>
                <select
                  required
                  value={yeniRezForm.odaId}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, odaId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                >
                  <option value="">Müsait oda seçiniz...</option>
                  {modalMusaitOdalar.map((o) => (
                    <option key={o.oda_id} value={o.oda_id}>
                      Oda {o.oda_numarasi} — {o.tip_adi} (Maks {o.kapasite} kişi • {Number(o.temel_fiyat).toLocaleString('tr-TR')} ₺)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Kişi Sayısı
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={yeniRezForm.kisiSayisi}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, kisiSayisi: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setYeniRezModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-navy/20 text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                >
                  Rezervasyon Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: FOLIO / HARCAMA DETAYI */}
      {folioKonaklama && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-cream overflow-hidden my-8">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-ivory font-semibold">Konaklama Folio / Harcama Detayı</h3>
                <p className="text-xs text-gold">
                  Konaklama #{folioKonaklama.id} • Oda {folioKonaklama.rezervasyon?.oda?.odaNumarasi}
                </p>
              </div>
              <button
                onClick={() => setFolioKonaklama(null)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {folioLoading ? (
                <div className="h-32 rounded-xl bg-cream/60 animate-pulse" />
              ) : (
                <>
                  {folioTutar && (
                    <div className="bg-ivory rounded-xl p-4 border border-cream space-y-1">
                      <div className="flex justify-between">
                        <span className="text-navy/65">Oda Tutarı ({folioTutar.gece_sayisi} gece):</span>
                        <span className="font-medium">{Number(folioTutar.oda_tutari || 0).toLocaleString('tr-TR')} ₺</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-navy/65">Ek Hizmetler Toplamı:</span>
                        <span className="font-medium">{Number(folioTutar.ek_hizmet_tutari || 0).toLocaleString('tr-TR')} ₺</span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-cream font-bold text-navy">
                        <span>Kalan Bakiye:</span>
                        <span>{Number(folioTutar.kalan_tutar || 0).toLocaleString('tr-TR')} ₺</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-navy/70 mb-2">
                      Alınan Ek Hizmetler ({folioHizmetler.length})
                    </h4>
                    {folioHizmetler.length === 0 ? (
                      <p className="text-xs text-navy/55">Henüz ek hizmet eklenmemiş.</p>
                    ) : (
                      <div className="divide-y divide-cream border border-cream rounded-xl overflow-hidden">
                        {folioHizmetler.map((fh) => (
                          <div key={fh.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-medium text-navy">{fh.ekHizmet?.hizmetAdi}</span>
                              <span className="text-navy/55 ml-2">x{fh.adet}</span>
                            </div>
                            <span className="font-semibold text-navy">
                              {(Number(fh.ekHizmet?.birimFiyat || 0) * Number(fh.adet || 1)).toLocaleString('tr-TR')} ₺
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-navy/70 mb-2">
                      Önceki Ödemeler ({folioOdemeler.length})
                    </h4>
                    {folioOdemeler.length === 0 ? (
                      <p className="text-xs text-navy/55">Henüz tahsilat kaydı yok.</p>
                    ) : (
                      <div className="divide-y divide-cream border border-cream rounded-xl overflow-hidden">
                        {folioOdemeler.map((od) => (
                          <div key={od.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                            <span className="capitalize">{od.odemeTuru}</span>
                            <span className="font-semibold text-emerald-700">
                              {Number(od.tutar || 0).toLocaleString('tr-TR')} ₺
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <button
                onClick={() => setFolioKonaklama(null)}
                className="w-full py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EK HİZMET EKLE */}
      {ekHizmetModalKonaklama && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-cream overflow-hidden">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-ivory font-semibold">Ek Hizmet İşle</h3>
                <p className="text-xs text-gold">
                  Oda {ekHizmetModalKonaklama.rezervasyon?.oda?.odaNumarasi} •{' '}
                  {ekHizmetModalKonaklama.rezervasyon?.misafir?.ad}{' '}
                  {ekHizmetModalKonaklama.rezervasyon?.misafir?.soyad}
                </p>
              </div>
              <button
                onClick={() => setEkHizmetModalKonaklama(null)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEkHizmetSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Hizmet Seçin
                </label>
                <select
                  required
                  value={seciliEkHizmetId}
                  onChange={(e) => setSeciliEkHizmetId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                >
                  <option value="">Seçiniz...</option>
                  {ekHizmetler.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.hizmetAdi} — {Number(h.birimFiyat).toLocaleString('tr-TR')} ₺
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-1">
                  Adet
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={ekHizmetAdet}
                  onChange={(e) => setEkHizmetAdet(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEkHizmetModalKonaklama(null)}
                  className="flex-1 py-2.5 rounded-xl border border-navy/20 text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                >
                  Hizmeti Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CHECK-OUT & ÖDEME */}
      {checkOutKonaklama && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-cream overflow-hidden my-8">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Receipt className="w-5 h-5 text-gold" />
                <div>
                  <h3 className="text-lg text-ivory font-semibold">Check-out & Fatura Tahsilatı</h3>
                  <p className="text-xs text-gold">
                    Konaklama #{checkOutKonaklama.id} • Oda {checkOutKonaklama.rezervasyon?.oda?.odaNumarasi}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCheckOutKonaklama(null)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckOutSubmit} className="p-6 space-y-5">
              {tutarLoading ? (
                <div className="h-28 rounded-xl bg-cream/60 animate-pulse" />
              ) : tutarDetay ? (
                <div className="bg-ivory rounded-xl p-4 border border-cream space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-navy/65">Konaklama ({tutarDetay.gece_sayisi} gece):</span>
                    <span className="font-medium">
                      {Number(tutarDetay.oda_tutari || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-navy/65">Ek Hizmetler:</span>
                    <span className="font-medium">
                      {Number(tutarDetay.ek_hizmet_tutari || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-navy/65">Önceden Ödenen:</span>
                    <span className="font-medium text-emerald-700">
                      -{Number(tutarDetay.odenen_tutar || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-cream text-base font-bold text-navy">
                    <span>Tahsil Edilecek Tutar:</span>
                    <span>{Number(tutarDetay.kalan_tutar || 0).toLocaleString('tr-TR')} ₺</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-rose-600">Tutar bilgisi alınamadı.</div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-navy/70 mb-2">
                  Ödeme Yöntemi
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOdemeTuru('nakit')}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer ${
                      odemeTuru === 'nakit'
                        ? 'bg-navy text-ivory border-navy'
                        : 'bg-white text-navy border-navy/15 hover:bg-ivory'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-gold" />
                    Nakit
                  </button>
                  <button
                    type="button"
                    onClick={() => setOdemeTuru('kart')}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer ${
                      odemeTuru === 'kart'
                        ? 'bg-navy text-ivory border-navy'
                        : 'bg-white text-navy border-navy/15 hover:bg-ivory'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-gold" />
                    Kredi Kartı (iyzico)
                  </button>
                </div>
              </div>

              {odemeTuru === 'kart' && (
                <div className="space-y-3 p-4 rounded-xl bg-ivory/70 border border-cream">
                  <input
                    type="text"
                    required
                    placeholder="Kart Üzerindeki Ad Soyad"
                    value={kartBilgisi.kartSahibi}
                    onChange={(e) => setKartBilgisi({ ...kartBilgisi, kartSahibi: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-navy/15 bg-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kart Numarası (16 Hane)"
                    maxLength={19}
                    value={kartBilgisi.kartNumarasi}
                    onChange={(e) => setKartBilgisi({ ...kartBilgisi, kartNumarasi: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-navy/15 bg-white text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Ay (12)"
                      maxLength={2}
                      value={kartBilgisi.sonKullanmaAy}
                      onChange={(e) => setKartBilgisi({ ...kartBilgisi, sonKullanmaAy: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-navy/15 bg-white text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Yıl (2030)"
                      maxLength={4}
                      value={kartBilgisi.sonKullanmaYil}
                      onChange={(e) => setKartBilgisi({ ...kartBilgisi, sonKullanmaYil: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-navy/15 bg-white text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="CVC"
                      maxLength={4}
                      value={kartBilgisi.cvc}
                      onChange={(e) => setKartBilgisi({ ...kartBilgisi, cvc: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-navy/15 bg-white text-sm"
                    />
                  </div>
                </div>
              )}

              {user?.rol === 'yonetici' && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hataSimulasyonu}
                    onChange={(e) => setHataSimulasyonu(e.target.checked)}
                    className="mt-1"
                  />
                  <span className="text-xs text-amber-900">
                    <strong className="flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Transaction ROLLBACK Testi (Hata Simülasyonu)
                    </strong>
                    İşaretlenirse check-out trigger&apos;ı çalıştıktan sonra hata fırlatılır ve tüm değişiklikler geri alınır.
                  </span>
                </label>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckOutKonaklama(null)}
                  className="flex-1 py-2.5 rounded-xl border border-navy/20 text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={checkOutSubmitting || tutarLoading}
                  className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-semibold hover:bg-navy-light disabled:opacity-60 cursor-pointer"
                >
                  {checkOutSubmitting ? 'İşleniyor...' : 'Ödemeyi Al & Çıkış Yap'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: MİSAFİR EKLE / DÜZENLE */}
      {misafirModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-cream overflow-hidden">
            <div className="bg-navy px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg text-ivory font-semibold">
                {duzenlenenMisafirId ? `Misafir Düzenle (#${duzenlenenMisafirId})` : 'Yeni Misafir Kaydı'}
              </h3>
              <button
                onClick={() => setMisafirModalOpen(false)}
                className="text-ivory/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleMisafirSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Ad"
                  value={misafirForm.ad}
                  onChange={(e) => setMisafirForm({ ...misafirForm, ad: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
                <input
                  required
                  placeholder="Soyad"
                  value={misafirForm.soyad}
                  onChange={(e) => setMisafirForm({ ...misafirForm, soyad: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
                <input
                  required
                  placeholder="TC / Pasaport No"
                  value={misafirForm.tcPasaport}
                  onChange={(e) => setMisafirForm({ ...misafirForm, tcPasaport: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
                <input
                  type="date"
                  required
                  value={misafirForm.dogumTarihi}
                  onChange={(e) => setMisafirForm({ ...misafirForm, dogumTarihi: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
                <input
                  required
                  placeholder="Telefon"
                  value={misafirForm.telefon}
                  onChange={(e) => setMisafirForm({ ...misafirForm, telefon: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="E-Posta"
                  value={misafirForm.eposta}
                  onChange={(e) => setMisafirForm({ ...misafirForm, eposta: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-navy/15 bg-ivory/50 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMisafirModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-navy/20 text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-navy text-ivory text-sm font-medium hover:bg-navy-light cursor-pointer"
                >
                  {duzenlenenMisafirId ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}