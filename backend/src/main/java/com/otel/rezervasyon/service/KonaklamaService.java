package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.CheckInRequest;
import com.otel.rezervasyon.dto.CheckOutRequest;
import com.otel.rezervasyon.dto.EkHizmetEkleRequest;
import com.otel.rezervasyon.entity.*;
import com.otel.rezervasyon.entity.enums.OdemeTuru;
import com.otel.rezervasyon.entity.enums.RezervasyonDurum;
import com.otel.rezervasyon.repository.*;
import lombok.RequiredArgsConstructor;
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

        // Kayit aninda trg_konaklama_checkin trigger'i odayi otomatik 'dolu' yapar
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

    @Transactional
    public Map<String, Object> checkOutVeOdemeYap(Integer konaklamaId, CheckOutRequest request) {
        Konaklama konaklama = konaklamaRepository.findById(konaklamaId)
                .orElseThrow(() -> new IllegalArgumentException("Konaklama bulunamadi: " + konaklamaId));

        if (konaklama.getGercekCikisZamani() != null) {
            throw new IllegalStateException("Bu konaklama icin zaten check-out yapilmis.");
        }
        if (request.getOdemeTutari() == null || request.getOdemeTutari().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Odeme tutari 0'dan buyuk olmalidir.");
        }
        if (request.getOdemeTuru() == null) {
            throw new IllegalArgumentException("Odeme turu (nakit/kart) zorunludur.");
        }

        // 1. Adim: Check-out saatini isle 
        konaklama.setGercekCikisZamani(LocalDateTime.now());
        konaklamaRepository.saveAndFlush(konaklama);

        if (Boolean.TRUE.equals(request.getHataSimulasyonu())) {
            throw new IllegalStateException("Odeme sirasinda simule edilen hata olustu! Tum islemler geri alindi (ROLLBACK).");
        }

        // 2. Adim: Kart odemesiyse iyzico Sandbox'tan tahsilat yap 
        String iyzicoPaymentId = null;
        if (request.getOdemeTuru() == OdemeTuru.kart) {
            iyzicoPaymentId = iyzicoService.kartIleOdemeAl(konaklama, request.getOdemeTutari(), request.getKartBilgisi());
        }

        // 3. Adim: Odemeyi veritabanina kaydet 
        Odeme odeme = new Odeme();
        odeme.setKonaklama(konaklama);
        odeme.setTutar(request.getOdemeTutari());
        odeme.setOdemeTuru(request.getOdemeTuru());
        odeme.setTarih(LocalDateTime.now());
        Odeme kayitliOdeme = odemeRepository.save(odeme);

        // 4. Adim: Misafire check-out ve odeme makbuzu maili gonder
        Misafir misafir = konaklama.getRezervasyon().getMisafir();
        String icerik = "Sayin " + misafir.getAd() + " " + misafir.getSoyad() + ",\n\n"
                + "Oda " + konaklama.getRezervasyon().getOda().getOdaNumarasi() + " icin check-out ve "
                + kayitliOdeme.getTutar() + " TL (" + kayitliOdeme.getOdemeTuru() + ") tutarindaki odemeniz alinmistir.\n"
                + (iyzicoPaymentId != null ? "iyzico Islem No: " + iyzicoPaymentId + "\n" : "")
                + "Bizi tercih ettiginiz icin tesekkur ederiz.";
        mailService.mailGonder(misafir.getEPosta(), "Check-out ve Odeme Bilgilendirmesi", icerik);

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
}