import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Moon } from 'lucide-react';

const AYLAR_UZUN = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const AYLAR_KISA = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

const GUNLER = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

const toYMD = (year, monthIndex, day) =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const parseYMD = (str) => {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
};

const formatDisplay = (str) => {
  const p = parseYMD(str);
  if (!p) return 'Tarih seçin';
  return `${p.day} ${AYLAR_KISA[p.month]} ${p.year}`;
};

const diffDays = (startStr, endStr) => {
  const a = parseYMD(startStr);
  const b = parseYMD(endStr);
  if (!a || !b) return 0;
  const da = Date.UTC(a.year, a.month, a.day);
  const db = Date.UTC(b.year, b.month, b.day);
  return Math.max(0, Math.round((db - da) / (1000 * 60 * 60 * 24)));
};

const buildMonthDays = (year, month) => {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7; // Pazartesi = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(toYMD(year, month, d));
  return cells;
};

export default function DateRangePicker({ giris, cikis, minDate, onChange }) {
  const containerRef = useRef(null);
  const now = new Date();
  const todayStr = toYMD(now.getFullYear(), now.getMonth(), now.getDate());
  const effectiveMin = minDate || todayStr;

  const initialParsed = parseYMD(giris) || { year: now.getFullYear(), month: now.getMonth() };
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: initialParsed.year, month: initialParsed.month });
  const [draftStart, setDraftStart] = useState(giris);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoverDate, setHoverDate] = useState(null);

  useEffect(() => {
    if (!open) {
      setDraftStart(giris);
      setSelectingEnd(false);
      setHoverDate(null);
    }
  }, [giris, open]);

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const secondMonth = useMemo(() => {
    const m = view.month + 1;
    return m > 11 ? { year: view.year + 1, month: 0 } : { year: view.year, month: m };
  }, [view]);

  const prevMonth = () => {
    setView((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: v.month - 1 }));
  };

  const nextMonth = () => {
    setView((v) => (v.month === 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: v.month + 1 }));
  };

  const handleDayClick = (dateStr) => {
    if (dateStr < effectiveMin) return;

    if (!selectingEnd) {
      setDraftStart(dateStr);
      setSelectingEnd(true);
      setHoverDate(null);
      return;
    }

    if (dateStr <= draftStart) {
      setDraftStart(dateStr);
      setHoverDate(null);
      return;
    }

    onChange({ giris: draftStart, cikis: dateStr });
    setSelectingEnd(false);
    setHoverDate(null);
    setOpen(false);
  };

  const rangeStart = selectingEnd ? draftStart : giris;
  const rangeEnd = selectingEnd ? (hoverDate && hoverDate > draftStart ? hoverDate : null) : cikis;
  const geceSayisi = diffDays(giris, cikis);

  const renderMonth = (year, month, hideOnMobile = false) => {
    const cells = buildMonthDays(year, month);
    return (
      <div className={hideOnMobile ? 'hidden md:block flex-1' : 'flex-1'}>
        <div className="text-center font-serif font-semibold text-sm text-pine mb-3">
          {AYLAR_UZUN[month]} {year}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {GUNLER.map((g) => (
            <span key={g} className="text-[11px] font-semibold text-sage py-1">
              {g}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {cells.map((dateStr, idx) => {
            if (!dateStr) return <div key={`e-${idx}`} />;

            const isDisabled = dateStr < effectiveMin;
            const isStart = dateStr === rangeStart;
            const isEnd = rangeEnd && dateStr === rangeEnd;
            const isInRange = rangeStart && rangeEnd && dateStr > rangeStart && dateStr < rangeEnd;
            const isToday = dateStr === todayStr;
            const dayNum = Number(dateStr.slice(-2));

            let btnClass =
              'w-9 h-9 mx-auto rounded-full text-xs font-medium flex items-center justify-center transition-all ';
            if (isDisabled) {
              btnClass += 'text-sage/35 cursor-not-allowed';
            } else if (isStart || isEnd) {
              btnClass += 'bg-terracotta text-linen font-bold shadow-sm cursor-pointer';
            } else if (isInRange) {
              btnClass += 'bg-terracotta/15 text-pine font-semibold rounded-none w-full cursor-pointer';
            } else {
              btnClass += 'text-pine hover:bg-stone cursor-pointer';
            }

            return (
              <div
                key={dateStr}
                className={`relative flex items-center justify-center ${
                  isInRange ? 'bg-terracotta/15' : ''
                } ${isStart && rangeEnd ? 'bg-gradient-to-r from-transparent to-terracotta/15' : ''} ${
                  isEnd && rangeStart ? 'bg-gradient-to-l from-transparent to-terracotta/15' : ''
                }`}
              >
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleDayClick(dateStr)}
                  onMouseEnter={() => selectingEnd && !isDisabled && setHoverDate(dateStr)}
                  className={btnClass}
                >
                  {dayNum}
                </button>
                {isToday && !isStart && !isEnd && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-terracotta" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Tıklanabilir Modern Tarih Aralığı Kutusu */}
      <button
        type="button"
        onClick={() => {
          const parsed = parseYMD(giris);
          if (parsed) setView({ year: parsed.year, month: parsed.month });
          setOpen((o) => !o);
        }}
        className={`w-full grid grid-cols-11 items-center rounded-2xl border transition-all text-left cursor-pointer overflow-hidden ${
          open
            ? 'border-terracotta bg-white ring-2 ring-terracotta/15'
            : 'border-hairline bg-linen/60 hover:border-terracotta/60 hover:bg-white'
        }`}
      >
        <div className="col-span-5 px-4 py-3 border-r border-hairline/80">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-sage">
            <Calendar className="w-3.5 h-3.5 text-terracotta" />
            Giriş
          </span>
          <span className="block text-sm font-semibold text-pine mt-0.5 truncate">
            {formatDisplay(giris)}
          </span>
        </div>

        <div className="col-span-4 px-4 py-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-sage">
            <Calendar className="w-3.5 h-3.5 text-terracotta" />
            Çıkış
          </span>
          <span className="block text-sm font-semibold text-pine mt-0.5 truncate">
            {formatDisplay(cikis)}
          </span>
        </div>

        <div className="col-span-2 pr-3 flex justify-end">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-terracotta/15 text-terracotta text-xs font-bold whitespace-nowrap">
            <Moon className="w-3 h-3" />
            {geceSayisi}G
          </span>
        </div>
      </button>

      {/* Açılır Çift Aylı Takvim Penceresi */}
      {open && (
        <div className="absolute left-0 top-full mt-2.5 z-50 w-full md:w-[600px] bg-white rounded-3xl border border-hairline shadow-2xl shadow-pine/15 p-5 animate-fade-up">
          {/* Üst Bilgi & Oklar */}
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-hairline">
            <button
              type="button"
              onClick={prevMonth}
              className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-pine hover:bg-linen cursor-pointer"
              aria-label="Önceki ay"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-medium text-sage">
              {selectingEnd ? (
                <>
                  <strong className="text-terracotta">{formatDisplay(draftStart)}</strong> için çıkış tarihini seçin
                </>
              ) : (
                'Giriş ve çıkış tarihlerini seçin'
              )}
            </span>

            <button
              type="button"
              onClick={nextMonth}
              className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-pine hover:bg-linen cursor-pointer"
              aria-label="Sonraki ay"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Takvim Izgarası (Mobilde 1 Ay, Masaüstünde 2 Ay) */}
          <div className="flex gap-6">
            {renderMonth(view.year, view.month, false)}
            {renderMonth(secondMonth.year, secondMonth.month, true)}
          </div>

          {/* Alt Durum Çubuğu */}
          <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between text-xs text-sage">
            <span>
              Seçili: <strong className="text-pine">{formatDisplay(giris)}</strong> →{' '}
              <strong className="text-pine">{formatDisplay(cikis)}</strong> ({geceSayisi} gece)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3.5 py-1.5 rounded-full bg-pine text-linen font-semibold hover:bg-terracotta transition-colors cursor-pointer"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}