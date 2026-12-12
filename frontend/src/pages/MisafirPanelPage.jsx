import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  History,
  BedDouble,
  XCircle,
  User,
  Phone,
  Mail,
  CreditCard,
  Cake,
  Shield,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const DURUM_STIL = {
  beklemede: 'bg-amber-100 text-amber-800 border-amber-200',
  onayli: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  iptal: 'bg-rose-100 text-rose-800 border-rose-200',
  tamamlandi: 'bg-slate-100 text-slate-700 border-slate-200',
};

const PAGE_SIZE = 10;

export default function MisafirPanelPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('rezervasyonlar');
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [konaklamalar, setKonaklamalar] = useState([]);
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);

  const [rezPage, setRezPage] = useState(1);
  const [konPage, setKonPage] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rezRes, konRes, profilRes] = await Promise.all([
        api.get('/rezervasyonlar'),
        api.get('/konaklamalar/benim'),
        api.get('/misafirler/profilim'),
      ]);
      setRezervasyonlar(rezRes.data || []);
      setKonaklamalar(konRes.data || []);
      setProfil(profilRes.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Veriler yüklenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm(`#${id} numaralı rezervasyonu iptal etmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
     await api.patch(`/rezervasyonlar/${id}/durum`, null, { params: { durum: 'iptal' } });
      toast.success(`#${id} numaralı rezervasyon iptal edildi.`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'İptal işlemi başarısız.');
    }
  };

  const pagedRezervasyonlar = rezervasyonlar.slice((rezPage - 1) * PAGE_SIZE, rezPage * PAGE_SIZE);
  const pagedKonaklamalar = konaklamalar.slice((konPage - 1) * PAGE_SIZE, konPage * PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
          Misafir Hesabı
        </span>
        <h1 className="text-3xl text-navy font-semibold mt-1">
          Hoş Geldiniz, {profil ? `${profil.ad} ${profil.soyad}` : user?.adSoyad || user?.kullaniciAdi}
        </h1>
      </div>

      {/* Sekmeler */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-cream pb-3">
        <button
          onClick={() => setTab('rezervasyonlar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            tab === 'rezervasyonlar'
              ? 'bg-navy text-ivory'
              : 'bg-white text-navy/70 border border-cream hover:bg-cream/50'
          }`}
        >
          <CalendarCheck className="w-4 h-4 text-gold" />
          Rezervasyonlarım ({rezervasyonlar.length})
        </button>

        <button
          onClick={() => setTab('konaklamalar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            tab === 'konaklamalar'
              ? 'bg-navy text-ivory'
              : 'bg-white text-navy/70 border border-cream hover:bg-cream/50'
          }`}
        >
          <History className="w-4 h-4 text-gold" />
          Geçmiş Konaklamalarım ({konaklamalar.length})
        </button>

        <button
          onClick={() => setTab('profil')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            tab === 'profil'
              ? 'bg-navy text-ivory'
              : 'bg-white text-navy/70 border border-cream hover:bg-cream/50'
          }`}
        >
          <User className="w-4 h-4 text-gold" />
          Profilim
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-cream/60 animate-pulse" />
          ))}
        </div>
      ) : tab === 'rezervasyonlar' ? (
        rezervasyonlar.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream p-10 text-center text-navy/65">
            Henüz rezervasyonunuz bulunmuyor.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden">
            <div className="divide-y divide-cream">
              {pagedRezervasyonlar.map((rez) => (
                <div
                  key={rez.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-ivory/40"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-ivory border border-cream flex items-center justify-center shrink-0">
                      <BedDouble className="w-6 h-6 text-gold-dark" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-navy">
                          Oda {rez.oda?.odaNumarasi} — {rez.oda?.odaTipi?.tipAdi}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                            DURUM_STIL[rez.durum] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {rez.durum}
                        </span>
                      </div>
                      <p className="text-sm text-navy/70 mt-1">
                        {rez.girisTarihi} → {rez.cikisTarihi} • {rez.kisiSayisi} Kişi • Rezervasyon #{rez.id}
                      </p>
                    </div>
                  </div>

                  {(rez.durum === 'beklemede' || rez.durum === 'onayli') && (
                    <button
                      onClick={() => handleCancel(rez.id)}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      İptal Et
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Pagination
              currentPage={rezPage}
              totalItems={rezervasyonlar.length}
              pageSize={PAGE_SIZE}
              onPageChange={setRezPage}
            />
          </div>
        )
      ) : tab === 'konaklamalar' ? (
        konaklamalar.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream p-10 text-center text-navy/65">
            Henüz kayıtlı konaklamanız bulunmuyor.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-cream overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-ivory text-navy/70 text-xs uppercase border-b border-cream">
                  <tr>
                    <th className="px-5 py-3.5">Konaklama #</th>
                    <th className="px-5 py-3.5">Oda</th>
                    <th className="px-5 py-3.5">Giriş Zamanı</th>
                    <th className="px-5 py-3.5">Çıkış Zamanı</th>
                    <th className="px-5 py-3.5">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {pagedKonaklamalar.map((k) => (
                    <tr key={k.id} className="hover:bg-ivory/40">
                      <td className="px-5 py-3.5 font-medium">#{k.id}</td>
                      <td className="px-5 py-3.5">
                        Oda {k.rezervasyon?.oda?.odaNumarasi} ({k.rezervasyon?.oda?.odaTipi?.tipAdi})
                      </td>
                      <td className="px-5 py-3.5">
                        {k.gercekGirisZamani ? new Date(k.gercekGirisZamani).toLocaleString('tr-TR') : '-'}
                      </td>
                      <td className="px-5 py-3.5">
                        {k.gercekCikisZamani ? new Date(k.gercekCikisZamani).toLocaleString('tr-TR') : '-'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            k.gercekCikisZamani
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {k.gercekCikisZamani ? 'Tamamlandı' : 'Aktif Konaklama'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={konPage}
              totalItems={konaklamalar.length}
              pageSize={PAGE_SIZE}
              onPageChange={setKonPage}
            />
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-cream shadow-sm overflow-hidden max-w-2xl">
          <div className="bg-navy px-6 py-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gold/20 border border-gold/40 flex items-center justify-center text-gold font-serif text-xl font-bold">
              {profil?.ad?.[0] || user?.kullaniciAdi?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl text-ivory font-semibold">
                {profil ? `${profil.ad} ${profil.soyad}` : user?.adSoyad}
              </h2>
              <p className="text-xs text-gold">Misafir #{profil?.id || user?.iliskiliId}</p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-ivory border border-cream">
              <span className="flex items-center gap-1.5 text-xs text-navy/55 mb-1">
                <CreditCard className="w-3.5 h-3.5 text-gold-dark" />
                TC Kimlik / Pasaport
              </span>
              <p className="font-medium text-navy">{profil?.tcPasaport || '-'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ivory border border-cream">
              <span className="flex items-center gap-1.5 text-xs text-navy/55 mb-1">
                <Cake className="w-3.5 h-3.5 text-gold-dark" />
                Doğum Tarihi
              </span>
              <p className="font-medium text-navy">{profil?.dogumTarihi || '-'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ivory border border-cream">
              <span className="flex items-center gap-1.5 text-xs text-navy/55 mb-1">
                <Phone className="w-3.5 h-3.5 text-gold-dark" />
                Telefon
              </span>
              <p className="font-medium text-navy">{profil?.telefon || '-'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ivory border border-cream">
              <span className="flex items-center gap-1.5 text-xs text-navy/55 mb-1">
                <Mail className="w-3.5 h-3.5 text-gold-dark" />
                E-Posta
              </span>
             <p className="font-medium text-navy break-all">{profil?.eposta || profil?.ePosta || '-'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ivory border border-cream sm:col-span-2">
              <span className="flex items-center gap-1.5 text-xs text-navy/55 mb-1">
                <Shield className="w-3.5 h-3.5 text-gold-dark" />
                Hesap Bilgileri
              </span>
              <p className="font-medium text-navy">
                Kullanıcı Adı: {user?.kullaniciAdi} • Rol: <span className="capitalize">{user?.rol}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}