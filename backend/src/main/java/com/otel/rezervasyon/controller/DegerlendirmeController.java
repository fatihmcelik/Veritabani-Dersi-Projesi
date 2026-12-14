package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.entity.Degerlendirme;
import com.otel.rezervasyon.entity.Konaklama;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.repository.DegerlendirmeRepository;
import com.otel.rezervasyon.repository.KonaklamaRepository;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.MisafirRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/degerlendirmeler")
@RequiredArgsConstructor
public class DegerlendirmeController {

    private final DegerlendirmeRepository degerlendirmeRepository;
    private final KonaklamaRepository konaklamaRepository;
    private final KullaniciRepository kullaniciRepository;
    private final MisafirRepository misafirRepository;

    private Misafir aktifMisafiriGetir(Authentication auth) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(auth.getName())
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));
        return misafirRepository.findByKullaniciId(kullanici.getId())
                .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadı."));
    }

    private String maskele(String ad, String soyad) {
        String temizAd = (ad != null && !ad.isBlank()) ? ad.trim() : "Misafir";
        String soyadBas = (soyad != null && !soyad.isBlank())
                ? soyad.trim().substring(0, 1).toUpperCase() + "."
                : "";
        return (temizAd + " " + soyadBas).trim();
    }

    @GetMapping("/ozet")
    public ResponseEntity<Object> ozet() {
        List<Degerlendirme> tumu = degerlendirmeRepository.findAll();
        double genelOrtalama = tumu.stream()
                .mapToInt(Degerlendirme::getPuan)
                .average()
                .orElse(0.0);

        Map<String, List<Degerlendirme>> tipeGore = new HashMap<>();
        for (Degerlendirme d : tumu) {
            String tipAdi = d.getKonaklama().getRezervasyon().getOda().getOdaTipi().getTipAdi();
            tipeGore.computeIfAbsent(tipAdi, k -> new ArrayList<>()).add(d);
        }

        Map<String, Map<String, Object>> kategoriPuanlari = new HashMap<>();
        tipeGore.forEach((tipAdi, liste) -> {
            double ort = liste.stream().mapToInt(Degerlendirme::getPuan).average().orElse(0.0);
            kategoriPuanlari.put(tipAdi, Map.of(
                    "ortalama", Math.round(ort * 10.0) / 10.0,
                    "adet", liste.size()
            ));
        });

        return ResponseEntity.ok(Map.of(
                "genelOrtalama", Math.round(genelOrtalama * 10.0) / 10.0,
                "toplamYorum", tumu.size(),
                "kategoriler", kategoriPuanlari
        ));
    }

    @GetMapping("/liste")
    public ResponseEntity<Object> liste() {
        List<Degerlendirme> tumu = new ArrayList<>(degerlendirmeRepository.findAll());
        tumu.sort((a, b) -> {
            if (a.getOlusturmaZamani() == null && b.getOlusturmaZamani() == null) {
                return 0;
            }
            if (a.getOlusturmaZamani() == null) {
                return 1;
            }
            if (b.getOlusturmaZamani() == null) {
                return -1;
            }
            return b.getOlusturmaZamani().compareTo(a.getOlusturmaZamani());
        });

        List<Object> sonuc = new ArrayList<>();
        for (Degerlendirme d : tumu) {
            Misafir m = d.getKonaklama().getRezervasyon().getMisafir();
            Oda oda = d.getKonaklama().getRezervasyon().getOda();

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", d.getId());
            item.put("puan", d.getPuan());
            item.put("yorum", d.getYorum() != null ? d.getYorum() : "");
            item.put("tarih", d.getOlusturmaZamani());
            item.put("misafir", maskele(m.getAd(), m.getSoyad()));
            item.put("odaTipi", oda.getOdaTipi().getTipAdi());
            item.put("odaNumarasi", oda.getOdaNumarasi());
            sonuc.add(item);
        }

        return ResponseEntity.ok(sonuc);
    }

    @GetMapping("/benim")
    public ResponseEntity<Object> benim(Authentication auth) {
        Misafir misafir = aktifMisafiriGetir(auth);
        return ResponseEntity.ok(degerlendirmeRepository.findByKonaklamaRezervasyonMisafirId(misafir.getId()));
    }

    @PostMapping
    public ResponseEntity<Object> olustur(@RequestBody Map<String, Object> body, Authentication auth) {
        Misafir misafir = aktifMisafiriGetir(auth);

        Integer konaklamaId = Integer.valueOf(body.get("konaklamaId").toString());
        Integer puan = Integer.valueOf(body.get("puan").toString());
        String yorum = body.get("yorum") != null ? body.get("yorum").toString().trim() : "";

        if (puan < 1 || puan > 5) {
            throw new IllegalArgumentException("Puan 1 ile 5 arasında olmalıdır.");
        }

        Konaklama konaklama = konaklamaRepository.findById(konaklamaId)
                .orElseThrow(() -> new IllegalArgumentException("Konaklama bulunamadı."));

        if (!konaklama.getRezervasyon().getMisafir().getId().equals(misafir.getId())) {
            throw new IllegalArgumentException("Sadece kendi konaklamanızı puanlayabilirsiniz.");
        }
        if (konaklama.getGercekCikisZamani() == null) {
            throw new IllegalArgumentException("Otelden çıkış (check-out) tamamlanmadan puanlama yapılamaz.");
        }
        if (degerlendirmeRepository.findByKonaklamaId(konaklamaId).isPresent()) {
            throw new IllegalArgumentException("Bu konaklama için daha önce puan verdiniz.");
        }

        Degerlendirme d = new Degerlendirme();
        d.setKonaklama(konaklama);
        d.setPuan(puan);
        d.setYorum(yorum);
        return ResponseEntity.ok(degerlendirmeRepository.save(d));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> sil(@PathVariable Integer id) {
        if (!degerlendirmeRepository.existsById(id)) {
            throw new IllegalArgumentException("Değerlendirme bulunamadı.");
        }
        degerlendirmeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("mesaj", "Değerlendirme silindi."));
    }
}