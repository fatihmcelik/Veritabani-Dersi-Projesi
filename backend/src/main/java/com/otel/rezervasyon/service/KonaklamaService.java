package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.CheckInRequest;
import com.otel.rezervasyon.dto.CheckOutRequest;
import com.otel.rezervasyon.dto.EkHizmetEkleRequest;
import com.otel.rezervasyon.entity.*;
import com.otel.rezervasyon.entity.enums.OdemeTuru;
import com.otel.rezervasyon.entity.enums.RezervasyonDurum;
import com.otel.rezervasyon.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class KonaklamaService {

    private final KonaklamaRepository konaklamaRepository;
    private final RezervasyonRepository rezervasyonRepository;
    private final KullaniciRepository kullaniciRepository;
    private final MisafirRepository misafirRepository;
    private final PersonelRepository personelRepository;
    private final EkHizmetRepository ekHizmetRepository;
    private final KonaklamaHizmetiRepository konaklamaHizmetiRepository;
    private final OdemeRepository odemeRepository;
    private final OtelProcedureViewRepository procedureViewRepository;
    private final IyzicoService iyzicoService;
    private final MailService mailService;

    public List<Konaklama> aktifKonaklamalariGetir() {
        return konaklamaRepository.findByGercekCikisZamaniIsNull();
    }

    public List<Konaklama> benimKonaklamalarim(String kullaniciAdi) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));
        Misafir misafir = misafirRepository.findByKullaniciId(kullanici.getId())
                .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadi."));
        return konaklamaRepository.findByRezervasyonMisafirIdOrderByGercekGirisZamaniDesc(misafir.getId());
    }

    @Transactional(rollbackFor = Exception.class)
    public Konaklama checkInYap(CheckInRequest request, String kullaniciAdi) {
        Rezervasyon rezervasyon = rezervasyonRepository.findById(request.getRezervasyonId())
                .orElseThrow(() -> new IllegalArgumentException("Rezervasyon bulunamadi: " + request.getRezervasyonId()));

        if (rezervasyon.getDurum() != RezervasyonDurum.onayli) {
            throw new IllegalStateException("Sadece 'onayli' durumdaki rezervasyonlar icin check-in yapilabilir.");
        }
        if (konaklamaRepository.findByRezervasyonId(rezervasyon.getId()).isPresent()) {
            throw new IllegalStateException("Bu rezervasyon icin zaten check-in yapilmis.");
        }

        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));
        Personel personel = personelRepository.findByKullaniciId(kullanici.getId())
                .orElseThrow(() -> new IllegalArgumentException("Islem yapan personel kaydi bulunamadi."));

        Konaklama konaklama = new Konaklama();
        konaklama.setRezervasyon(rezervasyon);
        konaklama.setGercekGirisZamani(LocalDateTime.now());
        konaklama.setGercekCikisZamani(null);
        konaklama.setIslemYapanPersonel(personel);

        return konaklamaRepository.save(konaklama);
    }

    public KonaklamaHizmeti ekHizmetEkle(Integer konaklamaId, EkHizmetEkleRequest request) {
        Konaklama konaklama = konaklamaRepository.findById(konaklamaId)
                .orElseThrow(() -> new IllegalArgumentException("Konaklama bulunamadi: " + konaklamaId));

        if (konaklama.getGercekCikisZamani() != null) {
            throw new IllegalStateException("Check-out yapilmis konaklamaya ek hizmet eklenemez.");
        }

        EkHizmet ekHizmet = ekHizmetRepository.findById(request.getEkHizmetId())
                .orElseThrow(() -> new IllegalArgumentException("Ek hizmet bulunamadi: " + request.getEkHizmetId()));

        KonaklamaHizmeti kayit = new KonaklamaHizmeti();
        kayit.setKonaklama(konaklama);
        kayit.setEkHizmet(ekHizmet);
        kayit.setAdet(request.getAdet() != null && request.getAdet() > 0 ? request.getAdet() : 1);
        kayit.setTarih(LocalDateTime.now());

        return konaklamaHizmetiRepository.save(kayit);
    }

    public Object tutarHesapla(Integer konaklamaId) {
        return procedureViewRepository.konaklamaTutariHesapla(konaklamaId);
    }

    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> checkOutVeOdemeYap(Integer konaklamaId, CheckOutRequest request, Authentication authentication) {
        // Cifte odemeyi onlemek icin konaklama satirini kilitle (SELECT ... FOR UPDATE)
        Konaklama konaklama = konaklamaRepository.findByIdForUpdate(konaklamaId)
                .orElseThrow(() -> new IllegalArgumentException("Konaklama bulunamadi: " + konaklamaId));

        if (konaklama.getGercekCikisZamani() != null) {
            throw new IllegalStateException("Bu konaklama icin zaten check-out yapilmis.");
        }
        if (request.getOdemeTuru() == null) {
            throw new IllegalArgumentException("Odeme turu (nakit/kart) zorunludur.");
        }

        boolean yoneticiMi = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_YONETICI".equals(a.getAuthority()));
        if (Boolean.TRUE.equals(request.getHataSimulasyonu()) && !yoneticiMi) {
            throw new IllegalStateException("Hata simulasyonu sadece yonetici yetkisiyle kullanilabilir.");
        }

        // Tutari istemciden degil dogrudan veritabani Stored Procedure'unden hesapla
        BigDecimal odenecekTutar = spTutariniCoz(procedureViewRepository.konaklamaTutariHesapla(konaklamaId));
        if (odenecekTutar.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalStateException("Hesaplanan odeme tutari 0'dan buyuk olmalidir.");
        }

        // 1. Adim: Check-out saatini isle (trg_konaklama_checkout odayi 'temizlikte', rezervasyonu 'tamamlandi' yapar)
        konaklama.setGercekCikisZamani(LocalDateTime.now());
        konaklamaRepository.saveAndFlush(konaklama);

        if (Boolean.TRUE.equals(request.getHataSimulasyonu())) {
            throw new IllegalStateException("Odeme sirasinda simule edilen hata olustu! Tum islemler geri alindi (ROLLBACK).");
        }

        // 2. Adim: Kart odemesiyse iyzico Sandbox'tan tahsilat yap (Reddedilirse exception firlar -> ROLLBACK!)
        String iyzicoPaymentId = null;
        if (request.getOdemeTuru() == OdemeTuru.kart) {
            iyzicoPaymentId = iyzicoService.kartIleOdemeAl(konaklama, odenecekTutar, request.getKartBilgisi());
        }

        // 3. Adim: Odemeyi veritabanina kaydet (trg_odeme_log_insert IslemLog'a yazar)
        Odeme odeme = new Odeme();
        odeme.setKonaklama(konaklama);
        odeme.setTutar(odenecekTutar);
        odeme.setOdemeTuru(request.getOdemeTuru());
        odeme.setTarih(LocalDateTime.now());
        Odeme kayitliOdeme = odemeRepository.save(odeme);

        // 4. Adim: Mail sadece transaction basariyla COMMIT edildikten sonra gonderilir
        Misafir misafir = konaklama.getRezervasyon().getMisafir();
        String icerik = "Sayin " + misafir.getAd() + " " + misafir.getSoyad() + ",\n\n"
                + "Oda " + konaklama.getRezervasyon().getOda().getOdaNumarasi() + " icin check-out ve "
                + kayitliOdeme.getTutar() + " TL (" + kayitliOdeme.getOdemeTuru() + ") tutarindaki odemeniz alinmistir.\n"
                + (iyzicoPaymentId != null ? "iyzico Islem No: " + iyzicoPaymentId + "\n" : "")
                + "Bizi tercih ettiginiz icin tesekkur ederiz.";
        mailService.mailGonderCommitSonrasi(misafir.getEPosta(), "Check-out ve Odeme Bilgilendirmesi", icerik);

        Map<String, Object> sonuc = new LinkedHashMap<>();
        sonuc.put("mesaj", "Check-out ve odeme basariyla tamamlandi.");
        sonuc.put("konaklamaId", konaklama.getId());
        sonuc.put("odemeId", kayitliOdeme.getId());
        sonuc.put("iyzicoPaymentId", iyzicoPaymentId);
        sonuc.put("odenenTutar", kayitliOdeme.getTutar());
        sonuc.put("odemeTuru", kayitliOdeme.getOdemeTuru());
        sonuc.put("cikisZamani", konaklama.getGercekCikisZamani());
        return sonuc;
    }

    private BigDecimal spTutariniCoz(Object spSonuc) {
        Object satirObj = spSonuc;
        if (spSonuc instanceof List<?> liste) {
            if (liste.isEmpty()) {
                throw new IllegalStateException("Konaklama tutari SP tarafindan hesaplanamadi.");
            }
            satirObj = liste.get(0);
        }
        if (satirObj instanceof Map<?, ?> satir) {
            String[] oncelikliAlanlar = {"kalan_tutar", "genel_toplam", "toplam_tutar", "odenecek_tutar", "tutar"};
            for (String hedef : oncelikliAlanlar) {
                for (Map.Entry<?, ?> entry : satir.entrySet()) {
                    if (entry.getKey() != null && entry.getKey().toString().equalsIgnoreCase(hedef) && entry.getValue() != null) {
                        return new BigDecimal(entry.getValue().toString());
                    }
                }
            }
            throw new IllegalStateException("SP tutar alani bulunamadi. Donen alanlar: " + satir.keySet());
        }
        throw new IllegalStateException("Konaklama tutari SP sonucu okunamadi.");
    }
}