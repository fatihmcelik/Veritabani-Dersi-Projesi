import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-pine text-linen/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-linen/10">
          {/* Marka */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-terracotta text-linen font-serif font-semibold flex items-center justify-center">
                FMÇ
              </span>
              <div>
                <span className="font-serif text-lg text-linen block leading-none">
                  FMÇ Suites
                </span>
                <span className="text-[10px] uppercase tracking-[0.25em] text-linen/55">
                  Boutique Hotel
                </span>
              </div>
            </div>
            <p className="text-xs text-linen/65 leading-relaxed">
              Doğal dokular, dingin mimari ve kişiye özel misafirperverlik anlayışıyla şehir temposundan uzak seçkin bir konaklama deneyimi.
            </p>
          </div>

          {/* Keşfet */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-linen mb-4">
              Keşfet
            </h4>
            <ul className="space-y-2.5 text-xs text-linen/70">
              <li>
                <Link to="/" className="hover:text-terracotta transition-colors">
                  Odalar & Müsaitlik
                </Link>
              </li>
              <li>
                <a href="/#planlayici" className="hover:text-terracotta transition-colors">
                  Konaklama Planlayıcı
                </a>
              </li>
              <li>
                <a href="/#sss" className="hover:text-terracotta transition-colors">
                  Sıkça Sorulan Sorular
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-terracotta transition-colors">
                  Misafir Üyeliği
                </Link>
              </li>
            </ul>
          </div>

          {/* Saatler */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-linen mb-4">
              Konaklama Saatleri
            </h4>
            <ul className="space-y-2.5 text-xs text-linen/70">
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-terracotta shrink-0" />
                Giriş (Check-in): 14:00 sonrası
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-terracotta shrink-0" />
                Çıkış (Check-out): 12:00 öncesi
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-terracotta shrink-0" />
                Resepsiyon & Concierge: 7/24 Açık
              </li>
            </ul>
          </div>

          {/* İletişim */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-linen mb-4">
              İletişim
            </h4>
            <ul className="space-y-2.5 text-xs text-linen/70">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0 mt-0.5" />
                Sahil Yolu Cad. No: 42, Trabzon / Türkiye
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-terracotta shrink-0" />
                +90 (462) 555 04 61
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-terracotta shrink-0" />
                rezervasyon@fmcsuites.com
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-linen/50">
          <p>© {new Date().getFullYear()} FMÇ Suites. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-5">
            <span>Gizlilik Politikası</span>
            <span>İptal Koşulları</span>
            <span>KVKK</span>
          </div>
        </div>
      </div>
    </footer>
  );
}