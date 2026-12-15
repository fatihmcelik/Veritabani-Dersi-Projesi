import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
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
  Mail,
  Send,
  Printer,
  Command,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const ODA_DURUM_STIL = {
  bos: {
    pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    card: 'border-emerald-200/80 bg-white',
    dot: 'bg-emerald-500',
    label: 'Müsait',
  },
  dolu: {
    pill: 'bg-rose-100 text-rose-800 border-rose-200',
    card: 'border-rose-200/80 bg-rose-50/25',
    dot: 'bg-rose-500',
    label: 'Dolu',
  },
  temizlikte: {
    pill: 'bg-amber-100 text-amber-800 border-amber-200',
    card: 'border-amber-200/80 bg-amber-50/25',
    dot: 'bg-amber-500',
    label: 'Temizlikte',
  },
  bakimda: {
    pill: 'bg-stone text-pine border-hairline',
    card: 'border-hairline bg-stone/40',
    dot: 'bg-sage',
    label: 'Bakımda',
  },
};

const REZ_DURUM_STIL = {
  beklemede: 'bg-amber-100 text-amber-800 border-amber-200',
  onayli: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  iptal: 'bg-rose-100 text-rose-800 border-rose-200',
  tamamlandi: 'bg-stone text-pine border-hairline',
};

const MENU_ITEMS = [
  { id: 'genel', label: 'Kat Planı & Günlük Akış', icon: LayoutGrid },
  { id: 'rezervasyonlar', label: 'Rezervasyonlar', icon: CalendarCheck },
  { id: 'konaklamalar', label: 'Aktif Konaklamalar', icon: KeyRound },
  { id: 'temizlik', label: 'Kat Hizmetleri', icon: Sparkles },
  { id: 'misafirler', label: 'Misafir Rehberi', icon: Users },
];

const PAGE_SIZE = 15;
const AKTIF_PAGE_SIZE = 8;
const TEMIZLIK_VIEW_PAGE_SIZE = 10;

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatCardNumber = (val) =>
  val
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

const getCardBrand = (num) => {
  const digits = num.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'VISA';
  if (digits.startsWith('5') || digits.startsWith('2')) return 'MASTERCARD';
  if (digits.startsWith('9')) return 'TROY';
  return 'KREDİ KARTI';
};

const escHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export default function ResepsiyonPanelPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('genel');
  const [loading, setLoading] = useState(true);

  // Veriler
  const [odalar, setOdalar] = useState([]);
  const [bugunListe, setBugunListe] = useState([]);
  const [odaTemizlikView, setOdaTemizlikView] = useState([]);
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [aktifKonaklamalar, setAktifKonaklamalar] = useState([]);
  const [ekHizmetler, setEkHizmetler] = useState([]);
  const [bekleyenTemizlik, setBekleyenTemizlik] = useState([]);
  const [katGorevlileri, setKatGorevlileri] = useState([]);
  const [misafirler, setMisafirler] = useState([]);

  // Filtreler & Sayfalama
  const [odaDurumFiltre, setOdaDurumFiltre] = useState('hepsi');
  const [rezFiltre, setRezFiltre] = useState('hepsi');
  const [rezArama, setRezArama] = useState('');
  const [rezPage, setRezPage] = useState(1);
  const [aktifPage, setAktifPage] = useState(1);
  const [temizlikViewPage, setTemizlikViewPage] = useState(1);
  const [misafirArama, setMisafirArama] = useState('');
  const [misafirPage, setMisafirPage] = useState(1);

  // Ctrl + K Hızlı Arama Modalı
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const quickInputRef = useRef(null);

  // Hızlı Rezervasyon Modalı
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

  // Folio Modal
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

  // Temizlik Formu
  const [temizlikOdaId, setTemizlikOdaId] = useState('');
  const [temizlikPersonelId, setTemizlikPersonelId] = useState('');

  // Misafir Ekle/Düzenle Modal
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

  // Misafire E-posta Gönder Modal
  const [mailMisafir, setMailMisafir] = useState(null);
  const [mailForm, setMailForm] = useState({ konu: '', mesaj: '' });
  const [mailSending, setMailSending] = useState(false);

  // Ctrl + K Kısayol Dinleyicisi
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setQuickOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (quickOpen) {
      setTimeout(() => quickInputRef.current?.focus(), 40);
    } else {
      setQuickQuery('');
    }
  }, [quickOpen]);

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
      toast.error(err.response?.data?.message || 'Operasyon verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Hızlı Arama Sonuçları
  const quickResults = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) {
      return {
        odalar: odalar.slice(0, 4),
        aktif: aktifKonaklamalar.slice(0, 3),
        rezervasyonlar: rezervasyonlar.slice(0, 3),
        misafirler: misafirler.slice(0, 3),
      };
    }

    return {
      odalar: odalar
        .filter(
          (o) =>
            String(o.odaNumarasi).includes(q) ||
            (o.odaTipi?.tipAdi || '').toLowerCase().includes(q) ||
            (o.durum || '').toLowerCase().includes(q)
        )
        .slice(0, 5),
      aktif: aktifKonaklamalar
        .filter((k) => {
          const ad = `${k.rezervasyon?.misafir?.ad || ''} ${k.rezervasyon?.misafir?.soyad || ''}`.toLowerCase();
          const odaNo = String(k.rezervasyon?.oda?.odaNumarasi || '');
          return ad.includes(q) || odaNo.includes(q) || String(k.id).includes(q);
        })
        .slice(0, 5),
      rezervasyonlar: rezervasyonlar
        .filter((r) => {
          const ad = `${r.misafir?.ad || ''} ${r.misafir?.soyad || ''}`.toLowerCase();
          const odaNo = String(r.oda?.odaNumarasi || '');
          return ad.includes(q) || odaNo.includes(q) || String(r.id).includes(q);
        })
        .slice(0, 5),
      misafirler: misafirler
        .filter((m) => {
          const ad = `${m.ad || ''} ${m.soyad || ''}`.toLowerCase();
          const mail = (m.eposta || m.ePosta || '').toLowerCase();
          return ad.includes(q) || (m.tcPasaport || '').toLowerCase().includes(q) || mail.includes(q);
        })
        .slice(0, 5),
    };
  }, [quickQuery, odalar, aktifKonaklamalar, rezervasyonlar, misafirler]);

  const katGruplari = useMemo(() => {
    const filtrelenmis = odalar.filter(
      (o) => odaDurumFiltre === 'hepsi' || o.durum === odaDurumFiltre
    );
    const map = {};
    filtrelenmis.forEach((o) => {
      const k = o.kat ?? 1;
      if (!map[k]) map[k] = [];
      map[k].push(o);
    });
    return Object.keys(map)
      .sort((a, b) => Number(a) - Number(b))
      .map((kat) => ({
        kat,
        odalar: map[kat].sort((a, b) => Number(a.odaNumarasi) - Number(b.odaNumarasi)),
      }));
  }, [odalar, odaDurumFiltre]);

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
      toast.success(`Rezervasyon #${id} güncellendi.`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rezervasyon durumu güncellenemedi.');
    }
  };

  const handleCheckIn = async (rezervasyonId) => {
    try {
      await api.post('/konaklamalar/check-in', { rezervasyonId });
      toast.success(`Rezervasyon #${rezervasyonId} için giriş (Check-in) tamamlandı.`);
      loadAll();
      setActiveTab('konaklamalar');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in başarısız.');
    }
  };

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
      toast.success(`Rezervasyon #${data.id} oluşturuldu.`);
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
      toast.error('Lütfen bir hizmet seçin.');
      return;
    }
    try {
      await api.post(`/konaklamalar/${ekHizmetModalKonaklama.id}/ek-hizmet`, {
        ekHizmetId: Number(seciliEkHizmetId),
        adet: Number(ekHizmetAdet),
      });
      toast.success('Ek hizmet konaklamaya eklendi.');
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
      toast.error(err.response?.data?.message || 'Harcama özeti alınamadı.');
    } finally {
      setFolioLoading(false);
    }
  };

  const handlePrintFolio = () => {
    if (!folioKonaklama) return;
    const win = window.open('', '_blank', 'width=820,height=920');
    if (!win) {
      toast.error('Yazdırma penceresi tarayıcı tarafından engellendi.');
      return;
    }

    const misafir = folioKonaklama.rezervasyon?.misafir;
    const oda = folioKonaklama.rezervasyon?.oda;
    const hizmetRows = folioHizmetler.length
      ? folioHizmetler
          .map(
            (fh) => `
            <tr>
              <td>${escHtml(fh.ekHizmet?.hizmetAdi)}</td>
              <td style="text-align:center;">${escHtml(fh.adet)}</td>
              <td style="text-align:right;">${Number(fh.ekHizmet?.birimFiyat || 0).toLocaleString('tr-TR')} ₺</td>
              <td style="text-align:right;font-weight:600;">${(
                Number(fh.ekHizmet?.birimFiyat || 0) * Number(fh.adet || 1)
              ).toLocaleString('tr-TR')} ₺</td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center;color:#62746D;">Ek hizmet kaydı bulunmuyor.</td></tr>`;

    const odemeRows = folioOdemeler.length
      ? folioOdemeler
          .map(
            (od) => `
            <tr>
              <td>Makbuz #${escHtml(od.id)}</td>
              <td style="text-transform:uppercase;">${escHtml(od.odemeTuru)}</td>
              <td style="text-align:right;font-weight:600;color:#047857;">${Number(od.tutar || 0).toLocaleString('tr-TR')} ₺</td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="3" style="text-align:center;color:#62746D;">Henüz tahsilat yapılmamış.</td></tr>`;

    win.document.write(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>FMÇ Suites — Konaklama Faturası #${escHtml(folioKonaklama.id)}</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #11241E; margin: 36px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #11241E; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo { background: #11241E; color: #FAF8F4; font-weight: 700; padding: 10px 14px; border-radius: 10px; font-size: 16px; }
    .title { font-size: 22px; font-weight: 700; margin: 0; }
    .sub { font-size: 11px; color: #62746D; letter-spacing: 0.14em; text-transform: uppercase; }
    .meta { text-align: right; font-size: 12px; color: #62746D; line-height: 1.6; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .box { background: #FAF8F4; border: 1px solid #E6DFD3; border-radius: 12px; padding: 14px 16px; font-size: 13px; line-height: 1.6; }
    .box h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #D4653E; }
    h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #62746D; margin: 22px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #E6DFD3; text-align: left; }
    th { background: #FAF8F4; font-size: 11px; text-transform: uppercase; color: #62746D; }
    .totals { margin-top: 24px; margin-left: auto; width: 320px; background: #FAF8F4; border: 1px solid #E6DFD3; border-radius: 12px; padding: 16px; font-size: 13px; }
    .totals .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .totals .grand { border-top: 2px solid #11241E; padding-top: 10px; margin-top: 10px; font-size: 16px; font-weight: 700; }
    .footer { margin-top: 36px; text-align: center; font-size: 11px; color: #62746D; border-top: 1px solid #E6DFD3; padding-top: 14px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <div class="logo">FMÇ</div>
      <div>
        <p class="title">FMÇ Suites</p>
        <span class="sub">Boutique Hotel • Trabzon</span>
      </div>
    </div>
    <div class="meta">
      <div><strong>KONAKLAMA FOLİO / FATURA ÖZETİ</strong></div>
      <div>Belge No: #FL-${escHtml(folioKonaklama.id)}</div>
      <div>Düzenlenme: ${new Date().toLocaleString('tr-TR')}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="box">
      <h4>Misafir Bilgileri</h4>
      <div><strong>${escHtml(misafir?.ad)} ${escHtml(misafir?.soyad)}</strong></div>
      <div>TC / Pasaport: ${escHtml(misafir?.tcPasaport || '-')}</div>
      <div>Telefon: ${escHtml(misafir?.telefon || '-')}</div>
      <div>E-Posta: ${escHtml(misafir?.eposta || misafir?.ePosta || '-')}</div>
    </div>
    <div class="box">
      <h4>Konaklama Detayı</h4>
      <div><strong>Oda ${escHtml(oda?.odaNumarasi)} — ${escHtml(oda?.odaTipi?.tipAdi)}</strong></div>
      <div>Giriş Tarihi: ${escHtml(folioKonaklama.rezervasyon?.girisTarihi || '-')}</div>
      <div>Planlanan Çıkış: ${escHtml(folioKonaklama.rezervasyon?.cikisTarihi || '-')}</div>
      <div>Süre: ${escHtml(folioTutar?.gece_sayisi ?? '-')} Gece</div>
    </div>
  </div>

  <h3>Ek Hizmet Harcamaları</h3>
  <table>
    <thead>
      <tr>
        <th>Hizmet</th>
        <th style="text-align:center;">Adet</th>
        <th style="text-align:right;">Birim Fiyat</th>
        <th style="text-align:right;">Toplam</th>
      </tr>
    </thead>
    <tbody>${hizmetRows}</tbody>
  </table>

  <h3>Tahsilatlar</h3>
  <table>
    <thead>
      <tr>
        <th>Makbuz</th>
        <th>Ödeme Yöntemi</th>
        <th style="text-align:right;">Tutar</th>
      </tr>
    </thead>
    <tbody>${odemeRows}</tbody>
  </table>

  <div class="totals">
    <div class="row"><span>Oda Konaklama Bedeli:</span><strong>${Number(folioTutar?.oda_tutari || 0).toLocaleString('tr-TR')} ₺</strong></div>
    <div class="row"><span>Ek Hizmetler Toplamı:</span><strong>${Number(folioTutar?.ek_hizmet_tutari || 0).toLocaleString('tr-TR')} ₺</strong></div>
    <div class="row"><span>Ödenen Tutar:</span><strong style="color:#047857;">-${Number(folioTutar?.odenen_tutar || 0).toLocaleString('tr-TR')} ₺</strong></div>
    <div class="row grand"><span>Kalan Bakiye:</span><span>${Number(folioTutar?.kalan_tutar || 0).toLocaleString('tr-TR')} ₺</span></div>
  </div>

  <div class="footer">
    FMÇ Suites • Sahil Yolu Cad. No: 42, Trabzon • +90 (462) 555 04 61 • rezervasyon@fmcsuites.com
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const openCheckOutModal = async (konaklama) => {
    setCheckOutKonaklama(konaklama);
    setOdemeTuru('nakit');
    setHataSimulasyonu(false);
    setTutarDetay(null);
    setTutarLoading(true);
    try {
      const { data } = await api.get(`/konaklamalar/${konaklama.id}/tutar`);
      setTutarDetay(Array.isArray(data) ? data[0] : data);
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
        payload.kartBilgisi = {
          ...kartBilgisi,
          kartNumarasi: kartBilgisi.kartNumarasi.replace(/\s+/g, ''),
        };
      }

      const { data } = await api.post(`/konaklamalar/${checkOutKonaklama.id}/check-out`, payload);
      toast.success(
        `Çıkış tamamlandı! Tahsil edilen: ${Number(data.odenenTutar || 0).toLocaleString('tr-TR')} ₺`
      );
      setCheckOutKonaklama(null);
      setKartBilgisi({ kartSahibi: '', kartNumarasi: '', sonKullanmaAy: '', sonKullanmaYil: '', cvc: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Çıkış / ödeme işlemi geri alındı.');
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
      toast.success('Temizlik tamamlandı, oda müsait durumuna alındı.');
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

  const handleSendMail = async (e) => {
    e.preventDefault();
    setMailSending(true);
    try {
      await api.post(`/misafirler/${mailMisafir.id}/mail`, mailForm);
      toast.success(`${mailMisafir.ad} ${mailMisafir.soyad} adresine e-posta gönderildi.`);
      setMailMisafir(null);
      setMailForm({ konu: '', mesaj: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'E-posta gönderilemedi.');
    } finally {
      setMailSending(false);
    }
  };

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

  const pagedAktifKonaklamalar = aktifKonaklamalar.slice(
    (aktifPage - 1) * AKTIF_PAGE_SIZE,
    aktifPage * AKTIF_PAGE_SIZE
  );

  const pagedOdaTemizlikView = odaTemizlikView.slice(
    (temizlikViewPage - 1) * TEMIZLIK_VIEW_PAGE_SIZE,
    temizlikViewPage * TEMIZLIK_VIEW_PAGE_SIZE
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
    <div className="min-h-[calc(100vh-5rem)] bg-linen flex flex-col lg:flex-row">
      {/* SOL NAVİGASYON */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-hairline p-4 lg:p-6 shrink-0">
        <div className="mb-5 hidden lg:block">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
            FMÇ Suites
          </span>
          <h2 className="text-xl text-pine font-semibold mt-0.5">Resepsiyon Masası</h2>
        </div>

        {/* Hızlı Arama Butonu (Ctrl + K) */}
        <button
          type="button"
          onClick={() => setQuickOpen(true)}
          className="w-full mb-4 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-linen border border-hairline text-xs text-sage hover:border-terracotta hover:text-pine transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-terracotta" />
            Hızlı Ara...
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-hairline font-mono text-[10px] text-sage">
            Ctrl K
          </kbd>
        </button>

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

        <div className="hidden lg:block mt-6 pt-6 border-t border-hairline space-y-2.5">
          <button
            onClick={openYeniRezModal}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-terracotta text-linen text-xs font-semibold hover:bg-terracotta-dark transition-colors cursor-pointer shadow-xs"
          >
            <CalendarPlus className="w-4 h-4" />
            Hızlı Rezervasyon Aç
          </button>

          <button
            onClick={loadAll}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-hairline text-xs font-medium text-sage hover:text-pine hover:bg-linen cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Ekranı Yenile
          </button>
        </div>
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
            {/* 1. KAT PLANI & GÜNLÜK AKIŞ */}
            {activeTab === 'genel' && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                      Kat Planı & Günlük Hareketler
                    </h1>
                    <p className="text-sm text-sage mt-0.5">
                      Oda doluluklarını kat bazında izleyin ve bugünkü giriş-çıkışları yönetin
                    </p>
                  </div>
                  <button
                    onClick={openYeniRezModal}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    Yeni Rezervasyon
                  </button>
                </div>

                {/* Etkileşimli Durum Filtre Kartları */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                  {[
                    { key: 'hepsi', label: 'Tüm Odalar', count: odalar.length, accent: 'text-pine' },
                    { key: 'bos', label: 'Müsait', count: odaSayac.bos, accent: 'text-emerald-700' },
                    { key: 'dolu', label: 'Dolu', count: odaSayac.dolu, accent: 'text-rose-700' },
                    { key: 'temizlikte', label: 'Temizlikte', count: odaSayac.temizlikte, accent: 'text-amber-700' },
                    { key: 'bakimda', label: 'Bakımda', count: odaSayac.bakimda, accent: 'text-sage' },
                  ].map((item) => {
                    const selected = odaDurumFiltre === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setOdaDurumFiltre(item.key)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-pine text-linen border-pine shadow-md'
                            : 'bg-white border-hairline hover:border-terracotta'
                        }`}
                      >
                        <span
                          className={`text-xs font-semibold uppercase ${
                            selected ? 'text-linen/75' : item.accent
                          }`}
                        >
                          {item.label}
                        </span>
                        <p className="font-serif text-3xl font-bold mt-1">{item.count}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Kat Bazlı Oda Rafı (Room Rack) */}
                <section className="space-y-5">
                  {katGruplari.map((grup) => (
                    <div
                      key={grup.kat}
                      className="bg-white rounded-3xl border border-hairline p-5 sm:p-6 shadow-xs space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-hairline/70 pb-3">
                        <h2 className="text-lg font-semibold text-pine">{grup.kat}. Kat Odaları</h2>
                        <span className="text-xs text-sage">{grup.odalar.length} oda</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
                        {grup.odalar.map((oda) => {
                          const stil = ODA_DURUM_STIL[oda.durum] || ODA_DURUM_STIL.bos;
                          return (
                            <div
                              key={oda.id}
                              className={`rounded-2xl border ${stil.card} p-4 flex flex-col justify-between gap-3 transition-shadow hover:shadow-sm`}
                            >
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className={`w-2.5 h-2.5 rounded-full ${stil.dot}`} />
                                    <span className="font-bold text-pine text-base">
                                      Oda {oda.odaNumarasi}
                                    </span>
                                  </div>
                                  <p className="text-xs text-sage mt-0.5">{oda.odaTipi?.tipAdi}</p>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${stil.pill}`}
                                >
                                  {stil.label}
                                </span>
                              </div>

                              <select
                                value={oda.durum}
                                onChange={(e) => handleOdaDurumDegistir(oda.id, e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-hairline bg-white/90 focus:outline-none focus:border-terracotta cursor-pointer"
                              >
                                <option value="bos">Müsait Yap</option>
                                <option value="dolu">Dolu İşaretle</option>
                                <option value="temizlikte">Temizliğe Al</option>
                                <option value="bakimda">Bakıma Al</option>
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </section>

                {/* Bugünkü Giriş & Çıkış Listesi */}
                <section className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-pine">
                      Bugünkü Giriş & Çıkış Planı ({bugunListe.length})
                    </h2>
                    <span className="text-xs text-sage">{todayStr}</span>
                  </div>
                  {bugunListe.length === 0 ? (
                    <div className="p-8 text-center text-sm text-sage">
                      Bugün için planlanmış giriş veya çıkış kaydı bulunmuyor.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                          <tr>
                            {Object.keys(bugunListe[0]).map((col) => (
                              <th key={col} className="px-4 py-3 whitespace-nowrap">
                                {col.replace(/_/g, ' ')}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {bugunListe.map((row, idx) => (
                            <tr key={idx} className="hover:bg-linen/50">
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
              </div>
            )}

            {/* 2. REZERVASYONLAR & CHECK-IN */}
            {activeTab === 'rezervasyonlar' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                    Rezervasyonlar ({filtrelenmisRezervasyonlar.length})
                  </h1>

                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Misafir, oda veya #ID..."
                        value={rezArama}
                        onChange={(e) => {
                          setRezArama(e.target.value);
                          setRezPage(1);
                        }}
                        className="pl-10 pr-4 py-2 rounded-full border border-hairline bg-white text-sm focus:outline-none focus:border-terracotta"
                      />
                    </div>
                    <select
                      value={rezFiltre}
                      onChange={(e) => {
                        setRezFiltre(e.target.value);
                        setRezPage(1);
                      }}
                      className="px-4 py-2 rounded-full border border-hairline bg-white text-sm focus:outline-none focus:border-terracotta"
                    >
                      <option value="hepsi">Tüm Durumlar</option>
                      <option value="beklemede">Onay Bekleyen</option>
                      <option value="onayli">Onaylı</option>
                      <option value="tamamlandi">Tamamlandı</option>
                      <option value="iptal">İptal</option>
                    </select>
                    <button
                      onClick={openYeniRezModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Yeni
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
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
                      <tbody className="divide-y divide-hairline">
                        {pagedRezervasyonlar.map((rez) => (
                          <tr key={rez.id} className="hover:bg-linen/50">
                            <td className="px-4 py-3.5 font-semibold text-pine">#{rez.id}</td>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-pine">
                                {rez.misafir?.ad} {rez.misafir?.soyad}
                              </div>
                              <div className="text-xs text-sage">{rez.misafir?.telefon}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-medium text-pine">Oda {rez.oda?.odaNumarasi}</span>
                              <span className="block text-xs text-sage">{rez.oda?.odaTipi?.tipAdi}</span>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-sage">
                              {rez.girisTarihi} → {rez.cikisTarihi}
                            </td>
                            <td className="px-4 py-3.5">{rez.kisiSayisi}</td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`px-3 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                                  REZ_DURUM_STIL[rez.durum] || 'bg-stone'
                                }`}
                              >
                                {rez.durum}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {rez.durum === 'beklemede' && (
                                  <button
                                    onClick={() => handleRezDurumGuncelle(rez.id, 'onayli')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Onayla
                                  </button>
                                )}
                                {rez.durum === 'onayli' && (
                                  <button
                                    onClick={() => handleCheckIn(rez.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                                  >
                                    <LogIn className="w-3.5 h-3.5" />
                                    Check-in
                                  </button>
                                )}
                                {(rez.durum === 'beklemede' || rez.durum === 'onayli') && (
                                  <button
                                    onClick={() => handleRezDurumGuncelle(rez.id, 'iptal')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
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

            {/* 3. AKTİF KONAKLAMALAR + SAYFALAMA */}
            {activeTab === 'konaklamalar' && (
              <div className="space-y-5">
                <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                  Oteldeki Aktif Misafirler ({aktifKonaklamalar.length})
                </h1>

                {aktifKonaklamalar.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-hairline p-12 text-center text-sage">
                    Şu an otelde aktif konaklama bulunmuyor. Onaylı bir rezervasyondan Check-in yapabilirsiniz.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {pagedAktifKonaklamalar.map((k) => (
                        <div
                          key={k.id}
                          className="bg-white rounded-3xl border border-hairline p-6 shadow-xs flex flex-col justify-between gap-5"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                                Oda {k.rezervasyon?.oda?.odaNumarasi} • {k.rezervasyon?.oda?.odaTipi?.tipAdi}
                              </span>
                              <h3 className="text-xl font-semibold text-pine mt-1">
                                {k.rezervasyon?.misafir?.ad} {k.rezervasyon?.misafir?.soyad}
                              </h3>
                              <p className="text-xs text-sage mt-1.5">
                                Giriş:{' '}
                                {k.gercekGirisZamani
                                  ? new Date(k.gercekGirisZamani).toLocaleString('tr-TR')
                                  : '-'}{' '}
                                • Planlanan Çıkış: {k.rezervasyon?.cikisTarihi}
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                              Konaklıyor
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-hairline/70">
                            <button
                              onClick={() => openFolioModal(k)}
                              className="py-2.5 px-3 rounded-full border border-hairline bg-linen text-pine text-xs font-semibold hover:bg-stone flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-terracotta" />
                              Harcamalar
                            </button>
                            <button
                              onClick={() => setEkHizmetModalKonaklama(k)}
                              className="py-2.5 px-3 rounded-full border border-pine/20 text-pine text-xs font-semibold hover:bg-linen flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 text-terracotta" />
                              Hizmet Ekle
                            </button>
                            <button
                              onClick={() => openCheckOutModal(k)}
                              className="py-2.5 px-3 rounded-full bg-pine text-linen text-xs font-semibold hover:bg-terracotta transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              Check-out
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {aktifKonaklamalar.length > AKTIF_PAGE_SIZE && (
                      <div className="bg-white rounded-2xl border border-hairline overflow-hidden">
                        <Pagination
                          currentPage={aktifPage}
                          totalItems={aktifKonaklamalar.length}
                          pageSize={AKTIF_PAGE_SIZE}
                          onPageChange={setAktifPage}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 4. KAT HİZMETLERİ & TEMİZLİK + SAYFALAMA */}
            {activeTab === 'temizlik' && (
              <div className="space-y-6">
                <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                  Kat Hizmetleri & Temizlik Takibi
                </h1>

                <form
                  onSubmit={handleTemizlikAta}
                  className="bg-white rounded-3xl border border-hairline p-6 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
                >
                  <div>
                    <label className="block text-xs font-medium text-sage mb-1.5">Oda Seçin</label>
                    <select
                      required
                      value={temizlikOdaId}
                      onChange={(e) => setTemizlikOdaId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                    >
                      <option value="">Oda seçiniz...</option>
                      {odalar.map((o) => (
                        <option key={o.id} value={o.id}>
                          Oda {o.odaNumarasi} ({ODA_DURUM_STIL[o.durum]?.label || o.durum})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-sage mb-1.5">Kat Görevlisi</label>
                    <select
                      required
                      value={temizlikPersonelId}
                      onChange={(e) => setTemizlikPersonelId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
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
                    className="py-2.5 px-5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                  >
                    Görev Ata
                  </button>
                </form>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-hairline font-semibold text-pine">
                    Bekleyen Temizlik Görevleri ({bekleyenTemizlik.length})
                  </div>
                  {bekleyenTemizlik.length === 0 ? (
                    <div className="p-8 text-center text-sm text-sage">
                      Bekleyen temizlik görevi bulunmuyor.
                    </div>
                  ) : (
                    <div className="divide-y divide-hairline">
                      {bekleyenTemizlik.map((t) => (
                        <div
                          key={t.id}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <span className="font-semibold text-pine">Oda {t.oda?.odaNumarasi}</span>{' '}
                            <span className="text-xs text-sage">
                              • Görevli: {t.personel?.ad} {t.personel?.soyad}
                            </span>
                          </div>
                          <button
                            onClick={() => handleTemizlikTamamla(t.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Temizliği Tamamla
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
                    <span className="font-semibold text-pine">
                      Oda Durum ve Son Temizlik Özeti ({odaTemizlikView.length})
                    </span>
                  </div>
                  {odaTemizlikView.length === 0 ? (
                    <div className="p-8 text-center text-sm text-sage">Kayıt bulunamadı.</div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-linen text-sage uppercase border-b border-hairline">
                            <tr>
                              {Object.keys(odaTemizlikView[0]).map((col) => (
                                <th key={col} className="px-4 py-3 whitespace-nowrap">
                                  {col.replace(/_/g, ' ')}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-hairline">
                            {pagedOdaTemizlikView.map((row, idx) => (
                              <tr key={idx} className="hover:bg-linen/50">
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
                      <Pagination
                        currentPage={temizlikViewPage}
                        totalItems={odaTemizlikView.length}
                        pageSize={TEMIZLIK_VIEW_PAGE_SIZE}
                        onPageChange={setTemizlikViewPage}
                      />
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 5. MİSAFİR REHBERİ & E-POSTA GÖNDERİMİ */}
            {activeTab === 'misafirler' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h1 className="text-2xl sm:text-3xl text-pine font-semibold">
                    Misafir Rehberi ({filtrelenmisMisafirler.length})
                  </h1>

                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Ad, TC veya e-posta..."
                        value={misafirArama}
                        onChange={(e) => {
                          setMisafirArama(e.target.value);
                          setMisafirPage(1);
                        }}
                        className="pl-10 pr-4 py-2 rounded-full border border-hairline bg-white text-sm focus:outline-none focus:border-terracotta"
                      />
                    </div>
                    <button
                      onClick={openYeniMisafirModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Yeni Misafir
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-hairline shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-linen text-sage text-xs uppercase border-b border-hairline">
                        <tr>
                          <th className="px-4 py-3.5">ID</th>
                          <th className="px-4 py-3.5">Ad Soyad</th>
                          <th className="px-4 py-3.5">TC / Pasaport</th>
                          <th className="px-4 py-3.5">Telefon</th>
                          <th className="px-4 py-3.5">E-Posta</th>
                          <th className="px-4 py-3.5 text-right">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {pagedMisafirler.map((m) => (
                          <tr key={m.id} className="hover:bg-linen/50">
                            <td className="px-4 py-3.5 font-medium text-sage">#{m.id}</td>
                            <td className="px-4 py-3.5 font-semibold text-pine">
                              {m.ad} {m.soyad}
                            </td>
                            <td className="px-4 py-3.5">{m.tcPasaport}</td>
                            <td className="px-4 py-3.5">{m.telefon}</td>
                            <td className="px-4 py-3.5 text-sage">{m.eposta || m.ePosta}</td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => {
                                    setMailMisafir(m);
                                    setMailForm({
                                      konu: 'FMÇ Suites Konaklama Bilgilendirmesi',
                                      mesaj: `Sayın ${m.ad} ${m.soyad},\n\n`,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-terracotta/30 text-terracotta text-xs font-semibold hover:bg-terracotta/10 cursor-pointer"
                                  title="Misafire E-posta Gönder"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  E-posta
                                </button>
                                <button
                                  onClick={() => openDuzenleMisafirModal(m)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-hairline text-pine text-xs font-semibold hover:bg-linen cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-terracotta" />
                                  Düzenle
                                </button>
                              </div>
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

      {/* CTRL + K HIZLI ARAMA KOMUT PALETİ */}
      {quickOpen && (
        <div
          onClick={() => setQuickOpen(false)}
          className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-24"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full border border-hairline shadow-2xl overflow-hidden animate-fade-up"
          >
            <div className="px-5 py-4 border-b border-hairline flex items-center gap-3">
              <Command className="w-5 h-5 text-terracotta shrink-0" />
              <input
                ref={quickInputRef}
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Oda no, misafir adı, TC veya rezervasyon #ID ara..."
                className="flex-1 bg-transparent border-0 text-sm text-pine focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="text-sage hover:text-pine cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {quickResults.aktif.length > 0 && (
                <div>
                  <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-sage block mb-1.5">
                    Aktif Konaklamalar
                  </span>
                  <div className="space-y-1">
                    {quickResults.aktif.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => {
                          setQuickOpen(false);
                          setActiveTab('konaklamalar');
                          openFolioModal(k);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl hover:bg-linen flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <KeyRound className="w-4 h-4 text-emerald-600" />
                          <div>
                            <span className="text-sm font-semibold text-pine block">
                              {k.rezervasyon?.misafir?.ad} {k.rezervasyon?.misafir?.soyad}
                            </span>
                            <span className="text-xs text-sage">
                              Oda {k.rezervasyon?.oda?.odaNumarasi} • Konaklama #{k.id}
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-terracotta">Folio Aç →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickResults.odalar.length > 0 && (
                <div>
                  <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-sage block mb-1.5">
                    Odalar
                  </span>
                  <div className="space-y-1">
                    {quickResults.odalar.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          setQuickOpen(false);
                          setOdaDurumFiltre(o.durum);
                          setActiveTab('genel');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl hover:bg-linen flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <BedDouble className="w-4 h-4 text-terracotta" />
                          <span className="text-sm font-semibold text-pine">
                            Oda {o.odaNumarasi} — {o.odaTipi?.tipAdi} ({o.kat}. Kat)
                          </span>
                        </div>
                        <span className="text-xs text-sage capitalize">
                          {ODA_DURUM_STIL[o.durum]?.label || o.durum}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickResults.rezervasyonlar.length > 0 && (
                <div>
                  <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-sage block mb-1.5">
                    Rezervasyonlar
                  </span>
                  <div className="space-y-1">
                    {quickResults.rezervasyonlar.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setQuickOpen(false);
                          setRezFiltre('hepsi');
                          setRezArama(String(r.id));
                          setRezPage(1);
                          setActiveTab('rezervasyonlar');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl hover:bg-linen flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <CalendarCheck className="w-4 h-4 text-sage" />
                          <div>
                            <span className="text-sm font-semibold text-pine block">
                              #{r.id} — {r.misafir?.ad} {r.misafir?.soyad}
                            </span>
                            <span className="text-xs text-sage">
                              Oda {r.oda?.odaNumarasi} • {r.girisTarihi} → {r.cikisTarihi}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs capitalize text-sage">{r.durum}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickResults.misafirler.length > 0 && (
                <div>
                  <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-sage block mb-1.5">
                    Misafir Rehberi
                  </span>
                  <div className="space-y-1">
                    {quickResults.misafirler.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setQuickOpen(false);
                          setMisafirArama(`${m.ad} ${m.soyad}`);
                          setMisafirPage(1);
                          setActiveTab('misafirler');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl hover:bg-linen flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Users className="w-4 h-4 text-sage" />
                          <div>
                            <span className="text-sm font-semibold text-pine block">
                              {m.ad} {m.soyad}
                            </span>
                            <span className="text-xs text-sage">
                              {m.tcPasaport} • {m.telefon}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-terracotta">Rehbere Git →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickResults.odalar.length === 0 &&
                quickResults.aktif.length === 0 &&
                quickResults.rezervasyonlar.length === 0 &&
                quickResults.misafirler.length === 0 && (
                  <div className="py-8 text-center text-sm text-sage">
                    “{quickQuery}” için eşleşen kayıt bulunamadı.
                  </div>
                )}
            </div>

            <div className="px-5 py-2.5 bg-linen border-t border-hairline flex items-center justify-between text-[11px] text-sage">
              <span>İstediğiniz kayda tıklayarak doğrudan ilgili ekrana geçin</span>
              <span>ESC ile kapat</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 0: HIZLI REZERVASYON */}
      {yeniRezModalOpen && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-hairline overflow-hidden">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg text-linen font-semibold">Hızlı Rezervasyon Oluştur</h3>
              <button
                onClick={() => setYeniRezModalOpen(false)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleYeniRezSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-sage mb-1">Misafir Seçin</label>
                <select
                  required
                  value={yeniRezForm.misafirId}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, misafirId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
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
                  <label className="block text-xs font-medium text-sage mb-1">Giriş Tarihi</label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={yeniRezForm.girisTarihi}
                    onChange={(e) => {
                      const val = e.target.value;
                      setYeniRezForm((prev) => ({ ...prev, girisTarihi: val, odaId: '' }));
                      fetchModalMusaitOdalar(val, yeniRezForm.cikisTarihi);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-sage mb-1">Çıkış Tarihi</label>
                  <input
                    type="date"
                    required
                    min={yeniRezForm.girisTarihi || todayStr}
                    value={yeniRezForm.cikisTarihi}
                    onChange={(e) => {
                      const val = e.target.value;
                      setYeniRezForm((prev) => ({ ...prev, cikisTarihi: val, odaId: '' }));
                      fetchModalMusaitOdalar(yeniRezForm.girisTarihi, val);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">
                  Müsait Oda ({modalOdaLoading ? 'Aranıyor...' : `${modalMusaitOdalar.length} oda`})
                </label>
                <select
                  required
                  value={yeniRezForm.odaId}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, odaId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                >
                  <option value="">Müsait oda seçiniz...</option>
                  {modalMusaitOdalar.map((o) => (
                    <option key={o.oda_id} value={o.oda_id}>
                      Oda {o.oda_numarasi} — {o.tip_adi} (Maks {o.kapasite} kişi •{' '}
                      {Number(o.temel_fiyat).toLocaleString('tr-TR')} ₺)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">Kişi Sayısı</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={yeniRezForm.kisiSayisi}
                  onChange={(e) => setYeniRezForm({ ...yeniRezForm, kisiSayisi: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setYeniRezModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Rezervasyonu Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: HARCAMA / FOLIO DETAYI + FATURA YAZDIR */}
      {folioKonaklama && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-hairline overflow-hidden my-8">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Konaklama Harcama Özeti</h3>
                <p className="text-xs text-terracotta">
                  Oda {folioKonaklama.rezervasyon?.oda?.odaNumarasi} •{' '}
                  {folioKonaklama.rezervasyon?.misafir?.ad}{' '}
                  {folioKonaklama.rezervasyon?.misafir?.soyad}
                </p>
              </div>
              <button
                onClick={() => setFolioKonaklama(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {folioLoading ? (
                <div className="h-32 rounded-2xl bg-stone animate-pulse" />
              ) : (
                <>
                  {folioTutar && (
                    <div className="bg-linen rounded-2xl p-4 border border-hairline space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-sage">Oda Tutarı ({folioTutar.gece_sayisi} gece):</span>
                        <span className="font-semibold">
                          {Number(folioTutar.oda_tutari || 0).toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sage">Ek Hizmetler:</span>
                        <span className="font-semibold">
                          {Number(folioTutar.ek_hizmet_tutari || 0).toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-hairline font-bold text-pine">
                        <span>Kalan Bakiye:</span>
                        <span>{Number(folioTutar.kalan_tutar || 0).toLocaleString('tr-TR')} ₺</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-sage mb-2">
                      Alınan Hizmetler ({folioHizmetler.length})
                    </h4>
                    {folioHizmetler.length === 0 ? (
                      <p className="text-xs text-sage">Henüz ek hizmet eklenmemiş.</p>
                    ) : (
                      <div className="divide-y divide-hairline border border-hairline rounded-2xl overflow-hidden">
                        {folioHizmetler.map((fh) => (
                          <div key={fh.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-semibold text-pine">{fh.ekHizmet?.hizmetAdi}</span>
                              <span className="text-sage ml-2">x{fh.adet}</span>
                            </div>
                            <span className="font-semibold text-pine">
                              {(Number(fh.ekHizmet?.birimFiyat || 0) * Number(fh.adet || 1)).toLocaleString('tr-TR')} ₺
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-sage mb-2">
                      Tahsilat Kayıtları ({folioOdemeler.length})
                    </h4>
                    {folioOdemeler.length === 0 ? (
                      <p className="text-xs text-sage">Henüz tahsilat yapılmamış.</p>
                    ) : (
                      <div className="divide-y divide-hairline border border-hairline rounded-2xl overflow-hidden">
                        {folioOdemeler.map((od) => (
                          <div key={od.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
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

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePrintFolio}
                  disabled={folioLoading}
                  className="flex-1 py-2.5 rounded-full border border-pine/20 text-pine text-sm font-semibold hover:bg-linen flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Printer className="w-4 h-4 text-terracotta" />
                  Fatura Yazdır / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setFolioKonaklama(null)}
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EK HİZMET EKLE */}
      {ekHizmetModalKonaklama && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-hairline overflow-hidden">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Odaya Hizmet Ekle</h3>
                <p className="text-xs text-terracotta">
                  Oda {ekHizmetModalKonaklama.rezervasyon?.oda?.odaNumarasi} •{' '}
                  {ekHizmetModalKonaklama.rezervasyon?.misafir?.ad}{' '}
                  {ekHizmetModalKonaklama.rezervasyon?.misafir?.soyad}
                </p>
              </div>
              <button
                onClick={() => setEkHizmetModalKonaklama(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEkHizmetSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-sage mb-1">Hizmet Seçin</label>
                <select
                  required
                  value={seciliEkHizmetId}
                  onChange={(e) => setSeciliEkHizmetId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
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
                <label className="block text-xs font-medium text-sage mb-1">Adet</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={ekHizmetAdet}
                  onChange={(e) => setEkHizmetAdet(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEkHizmetModalKonaklama(null)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Hizmeti İşle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CHECK-OUT & ÖDEME */}
      {checkOutKonaklama && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-hairline overflow-hidden my-8">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Receipt className="w-5 h-5 text-terracotta" />
                <div>
                  <h3 className="text-lg text-linen font-semibold">Check-out & Fatura Tahsilatı</h3>
                  <p className="text-xs text-terracotta">
                    Oda {checkOutKonaklama.rezervasyon?.oda?.odaNumarasi} •{' '}
                    {checkOutKonaklama.rezervasyon?.misafir?.ad}{' '}
                    {checkOutKonaklama.rezervasyon?.misafir?.soyad}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCheckOutKonaklama(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckOutSubmit} className="p-6 space-y-5">
              {tutarLoading ? (
                <div className="h-28 rounded-2xl bg-stone animate-pulse" />
              ) : tutarDetay ? (
                <div className="bg-linen rounded-2xl p-4 border border-hairline space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-sage">Konaklama ({tutarDetay.gece_sayisi} gece):</span>
                    <span className="font-semibold">
                      {Number(tutarDetay.oda_tutari || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage">Ek Hizmetler:</span>
                    <span className="font-semibold">
                      {Number(tutarDetay.ek_hizmet_tutari || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage">Önceden Ödenen:</span>
                    <span className="font-semibold text-emerald-700">
                      -{Number(tutarDetay.odenen_tutar || 0).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-hairline text-base font-bold text-pine">
                    <span>Tahsil Edilecek Tutar:</span>
                    <span>{Number(tutarDetay.kalan_tutar || 0).toLocaleString('tr-TR')} ₺</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-rose-600">Tutar bilgisi alınamadı.</div>
              )}

              <div>
                <label className="block text-xs font-medium text-sage mb-2">Ödeme Yöntemi</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOdemeTuru('nakit')}
                    className={`py-2.5 px-3 rounded-full border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                      odemeTuru === 'nakit'
                        ? 'bg-pine text-linen border-pine'
                        : 'bg-white text-pine border-hairline hover:bg-linen'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-terracotta" />
                    Nakit
                  </button>
                  <button
                    type="button"
                    onClick={() => setOdemeTuru('kart')}
                    className={`py-2.5 px-3 rounded-full border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                      odemeTuru === 'kart'
                        ? 'bg-pine text-linen border-pine'
                        : 'bg-white text-pine border-hairline hover:bg-linen'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-terracotta" />
                    Kredi Kartı (iyzico)
                  </button>
                </div>
              </div>

              {odemeTuru === 'kart' && (
                <div className="space-y-3.5">
                  <div className="relative rounded-2xl p-5 bg-gradient-to-br from-pine via-pine-light to-terracotta/90 text-linen shadow-lg overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-9 h-6 rounded-md bg-amber-200/80 border border-amber-100/50" />
                      <span className="font-mono text-xs tracking-widest uppercase text-linen/90 font-semibold">
                        {getCardBrand(kartBilgisi.kartNumarasi)}
                      </span>
                    </div>
                    <div className="font-mono text-lg sm:text-xl tracking-[0.18em] mb-5">
                      {kartBilgisi.kartNumarasi || '•••• •••• •••• ••••'}
                    </div>
                    <div className="flex items-end justify-between text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-widest text-linen/65 block">
                          Kart Sahibi
                        </span>
                        <span className="uppercase font-semibold tracking-wider">
                          {kartBilgisi.kartSahibi || 'AD SOYAD'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] uppercase tracking-widest text-linen/65 block">
                          Son Kullanma
                        </span>
                        <span className="font-mono font-semibold">
                          {(kartBilgisi.sonKullanmaAy || 'AA').padStart(2, '0')} /{' '}
                          {kartBilgisi.sonKullanmaYil ? kartBilgisi.sonKullanmaYil.slice(-2) : 'YY'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 rounded-2xl bg-linen/80 border border-hairline">
                    <input
                      type="text"
                      required
                      placeholder="Kart Üzerindeki Ad Soyad"
                      value={kartBilgisi.kartSahibi}
                      onChange={(e) => setKartBilgisi({ ...kartBilgisi, kartSahibi: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-white text-sm"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="0000 0000 0000 0000"
                      maxLength={19}
                      value={kartBilgisi.kartNumarasi}
                      onChange={(e) =>
                        setKartBilgisi({
                          ...kartBilgisi,
                          kartNumarasi: formatCardNumber(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-hairline bg-white text-sm font-mono tracking-wider"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        placeholder="Ay (12)"
                        maxLength={2}
                        value={kartBilgisi.sonKullanmaAy}
                        onChange={(e) =>
                          setKartBilgisi({
                            ...kartBilgisi,
                            sonKullanmaAy: e.target.value.replace(/\D/g, '').slice(0, 2),
                          })
                        }
                        className="px-3 py-2.5 rounded-xl border border-hairline bg-white text-sm font-mono"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        placeholder="Yıl (2030)"
                        maxLength={4}
                        value={kartBilgisi.sonKullanmaYil}
                        onChange={(e) =>
                          setKartBilgisi({
                            ...kartBilgisi,
                            sonKullanmaYil: e.target.value.replace(/\D/g, '').slice(0, 4),
                          })
                        }
                        className="px-3 py-2.5 rounded-xl border border-hairline bg-white text-sm font-mono"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        required
                        placeholder="CVC"
                        maxLength={4}
                        value={kartBilgisi.cvc}
                        onChange={(e) =>
                          setKartBilgisi({
                            ...kartBilgisi,
                            cvc: e.target.value.replace(/\D/g, '').slice(0, 4),
                          })
                        }
                        className="px-3 py-2.5 rounded-xl border border-hairline bg-white text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {user?.rol === 'yonetici' && (
                <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hataSimulasyonu}
                    onChange={(e) => setHataSimulasyonu(e.target.checked)}
                    className="mt-1"
                  />
                  <span className="text-xs text-amber-900">
                    <strong className="flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      İşlem Geri Alma (ROLLBACK) Simülasyonu
                    </strong>
                    İşaretlenirse tahsilat aşamasında hata simüle edilir ve tüm değişiklikler geri alınır.
                  </span>
                </label>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckOutKonaklama(null)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={checkOutSubmitting || tutarLoading}
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors disabled:opacity-60 cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-hairline overflow-hidden">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg text-linen font-semibold">
                {duzenlenenMisafirId ? `Misafir Düzenle (#${duzenlenenMisafirId})` : 'Yeni Misafir Kaydı'}
              </h3>
              <button
                onClick={() => setMisafirModalOpen(false)}
                className="text-linen/70 hover:text-white cursor-pointer"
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
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
                <input
                  required
                  placeholder="Soyad"
                  value={misafirForm.soyad}
                  onChange={(e) => setMisafirForm({ ...misafirForm, soyad: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
                <input
                  required
                  placeholder="TC / Pasaport No"
                  value={misafirForm.tcPasaport}
                  onChange={(e) => setMisafirForm({ ...misafirForm, tcPasaport: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
                <input
                  type="date"
                  required
                  value={misafirForm.dogumTarihi}
                  onChange={(e) => setMisafirForm({ ...misafirForm, dogumTarihi: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
                <input
                  required
                  placeholder="Telefon"
                  value={misafirForm.telefon}
                  onChange={(e) => setMisafirForm({ ...misafirForm, telefon: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="E-Posta"
                  value={misafirForm.eposta}
                  onChange={(e) => setMisafirForm({ ...misafirForm, eposta: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMisafirModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer"
                >
                  {duzenlenenMisafirId ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: MİSAFİRE E-POSTA GÖNDER */}
      {mailMisafir && (
        <div className="fixed inset-0 z-50 bg-pine/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-hairline overflow-hidden">
            <div className="bg-pine px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-linen font-semibold">Misafire E-posta Gönder</h3>
                <p className="text-xs text-terracotta">
                  Alıcı: {mailMisafir.ad} {mailMisafir.soyad} ({mailMisafir.eposta || mailMisafir.ePosta})
                </p>
              </div>
              <button
                onClick={() => setMailMisafir(null)}
                className="text-linen/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendMail} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-sage mb-1">Konu</label>
                <input
                  required
                  value={mailForm.konu}
                  onChange={(e) => setMailForm({ ...mailForm, konu: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-hairline bg-linen/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-sage mb-1">Mesajınız</label>
                <textarea
                  required
                  rows={5}
                  value={mailForm.mesaj}
                  onChange={(e) => setMailForm({ ...mailForm, mesaj: e.target.value })}
                  placeholder="Misafire iletmek istediğiniz bilgilendirme mesajını yazın..."
                  className="w-full px-4 py-3 rounded-xl border border-hairline bg-linen/50 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setMailMisafir(null)}
                  className="flex-1 py-2.5 rounded-full border border-hairline text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={mailSending}
                  className="flex-1 py-2.5 rounded-full bg-pine text-linen text-sm font-semibold hover:bg-terracotta transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {mailSending ? 'Gönderiliyor...' : 'E-postayı Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}