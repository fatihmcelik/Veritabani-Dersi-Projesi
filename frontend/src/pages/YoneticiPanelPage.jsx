import { useEffect, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  Tag,
  Users,
  Receipt,
  History,
  RefreshCw,
  Plus,
  Trash2,
  Pencil,
  TrendingUp,
  Percent,
  Banknote,
  CreditCard,
  CalendarDays,
  ChevronDown,
  Star,
  Printer,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Pagination from '../components/Pagination';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const MENU_ITEMS = [
  { id: 'raporlar', label: 'Gelir & Doluluk', icon: BarChart3 },
  { id: 'odalar', label: 'Oda Yönetimi', icon: BedDouble },
  { id: 'fiyatlar', label: 'Sezon & Hizmetler', icon: Tag },
  { id: 'personeller', label: 'Personel Ekibi', icon: Users },
  { id: 'odemeler', label: 'Tahsilat Geçmişi', icon: Receipt },
  { id: 'degerlendirmeler', label: 'Değerlendirmeler', icon: Star },
  { id: 'loglar', label: 'Denetim Geçmişi', icon: History },
];

const TABLO_ETIKET = {
  Rezervasyon: 'Rezervasyon Kaydı',
  Odeme: 'Tahsilat İşlemi',
};

const ISLEM_ETIKET = {
  INSERT: 'Yeni Kayıt Oluşturuldu',
  UPDATE: 'Kayıt Güncellendi',
  DELETE: 'Kayıt Silindi',
};

const PAGE_SIZE = 15;
const TABLE_PAGE_SIZE = 10;
const formatTL = (val) => `${Number(val || 0).toLocaleString('tr-TR')} ₺`;
const todayStr = new Date().toISOString().split('T')[0];

const escHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const downloadCsv = (filename, headers, rows) => {
  const escCsv = (cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escCsv).join(';'),
    ...rows.map((r) => r.map(escCsv).join(';')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function YoneticiPanelPage() {
  const [activeTab, setActiveTab] = useState('raporlar');
  const [loading, setLoading] = useState(true);

  const [yil, setYil] = useState(new Date().getFullYear());
  const [aylikRaporlar, setAylikRaporlar] = useState([]);
  const [raporLoading, setRaporLoading] = useState(false);

  const [odalar, setOdalar] = useState([]);
  const [odaTipleri, setOdaTipleri] = useState([]);
  const [sezonFiyatlari, setSezonFiyatlari] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [personeller, setPersoneller] = useState([]);
  const [odemeler, setOdemeler] = useState([]);
  const [degerlendirmeler, setDegerlendirmeler] = useState([]);
  const [puanOzet, setPuanOzet] = useState(null);
  const [loglar, setLoglar] = useState([]);
  const [logFiltre, setLogFiltre] = useState('hepsi');
  const [expandedLogId, setExpandedLogId] = useState(null);

  // Sayfalama State'leri
  const [odaPage, setOdaPage] = useState(1);
  const [sezonPage, setSezonPage] = useState(1);
  const [personelPage, setPersonelPage] = useState(1);
  const [odemePage, setOdemePage] = useState(1);
  const [degPage, setDegPage] = useState(1);
  const [logPage, setLogPage] = useState(1);

  const [editOdaTipiId, setEditOdaTipiId] = useState(null);
  const [odaTipiForm, setOdaTipiForm] = useState({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });

  const [editOdaId, setEditOdaId] = useState(null);
  const [odaForm, setOdaForm] = useState({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });

  const [yeniSezon, setYeniSezon] = useState({
    odaTipiId: '',
    baslangicTarihi: '',
    bitisTarihi: '',
    gecelikFiyat: '',
  });

  const [editHizmetId, setEditHizmetId] = useState(null);
  const [hizmetForm, setHizmetForm] = useState({ hizmetAdi: '', birimFiyat: '' });

  const [editPersonelId, setEditPersonelId] = useState(null);
  const [personelForm, setPersonelForm] = useState({
    kullaniciAdi: '',
    sifre: '',
    ad: '',
    soyad: '',
    gorev: 'resepsiyonist',
    iseGirisTarihi: todayStr,
  });

  const loadRaporlar = async (seciliYil = yil) => {
    setRaporLoading(true);
    try {
      const promises = Array.from({ length: 12 }, (_, idx) =>
        api
          .get('/raporlar/aylik', { params: { yil: seciliYil, ay: idx + 1 } })
          .then((res) => {
            const raw = Array.isArray(res.data) ? res.data[0] : res.data;
            return {
              ayNo: idx + 1,
              ayAdi: AYLAR[idx],
              aktifOda: Number(raw?.aktif_oda_sayisi || 0),
              rezervasyonSayisi: Number(raw?.rezervasyon_sayisi || 0),
              dolulukOrani: Number(raw?.doluluk_orani_yuzde || 0),
              nakitGelir: Number(raw?.nakit_gelir || 0),
              kartGelir: Number(raw?.kart_gelir || 0),
              toplamGelir: Number(raw?.toplam_gelir || 0),
            };
          })
          .catch(() => ({
            ayNo: idx + 1,
            ayAdi: AYLAR[idx],
            aktifOda: 0,
            rezervasyonSayisi: 0,
            dolulukOrani: 0,
            nakitGelir: 0,
            kartGelir: 0,
            toplamGelir: 0,
          }))
      );
      setAylikRaporlar(await Promise.all(promises));
    } finally {
      setRaporLoading(false);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [
        odaRes,
        tipRes,
        sezonRes,
        hizmetRes,
        persRes,
        odemeRes,
        logRes,
        degRes,
        puanRes,
      ] = await Promise.all([
        api.get('/odalar'),
        api.get('/oda-tipleri'),
        api.get('/sezon-fiyatlari'),
        api.get('/ek-hizmetler'),
        api.get('/personeller'),
        api.get('/odemeler'),
        api.get('/loglar'),
        api.get('/degerlendirmeler/liste').catch(() => ({ data: [] })),
        api.get('/degerlendirmeler/ozet').catch(() => ({ data: null })),
      ]);

      setOdalar(odaRes.data || []);
      setOdaTipleri(tipRes.data || []);
      setSezonFiyatlari(sezonRes.data || []);
      setEkHizmetler(hizmetRes.data || []);
      setPersoneller(persRes.data || []);
      setOdemeler(odemeRes.data || []);
      setLoglar(logRes.data || []);
      setDegerlendirmeler(degRes.data || []);
      setPuanOzet(puanRes.data || null);
      await loadRaporlar(yil);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Yönetim verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleYilDegistir = (yeniYil) => {
    const numeric = Number(yeniYil);
    setYil(numeric);
    loadRaporlar(numeric);
  };

  const handleExportRaporCsv = () => {
    if (!aylikRaporlar.length) return;
    downloadCsv(
      `FMC_Suites_Gelir_Doluluk_${yil}.csv`,
      ['Ay', 'Yıl', 'Rezervasyon Sayısı', 'Doluluk (%)', 'Nakit Gelir (TL)', 'Kart Geliri (TL)', 'Toplam Gelir (TL)'],
      aylikRaporlar.map((r) => [
        r.ayAdi,
        yil,
        r.rezervasyonSayisi,
        r.dolulukOrani,
        r.nakitGelir,
        r.kartGelir,
        r.toplamGelir,
      ])
    );
    toast.success(`${yil} yılı gelir raporu CSV olarak indirildi.`);
  };

  const handleExportOdemelerCsv = () => {
    if (!odemeler.length) {
      toast.error('Dışa aktarılacak ödeme kaydı yok.');
      return;
    }
    downloadCsv(
      `FMC_Suites_Tahsilatlar_${todayStr}.csv`,
      ['Makbuz No', 'Oda No', 'Misafir', 'Ödeme Yöntemi', 'Tarih', 'Tutar (TL)'],
      odemeler.map((od) => [
        od.id,
        od.konaklama?.rezervasyon?.oda?.odaNumarasi || '-',
        `${od.konaklama?.rezervasyon?.misafir?.ad || ''} ${od.konaklama?.rezervasyon?.misafir?.soyad || ''}`.trim(),
        od.odemeTuru,
        od.tarih ? new Date(od.tarih).toLocaleString('tr-TR') : '-',
        od.tutar,
      ])
    );
    toast.success('Tahsilat geçmişi CSV olarak indirildi.');
  };

  const handleOdaTipiSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      tipAdi: odaTipiForm.tipAdi,
      kapasite: Number(odaTipiForm.kapasite),
      temelFiyat: Number(odaTipiForm.temelFiyat),
      aciklama: odaTipiForm.aciklama,
    };
    try {
      if (editOdaTipiId) {
        await api.put(`/oda-tipleri/${editOdaTipiId}`, payload);
        toast.success('Oda tipi güncellendi.');
      } else {
        await api.post('/oda-tipleri', payload);
        toast.success('Yeni oda tipi eklendi.');
      }
      setEditOdaTipiId(null);
      setOdaTipiForm({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oda tipi kaydedilemedi.');
    }
  };

  const handleOdaTipiSil = async (id) => {
    if (!window.confirm('Bu oda tipini silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/oda-tipleri/${id}`);
      toast.success('Oda tipi silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili odalar olduğu için silinemedi.');
    }
  };

  const handleOdaSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      odaNumarasi: Number(odaForm.odaNumarasi),
      kat: Number(odaForm.kat),
      odaTipiId: Number(odaForm.odaTipiId),
      durum: odaForm.durum,
    };
    try {
      if (editOdaId) {
        await api.put(`/odalar/${editOdaId}`, payload);
        toast.success('Oda güncellendi.');
      } else {
        await api.post('/odalar', payload);
        toast.success('Yeni oda eklendi.');
      }
      setEditOdaId(null);
      setOdaForm({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Oda kaydedilemedi.');
    }
  };

  const handleOdaSil = async (id) => {
    if (!window.confirm('Bu odayı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/odalar/${id}`);
      toast.success('Oda silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili kayıtlar nedeniyle oda silinemedi.');
    }
  };

  const handleSezonEkle = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sezon-fiyatlari', {
        odaTipiId: Number(yeniSezon.odaTipiId),
        baslangicTarihi: yeniSezon.baslangicTarihi,
        bitisTarihi: yeniSezon.bitisTarihi,
        gecelikFiyat: Number(yeniSezon.gecelikFiyat),
      });
      toast.success('Sezon fiyatı tanımlandı.');
      setYeniSezon({ odaTipiId: '', baslangicTarihi: '', bitisTarihi: '', gecelikFiyat: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sezon fiyatı eklenemedi.');
    }
  };

  const handleSezonSil = async (id) => {
    try {
      await api.delete(`/sezon-fiyatlari/${id}`);
      toast.success('Sezon fiyatı silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Silme işlemi başarısız.');
    }
  };

  const handleEkHizmetSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      hizmetAdi: hizmetForm.hizmetAdi,
      birimFiyat: Number(hizmetForm.birimFiyat),
    };
    try {
      if (editHizmetId) {
        await api.put(`/ek-hizmetler/${editHizmetId}`, payload);
        toast.success('Ek hizmet güncellendi.');
      } else {
        await api.post('/ek-hizmetler', payload);
        toast.success('Ek hizmet eklendi.');
      }
      setEditHizmetId(null);
      setHizmetForm({ hizmetAdi: '', birimFiyat: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ek hizmet kaydedilemedi.');
    }
  };

  const handleEkHizmetSil = async (id) => {
    try {
      await api.delete(`/ek-hizmetler/${id}`);
      toast.success('Ek hizmet silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Kullanımdaki ek hizmet silinemedi.');
    }
  };

  const handlePersonelSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPersonelId) {
        await api.put(`/personeller/${editPersonelId}`, {
          ad: personelForm.ad,
          soyad: personelForm.soyad,
          gorev: personelForm.gorev,
          iseGirisTarihi: personelForm.iseGirisTarihi,
        });
        toast.success('Personel bilgileri güncellendi.');
      } else {
        await api.post('/personeller', personelForm);
        toast.success('Personel ve kullanıcı hesabı oluşturuldu.');
      }
      setEditPersonelId(null);
      setPersonelForm({
        kullaniciAdi: '',
        sifre: '',
        ad: '',
        soyad: '',
        gorev: 'resepsiyonist',
        iseGirisTarihi: todayStr,
      });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Personel kaydedilemedi.');
    }
  };

  const handlePersonelSil = async (id) => {
    if (!window.confirm('Bu personeli silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/personeller/${id}`);
      toast.success('Personel silindi.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İlişkili işlemler nedeniyle personel silinemedi.');
    }
  };

  const handleDegerlendirmeSil = async (id) => {
    if (!window.confirm('Bu misafir değerlendirmesini kaldırmak istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/degerlendirmeler/${id}`);
      toast.success('Değerlendirme kaldırıldı.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Değerlendirme silinemedi.');
    }
  };

  const handlePrintMakbuz = (od) => {
    const win = window.open('', '_blank', 'width=720,height=780');
    if (!win) {
      toast.error('Yazdırma penceresi engellendi.');
      return;
    }
    const misafir = od.konaklama?.rezervasyon?.misafir;
    const oda = od.konaklama?.rezervasyon?.oda;
    const tarihStr = od.tarih ? new Date(od.tarih).toLocaleString('tr-TR') : '-';

    win.document.write(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>FMÇ Suites — Tahsilat Makbuzu #${escHtml(od.id)}</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #11241E; margin: 40px; }
    .card { border: 1.5px solid #11241E; border-radius: 16px; padding: 28px; max-width: 580px; margin: 0 auto; }
    .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E6DFD3; padding-bottom: 16px; margin-bottom: 20px; }
    .logo { background: #11241E; color: #FAF8F4; padding: 8px 12px; border-radius: 8px; font-weight: 700; display: inline-block; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px dashed #E6DFD3; font-size: 14px; }
    .amount { margin-top: 20px; background: #FAF8F4; border: 1px solid #E6DFD3; border-radius: 12px; padding: 16px; display: flex; justify-content: space-between; align-items: center; font-size: 18px; font-weight: 700; }
    .foot { margin-top: 24px; text-align: center; font-size: 11px; color: #62746D; }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div><span class="logo">FMÇ</span> <strong style="margin-left:8px;font-size:18px;">FMÇ Suites</strong></div>
      <div style="text-align:right;font-size:12px;color:#62746D;">
        <div><strong>TAHSİLAT MAKBUZU</strong></div>
        <div>Makbuz No: #${escHtml(od.id)}</div>
      </div>
    </div>
    <div class="row"><span>Misafir:</span><strong>${escHtml(misafir?.ad)} ${escHtml(misafir?.soyad)}</strong></div>
    <div class="row"><span>Oda:</span><strong>Oda ${escHtml(oda?.odaNumarasi)} (${escHtml(oda?.odaTipi?.tipAdi || '-')})</strong></div>
    <div class="row"><span>Konaklama Kodu:</span><strong>#${escHtml(od.konaklama?.id)}</strong></div>
    <div class="row"><span>Ödeme Yöntemi:</span><strong style="text-transform:uppercase;">${escHtml(od.odemeTuru)}</strong></div>
    <div class="row"><span>İşlem Tarihi:</span><strong>${escHtml(tarihStr)}</strong></div>
    <div class="amount">
      <span>Tahsil Edilen Tutar</span>
      <span>${Number(od.tutar || 0).toLocaleString('tr-TR')} ₺</span>
    </div>
    <div class="foot">FMÇ Suites • Sahil Yolu Cad. No: 42, Trabzon • rezervasyon@fmcsuites.com</div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const yillikToplamGelir = aylikRaporlar.reduce((s, r) => s + r.toplamGelir, 0);
  const yillikNakitGelir = aylikRaporlar.reduce((s, r) => s + r.nakitGelir, 0);
  const yillikKartGelir = aylikRaporlar.reduce((s, r) => s + r.kartGelir, 0);
  const yillikRezervasyon = aylikRaporlar.reduce((s, r) => s + r.rezervasyonSayisi, 0);
  const ortalamaDoluluk = aylikRaporlar.length
    ? (aylikRaporlar.reduce((s, r) => s + r.dolulukOrani, 0) / aylikRaporlar.length).toFixed(1)
    : '0.0';

  const odemeDagilimi = [
    { name: 'Kredi Kartı', value: yillikKartGelir },
    { name: 'Nakit', value: yillikNakitGelir },
  ];

  // Sayfalanmış Dilimler
  const pagedOdalar = odalar.slice((odaPage - 1) * TABLE_PAGE_SIZE, odaPage * TABLE_PAGE_SIZE);
  const pagedSezonlar = sezonFiyatlari.slice(
    (sezonPage - 1) * TABLE_PAGE_SIZE,
    sezonPage * TABLE_PAGE_SIZE
  );
  const pagedPersoneller = personeller.slice(
    (personelPage - 1) * TABLE_PAGE_SIZE,
    personelPage * TABLE_PAGE_SIZE
  );
  const pagedOdemeler = odemeler.slice((odemePage - 1) * PAGE_SIZE, odemePage * PAGE_SIZE);
  const pagedDegerlendirmeler = degerlendirmeler.slice((degPage - 1) * PAGE_SIZE, degPage * PAGE_SIZE);

  const filtrelenmisLoglar = loglar
    .filter((l) => logFiltre === 'hepsi' || l.tabloAdi === logFiltre)
    .sort((a, b) => b.id - a.id);
  const pagedLoglar = filtrelenmisLoglar.slice((logPage - 1) * PAGE_SIZE, logPage * PAGE_SIZE);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-linen flex flex-col lg:flex-row">
      {/* SOL NAVİGASYON */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-hairline p-4 lg:p-6 shrink-0">
        <div className="mb-6 hidden lg:block">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
            FMÇ Suites
          </span>
          <h2 className="text-xl text-pine font-semibold mt-0.5">Yönetim Merkezi</h2>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full lg:rounded-2xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-pine text-linen shadow-xs'
                    : 'text-pine/75 hover:bg-linen hover:text-pine'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-terracotta' : 'text-sage'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={loadAll}
          disabled={loading}
          className="hidden lg:flex mt-6 w-full items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-hairline text-xs font-medium text-sage hover:text-pine hover:bg-linen cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Verileri Yenile
        </button>
      </aside>

      {/* ANA İÇERİK */}
      <main className="flex-1 p-4 sm:p-6 lg:p-9 max-w-7xl w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-3xl bg-stone animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* 1. GELİR & DOLULUK ANALİZİ + CSV İNDİR */}
            {activeTab === 'raporlar' && (
              <div className="space-y-7">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                      Yıllık Performans & Gelir Analizi
                    </h1>
                    <p className="text-sm text-sage mt-0.5">
                      Otel doluluk oranları, rezervasyon hacmi ve tahsilat dağılımı
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportRaporCsv}
                      disabled={raporLoading || aylikRaporlar.length === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-hairline bg-white text-xs font-semibold text-pine hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-terracotta" />
                      Excel / CSV İndir
                    </button>

                    <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-full border border-hairline">
                      <CalendarDays className="w-4 h-4 text-terracotta" />
                      <select
                        value={yil}
                        onChange={(e) => handleYilDegistir(e.target.value)}
                        className="text-sm font-semibold text-pine bg-transparent focus:outline-none cursor-pointer"
                      >
                        {[2024, 2025, 2026, 2027].map((y) => (
                          <option key={y} value={y}>
                            {y} Yılı
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* KPI Kartları */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-sage">
                      <span>Toplam Gelir ({yil})</span>
                      <TrendingUp className="w-4 h-4 text-terracotta" />
                    </div>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-pine mt-2">
                      {formatTL(yillikToplamGelir)}
                    </p>
                    <p className="text-xs text-sage mt-1">{yillikRezervasyon} konaklama</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-sage">
                      <span>Kart Tahsilatı</span>
                      <CreditCard className="w-4 h-4 text-pine" />
                    </div>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-pine mt-2">
                      {formatTL(yillikKartGelir)}
                    </p>
                    <p className="text-xs text-sage mt-1">Online / POS ödemeleri</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-sage">
                      <span>Nakit Tahsilat</span>
                      <Banknote className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-pine mt-2">
                      {formatTL(yillikNakitGelir)}
                    </p>
                    <p className="text-xs text-sage mt-1">Resepsiyon nakit ödemeleri</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase text-sage">
                      <span>Ortalama Doluluk</span>
                      <Percent className="w-4 h-4 text-terracotta" />
                    </div>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-pine mt-2">
                      %{ortalamaDoluluk}
                    </p>
                    <p className="text-xs text-sage mt-1">{odalar.length} aktif oda kapasitesi</p>
                  </div>
                </div>

                {/* Grafikler */}
                {raporLoading ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="h-80 rounded-3xl bg-stone animate-pulse" />
                    <div className="h-80 rounded-3xl bg-stone animate-pulse" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white rounded-3xl border border-hairline p-6 shadow-xs">
                      <h2 className="text-lg font-semibold text-pine mb-1">
                        Aylık Gelir Dağılımı (Nakit / Kart)
                      </h2>
                      <p className="text-xs text-sage mb-5">{yil} yılı aylık tahsilat grafiği</p>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={aylikRaporlar}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                            <XAxis dataKey="ayAdi" tick={{ fontSize: 12, fill: '#11241E' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#11241E' }} />
                            <Tooltip formatter={(value) => formatTL(value)} />
                            <Legend />
                            <Bar dataKey="kartGelir" name="Kart Geliri" stackId="a" fill="#11241E" />
                            <Bar
                              dataKey="nakitGelir"
                              name="Nakit Gelir"
                              stackId="a"
                              fill="#D4653E"
                              radius={[8, 8, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-4 bg-white rounded-3xl border border-hairline p-6 shadow-xs flex flex-col justify-between">
                      <div>
                        <h2 className="text-lg font-semibold text-pine mb-1">Tahsilat Payı</h2>
                        <p className="text-xs text-sage mb-4">{yil} yılı ödeme türü oranı</p>
                      </div>
                      <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={odemeDagilimi}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={52}
                              outerRadius={78}
                              paddingAngle={4}
                            >
                              <Cell fill="#11241E" />
                              <Cell fill="#D4653E" />
                            </Pie>
                            <Tooltip formatter={(value) => formatTL(value)} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-12 bg-white rounded-3xl border border-hairline p-6 shadow-xs">
                      <h2 className="text-lg font-semibold text-pine mb-1">Aylık Doluluk Oranı (%)</h2>
                      <p className="text-xs text-sage mb-5">{yil} yılı kapasite kullanım trendi</p>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={aylikRaporlar}>
                            <defs>
                              <linearGradient id="terracottaFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#D4653E" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#D4653E" stopOpacity={0.04} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                            <XAxis dataKey="ayAdi" tick={{ fontSize: 12, fill: '#11241E' }} />
                            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#11241E' }} />
                            <Tooltip formatter={(value) => `%${value}`} />
                            <Area
                              type="monotone"
                              dataKey="dolulukOrani"
                              name="Doluluk Oranı"
                              stroke="#11241E"
                              strokeWidth={2.5}
                              fill="url(#terracottaFill)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                      <tr>
                        <th className="px-5 py-3.5">Ay</th>
                        <th className="px-5 py-3.5">Rezervasyon</th>
                        <th className="px-5 py-3.5">Doluluk (%)</th>
                        <th className="px-5 py-3.5">Nakit</th>
                        <th className="px-5 py-3.5">Kart</th>
                        <th className="px-5 py-3.5 text-right">Toplam Gelir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {aylikRaporlar.map((r) => (
                        <tr key={r.ayNo} className="hover:bg-linen/50">
                          <td className="px-5 py-3 font-semibold text-pine">
                            {r.ayAdi} {yil}
                          </td>
                          <td className="px-5 py-3">{r.rezervasyonSayisi}</td>
                          <td className="px-5 py-3 font-medium">%{r.dolulukOrani}</td>
                          <td className="px-5 py-3">{formatTL(r.nakitGelir)}</td>
                          <td className="px-5 py-3">{formatTL(r.kartGelir)}</td>
                          <td className="px-5 py-3 text-right font-bold text-pine">
                            {formatTL(r.toplamGelir)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. ODA YÖNETİMİ + SAYFALAMA */}
            {activeTab === 'odalar' && (
              <div className="space-y-8">
                <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                  Oda Kategorileri ve Odalar
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleOdaTipiSubmit}
                    className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-3.5 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-pine flex items-center gap-2">
                      {editOdaTipiId ? (
                        <Pencil className="w-4 h-4 text-terracotta" />
                      ) : (
                        <Plus className="w-4 h-4 text-terracotta" />
                      )}
                      {editOdaTipiId ? `Kategori Düzenle (#${editOdaTipiId})` : 'Yeni Oda Kategorisi'}
                    </h2>
                    <input
                      required
                      placeholder="Kategori Adı (örn. Teras Suit)"
                      value={odaTipiForm.tipAdi}
                      onChange={(e) => setOdaTipiForm({ ...odaTipiForm, tipAdi: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Kapasite"
                        value={odaTipiForm.kapasite}
                        onChange={(e) => setOdaTipiForm({ ...odaTipiForm, kapasite: e.target.value })}
                        className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        step="0.01"
                        required
                        placeholder="Gecelik Fiyat (₺)"
                        value={odaTipiForm.temelFiyat}
                        onChange={(e) => setOdaTipiForm({ ...odaTipiForm, temelFiyat: e.target.value })}
                        className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                    </div>
                    <input
                      placeholder="Açıklama (isteğe bağlı)"
                      value={odaTipiForm.aciklama}
                      onChange={(e) => setOdaTipiForm({ ...odaTipiForm, aciklama: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    />
                    <div className="flex gap-2 pt-1">
                      {editOdaTipiId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditOdaTipiId(null);
                            setOdaTipiForm({ tipAdi: '', kapasite: 2, temelFiyat: '', aciklama: '' });
                          }}
                          className="px-4 py-2.5 rounded-full border border-hairline text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                      >
                        {editOdaTipiId ? 'Güncelle' : 'Kategori Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-hairline shadow-xs overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                        <tr>
                          <th className="px-5 py-3.5">Kategori</th>
                          <th className="px-5 py-3.5">Kapasite</th>
                          <th className="px-5 py-3.5">Temel Fiyat</th>
                          <th className="px-5 py-3.5 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {odaTipleri.map((t) => (
                          <tr key={t.id} className="hover:bg-linen/50">
                            <td className="px-5 py-3.5 font-semibold text-pine">{t.tipAdi}</td>
                            <td className="px-5 py-3.5">{t.kapasite} Kişi</td>
                            <td className="px-5 py-3.5 font-semibold">{formatTL(t.temelFiyat)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditOdaTipiId(t.id);
                                    setOdaTipiForm({
                                      tipAdi: t.tipAdi || '',
                                      kapasite: t.kapasite || 2,
                                      temelFiyat: t.temelFiyat || '',
                                      aciklama: t.aciklama || '',
                                    });
                                  }}
                                  className="p-2 rounded-full text-pine hover:bg-linen cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4 text-terracotta" />
                                </button>
                                <button
                                  onClick={() => handleOdaTipiSil(t.id)}
                                  className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Odalar + Sayfalama */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleOdaSubmit}
                    className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-3.5 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-pine flex items-center gap-2">
                      {editOdaId ? (
                        <Pencil className="w-4 h-4 text-terracotta" />
                      ) : (
                        <Plus className="w-4 h-4 text-terracotta" />
                      )}
                      {editOdaId ? `Oda Düzenle (#${editOdaId})` : 'Yeni Oda Ekle'}
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        required
                        placeholder="Oda No (405)"
                        value={odaForm.odaNumarasi}
                        onChange={(e) => setOdaForm({ ...odaForm, odaNumarasi: e.target.value })}
                        className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Kat"
                        value={odaForm.kat}
                        onChange={(e) => setOdaForm({ ...odaForm, kat: e.target.value })}
                        className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                    </div>
                    <select
                      required
                      value={odaForm.odaTipiId}
                      onChange={(e) => setOdaForm({ ...odaForm, odaTipiId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    >
                      <option value="">Kategori Seçin...</option>
                      {odaTipleri.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.tipAdi}
                        </option>
                      ))}
                    </select>
                    <select
                      value={odaForm.durum}
                      onChange={(e) => setOdaForm({ ...odaForm, durum: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    >
                      <option value="bos">Durum: Müsait</option>
                      <option value="dolu">Durum: Dolu</option>
                      <option value="temizlikte">Durum: Temizlikte</option>
                      <option value="bakimda">Durum: Bakımda</option>
                    </select>
                    <div className="flex gap-2 pt-1">
                      {editOdaId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditOdaId(null);
                            setOdaForm({ odaNumarasi: '', kat: 1, odaTipiId: '', durum: 'bos' });
                          }}
                          className="px-4 py-2.5 rounded-full border border-hairline text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                      >
                        {editOdaId ? 'Güncelle' : 'Oda Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                          <tr>
                            <th className="px-5 py-3.5">Oda No</th>
                            <th className="px-5 py-3.5">Kat</th>
                            <th className="px-5 py-3.5">Kategori</th>
                            <th className="px-5 py-3.5">Durum</th>
                            <th className="px-5 py-3.5 text-right">İşlem</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {pagedOdalar.map((o) => (
                            <tr key={o.id} className="hover:bg-linen/50">
                              <td className="px-5 py-3 font-semibold text-pine">#{o.odaNumarasi}</td>
                              <td className="px-5 py-3">{o.kat}. Kat</td>
                              <td className="px-5 py-3">{o.odaTipi?.tipAdi}</td>
                              <td className="px-5 py-3 capitalize">{o.durum}</td>
                              <td className="px-5 py-3 text-right">
                                <div className="inline-flex gap-1">
                                  <button
                                    onClick={() => {
                                      setEditOdaId(o.id);
                                      setOdaForm({
                                        odaNumarasi: o.odaNumarasi || '',
                                        kat: o.kat || 1,
                                        odaTipiId: o.odaTipi?.id || '',
                                        durum: o.durum || 'bos',
                                      });
                                    }}
                                    className="p-2 rounded-full text-pine hover:bg-linen cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4 text-terracotta" />
                                  </button>
                                  <button
                                    onClick={() => handleOdaSil(o.id)}
                                    className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination
                      currentPage={odaPage}
                      totalItems={odalar.length}
                      pageSize={TABLE_PAGE_SIZE}
                      onPageChange={setOdaPage}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. SEZON FİYATLARI & EK HİZMETLER + SAYFALAMA */}
            {activeTab === 'fiyatlar' && (
              <div className="space-y-8">
                <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                  Sezon Tarifeleri ve Ek Hizmetler
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleSezonEkle}
                    className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-3.5 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-pine">Yeni Sezon Tarifesi</h2>
                    <select
                      required
                      value={yeniSezon.odaTipiId}
                      onChange={(e) => setYeniSezon({ ...yeniSezon, odaTipiId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    >
                      <option value="">Oda Kategorisi Seçin...</option>
                      {odaTipleri.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.tipAdi}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-sage">Başlangıç</label>
                        <input
                          type="date"
                          required
                          value={yeniSezon.baslangicTarihi}
                          onChange={(e) => setYeniSezon({ ...yeniSezon, baslangicTarihi: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-hairline bg-linen/50 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-sage">Bitiş</label>
                        <input
                          type="date"
                          required
                          value={yeniSezon.bitisTarihi}
                          onChange={(e) => setYeniSezon({ ...yeniSezon, bitisTarihi: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-hairline bg-linen/50 text-xs"
                        />
                      </div>
                    </div>
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      placeholder="Gecelik Sezon Fiyatı (₺)"
                      value={yeniSezon.gecelikFiyat}
                      onChange={(e) => setYeniSezon({ ...yeniSezon, gecelikFiyat: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                    >
                      Tarife Ekle
                    </button>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                          <tr>
                            <th className="px-5 py-3.5">Kategori</th>
                            <th className="px-5 py-3.5">Tarih Aralığı</th>
                            <th className="px-5 py-3.5">Gecelik Fiyat</th>
                            <th className="px-5 py-3.5 text-right">İşlem</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {pagedSezonlar.map((s) => (
                            <tr key={s.id} className="hover:bg-linen/50">
                              <td className="px-5 py-3.5 font-semibold text-pine">{s.odaTipi?.tipAdi}</td>
                              <td className="px-5 py-3.5 text-sage">
                                {s.baslangicTarihi} → {s.bitisTarihi}
                              </td>
                              <td className="px-5 py-3.5 font-semibold">{formatTL(s.gecelikFiyat)}</td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => handleSezonSil(s.id)}
                                  className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination
                      currentPage={sezonPage}
                      totalItems={sezonFiyatlari.length}
                      pageSize={TABLE_PAGE_SIZE}
                      onPageChange={setSezonPage}
                    />
                  </div>
                </div>

                {/* Ek Hizmetler */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleEkHizmetSubmit}
                    className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-3.5 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-pine">
                      {editHizmetId ? `Hizmet Düzenle (#${editHizmetId})` : 'Yeni Ek Hizmet'}
                    </h2>
                    <input
                      required
                      placeholder="Hizmet Adı (örn. SPA Masaj)"
                      value={hizmetForm.hizmetAdi}
                      onChange={(e) => setHizmetForm({ ...hizmetForm, hizmetAdi: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      placeholder="Birim Fiyat (₺)"
                      value={hizmetForm.birimFiyat}
                      onChange={(e) => setHizmetForm({ ...hizmetForm, birimFiyat: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    />
                    <div className="flex gap-2 pt-1">
                      {editHizmetId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditHizmetId(null);
                            setHizmetForm({ hizmetAdi: '', birimFiyat: '' });
                          }}
                          className="px-4 py-2.5 rounded-full border border-hairline text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                      >
                        {editHizmetId ? 'Güncelle' : 'Hizmet Ekle'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-hairline shadow-xs overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                        <tr>
                          <th className="px-5 py-3.5">Hizmet Adı</th>
                          <th className="px-5 py-3.5">Birim Fiyat</th>
                          <th className="px-5 py-3.5 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {ekHizmetler.map((h) => (
                          <tr key={h.id} className="hover:bg-linen/50">
                            <td className="px-5 py-3.5 font-semibold text-pine">{h.hizmetAdi}</td>
                            <td className="px-5 py-3.5 font-semibold">{formatTL(h.birimFiyat)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditHizmetId(h.id);
                                    setHizmetForm({
                                      hizmetAdi: h.hizmetAdi || '',
                                      birimFiyat: h.birimFiyat || '',
                                    });
                                  }}
                                  className="p-2 rounded-full text-pine hover:bg-linen cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4 text-terracotta" />
                                </button>
                                <button
                                  onClick={() => handleEkHizmetSil(h.id)}
                                  className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. PERSONEL EKİBİ + SAYFALAMA */}
            {activeTab === 'personeller' && (
              <div className="space-y-6">
                <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                  Otel Ekibi ({personeller.length})
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handlePersonelSubmit}
                    className="bg-white rounded-3xl border border-hairline p-6 shadow-xs space-y-3.5 h-fit"
                  >
                    <h2 className="text-lg font-semibold text-pine">
                      {editPersonelId ? `Personel Düzenle (#${editPersonelId})` : 'Yeni Ekip Üyesi'}
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="Ad"
                        value={personelForm.ad}
                        onChange={(e) => setPersonelForm({ ...personelForm, ad: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                      <input
                        required
                        placeholder="Soyad"
                        value={personelForm.soyad}
                        onChange={(e) => setPersonelForm({ ...personelForm, soyad: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                    </div>

                    {!editPersonelId && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          placeholder="Kullanıcı Adı"
                          value={personelForm.kullaniciAdi}
                          onChange={(e) => setPersonelForm({ ...personelForm, kullaniciAdi: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                        />
                        <input
                          type="password"
                          required
                          minLength={4}
                          placeholder="Şifre"
                          value={personelForm.sifre}
                          onChange={(e) => setPersonelForm({ ...personelForm, sifre: e.target.value })}
                          className="px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-xs text-sage block mb-1">Görev</label>
                      <select
                        value={personelForm.gorev}
                        onChange={(e) => setPersonelForm({ ...personelForm, gorev: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      >
                        <option value="resepsiyonist">Resepsiyonist</option>
                        <option value="kat_gorevlisi">Kat Görevlisi</option>
                        <option value="yonetici">Yönetici</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-sage block mb-1">İşe Giriş Tarihi</label>
                      <input
                        type="date"
                        required
                        value={personelForm.iseGirisTarihi}
                        onChange={(e) => setPersonelForm({ ...personelForm, iseGirisTarihi: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                      />
                    </div>

                    <div className="flex gap-2 pt-1">
                      {editPersonelId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditPersonelId(null);
                            setPersonelForm({
                              kullaniciAdi: '',
                              sifre: '',
                              ad: '',
                              soyad: '',
                              gorev: 'resepsiyonist',
                              iseGirisTarihi: todayStr,
                            });
                          }}
                          className="px-4 py-2.5 rounded-full border border-hairline text-xs font-medium cursor-pointer"
                        >
                          İptal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                      >
                        {editPersonelId ? 'Güncelle' : 'Kaydet'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                          <tr>
                            <th className="px-5 py-3.5">Ad Soyad</th>
                            <th className="px-5 py-3.5">Görev</th>
                            <th className="px-5 py-3.5">Hesap</th>
                            <th className="px-5 py-3.5">İşe Giriş</th>
                            <th className="px-5 py-3.5 text-right">İşlem</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {pagedPersoneller.map((p) => (
                            <tr key={p.id} className="hover:bg-linen/50">
                              <td className="px-5 py-3.5 font-semibold text-pine">
                                {p.ad} {p.soyad}
                              </td>
                              <td className="px-5 py-3.5 capitalize">
                                <span className="px-3 py-1 rounded-full bg-linen text-pine text-xs font-semibold">
                                  {String(p.gorev || '').replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-xs text-sage">
                                {p.kullanici?.kullaniciAdi || '-'}
                              </td>
                              <td className="px-5 py-3.5 text-xs text-sage">{p.iseGirisTarihi || '-'}</td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex gap-1">
                                  <button
                                    onClick={() => {
                                      setEditPersonelId(p.id);
                                      setPersonelForm({
                                        kullaniciAdi: p.kullanici?.kullaniciAdi || '',
                                        sifre: '',
                                        ad: p.ad || '',
                                        soyad: p.soyad || '',
                                        gorev: p.gorev || 'resepsiyonist',
                                        iseGirisTarihi: p.iseGirisTarihi || todayStr,
                                      });
                                    }}
                                    className="p-2 rounded-full text-pine hover:bg-linen cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4 text-terracotta" />
                                  </button>
                                  <button
                                    onClick={() => handlePersonelSil(p.id)}
                                    className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination
                      currentPage={personelPage}
                      totalItems={personeller.length}
                      pageSize={TABLE_PAGE_SIZE}
                      onPageChange={setPersonelPage}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. TAHSİLAT GEÇMİŞİ + MAKBUZ YAZDIR + CSV İNDİR */}
            {activeTab === 'odemeler' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                    Tahsilat Geçmişi ({odemeler.length})
                  </h1>

                  <button
                    type="button"
                    onClick={handleExportOdemelerCsv}
                    disabled={odemeler.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-hairline bg-white text-xs font-semibold text-pine hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer disabled:opacity-50 w-fit"
                  >
                    <Download className="w-3.5 h-3.5 text-terracotta" />
                    Excel / CSV İndir
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                        <tr>
                          <th className="px-5 py-3.5">Makbuz</th>
                          <th className="px-5 py-3.5">Oda</th>
                          <th className="px-5 py-3.5">Misafir</th>
                          <th className="px-5 py-3.5">Yöntem</th>
                          <th className="px-5 py-3.5">Tarih</th>
                          <th className="px-5 py-3.5 text-right">Tutar</th>
                          <th className="px-5 py-3.5 text-right">Belge</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {pagedOdemeler.map((od) => (
                          <tr key={od.id} className="hover:bg-linen/50">
                            <td className="px-5 py-3.5 font-semibold text-pine">#{od.id}</td>
                            <td className="px-5 py-3.5">
                              Oda {od.konaklama?.rezervasyon?.oda?.odaNumarasi}
                            </td>
                            <td className="px-5 py-3.5">
                              {od.konaklama?.rezervasyon?.misafir?.ad}{' '}
                              {od.konaklama?.rezervasyon?.misafir?.soyad}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`px-3 py-0.5 rounded-full text-xs font-semibold uppercase ${
                                  od.odemeTuru === 'kart'
                                    ? 'bg-pine/10 text-pine'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {od.odemeTuru}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-xs text-sage">
                              {od.tarih ? new Date(od.tarih).toLocaleString('tr-TR') : '-'}
                            </td>
                            <td className="px-5 py-3.5 text-right font-bold text-pine">
                              {formatTL(od.tutar)}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => handlePrintMakbuz(od)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-hairline text-xs font-semibold text-pine hover:bg-linen cursor-pointer"
                                title="Makbuzu Yazdır / PDF"
                              >
                                <Printer className="w-3.5 h-3.5 text-terracotta" />
                                Makbuz
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    currentPage={odemePage}
                    totalItems={odemeler.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setOdemePage}
                  />
                </div>
              </div>
            )}

            {/* 6. MİSAFİR DEĞERLENDİRMELERİ & MODERASYON */}
            {activeTab === 'degerlendirmeler' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                      Misafir Değerlendirmeleri ({degerlendirmeler.length})
                    </h1>
                    <p className="text-xs text-sage mt-0.5">
                      Oda kategorilerine göre memnuniyet puanlarını izleyin ve yorumları yönetin
                    </p>
                  </div>
                </div>

                {/* Memnuniyet Özeti Kartları */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                    <span className="text-xs font-semibold uppercase text-sage">Genel Ortalama</span>
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="w-6 h-6 text-terracotta fill-terracotta" />
                      <span className="font-serif text-3xl font-bold text-pine">
                        {puanOzet?.genelOrtalama || '0.0'}
                      </span>
                      <span className="text-xs text-sage">/ 5.0</span>
                    </div>
                    <p className="text-xs text-sage mt-1">
                      {puanOzet?.toplamYorum || 0} toplam değerlendirme
                    </p>
                  </div>

                  {puanOzet?.kategoriler &&
                    Object.entries(puanOzet.kategoriler).map(([tipAdi, info]) => (
                      <div key={tipAdi} className="bg-white rounded-3xl border border-hairline p-5 shadow-xs">
                        <span className="text-xs font-semibold uppercase text-sage">{tipAdi}</span>
                        <div className="flex items-center gap-2 mt-2">
                          <Star className="w-5 h-5 text-terracotta fill-terracotta" />
                          <span className="font-serif text-2xl font-bold text-pine">
                            {info.ortalama}
                          </span>
                        </div>
                        <p className="text-xs text-sage mt-1">{info.adet} yorum</p>
                      </div>
                    ))}
                </div>

                {/* Yorum Listesi */}
                {degerlendirmeler.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-hairline p-12 text-center text-sage">
                    Henüz değerlendirme yapılmamış.
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden divide-y divide-hairline">
                    {pagedDegerlendirmeler.map((y) => (
                      <div
                        key={y.id}
                        className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-linen/40 transition-colors"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-semibold text-pine">{y.misafir}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-linen border border-hairline text-xs font-medium text-pine">
                              {y.odaTipi} • Oda #{y.odaNumarasi}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-terracotta/15 text-terracotta text-xs font-semibold">
                              <Star className="w-3 h-3 fill-terracotta" />
                              {y.puan} / 5
                            </span>
                            <span className="text-xs text-sage">
                              {y.tarih ? new Date(y.tarih).toLocaleString('tr-TR') : ''}
                            </span>
                          </div>
                          <p className="text-sm text-pine/80">
                            {y.yorum && y.yorum.trim().length > 0
                              ? y.yorum
                              : 'Yorum metni bırakılmadı (yalnızca yıldız puanı).'}
                          </p>
                        </div>

                        <button
                          onClick={() => handleDegerlendirmeSil(y.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Kaldır
                        </button>
                      </div>
                    ))}
                    <Pagination
                      currentPage={degPage}
                      totalItems={degerlendirmeler.length}
                      pageSize={PAGE_SIZE}
                      onPageChange={setDegPage}
                    />
                  </div>
                )}
              </div>
            )}

            {/* 7. MODERN DENETİM GEÇMİŞİ */}
            {activeTab === 'loglar' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                      Denetim Geçmişi ({filtrelenmisLoglar.length})
                    </h1>
                    <p className="text-xs text-sage mt-0.5">
                      Rezervasyon durum değişiklikleri ve ödeme hareketlerinin otomatik güvenlik kaydı
                    </p>
                  </div>

                  <div className="flex gap-1.5 bg-white p-1 rounded-full border border-hairline">
                    {[
                      { id: 'hepsi', label: 'Tümü' },
                      { id: 'Rezervasyon', label: 'Rezervasyonlar' },
                      { id: 'Odeme', label: 'Tahsilatlar' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          setLogFiltre(f.id);
                          setLogPage(1);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                          logFiltre === f.id ? 'bg-pine text-linen' : 'text-sage hover:text-pine'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden divide-y divide-hairline">
                  {pagedLoglar.map((l) => {
                    const isOpen = expandedLogId === l.id;
                    const zaman = l.islemZamani || l.tarih;
                    return (
                      <div key={l.id} className="p-4 sm:px-6 hover:bg-linen/40 transition-colors">
                        <div
                          onClick={() => setExpandedLogId(isOpen ? null : l.id)}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                l.tabloAdi === 'Odeme' ? 'bg-emerald-500' : 'bg-terracotta'
                              }`}
                            />
                            <div>
                              <span className="font-semibold text-pine text-sm">
                                {TABLO_ETIKET[l.tabloAdi] || l.tabloAdi} —{' '}
                                {ISLEM_ETIKET[l.islemTipi] || l.islemTipi}
                              </span>
                              <span className="text-xs text-sage block">
                                {l.yeniVeri || l.eskiVeri || 'Kayıt hareketi'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            <span className="text-xs text-sage">
                              {zaman ? new Date(zaman).toLocaleString('tr-TR') : '-'}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-sage transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-3 pt-3 border-t border-hairline/70 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="p-3 rounded-xl bg-linen">
                              <span className="text-sage block mb-1">Önceki Durum:</span>
                              <span className="text-pine font-medium">{l.eskiVeri || 'Yok (İlk kayıt)'}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-linen">
                              <span className="text-sage block mb-1">Güncel Durum:</span>
                              <span className="text-pine font-medium">{l.yeniVeri || '-'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <Pagination
                    currentPage={logPage}
                    totalItems={filtrelenmisLoglar.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setLogPage}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}