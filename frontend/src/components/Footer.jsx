import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-ivory/75 border-t border-gold/20 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-4 h-4 text-gold" />
          <span className="font-serif text-base text-ivory">Grand Horizon Boutique Hotel</span>
        </div>
        <p className="text-center sm:text-right text-ivory/55">
          Otel Rezervasyon & Yönetim Sistemi • Spring Boot + MySQL 8 + React
        </p>
      </div>
    </footer>
  );
}