package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.RezervasyonRequest;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.entity.Rezervasyon;
import com.otel.rezervasyon.entity.enums.RezervasyonDurum;
import com.otel.rezervasyon.entity.enums.Rol;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.MisafirRepository;
import com.otel.rezervasyon.repository.OdaRepository;
import com.otel.rezervasyon.repository.RezervasyonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RezervasyonService {

    private final RezervasyonRepository rezervasyonRepository;
    private final KullaniciRepository kullaniciRepository;
    private final MisafirRepository misafirRepository;
    private final OdaRepository odaRepository;
    private final MailService mailService;

    @Transactional(rollbackFor = Exception.class)
    public Rezervasyon rezervasyonOlustur(RezervasyonRequest request, String kullaniciAdi) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));

        Misafir misafir;
        if (kullanici.getRol() == Rol.misafir) {
            misafir = misafirRepository.findByKullaniciId(kullanici.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadi."));
        } else {
            if (request.getMisafirId() == null) {
                throw new IllegalArgumentException("Personel rezervasyonu icin misafirId zorunludur.");
            }
            misafir = misafirRepository.findById(request.getMisafirId())
                    .orElseThrow(() -> new IllegalArgumentException("Misafir bulunamadi: " + request.getMisafirId()));
        }

        // Eszamanli cifte rezervasyon yarisini (race condition) onlemek icin Oda satirini kilitle
        Oda oda = odaRepository.findByIdForUpdate(request.getOdaId())
                .orElseThrow(() -> new IllegalArgumentException("Oda bulunamadi: " + request.getOdaId()));

        if (request.getKisiSayisi() == null || request.getKisiSayisi() < 1) {
            throw new IllegalArgumentException("Kisi sayisi en az 1 olmalidir.");
        }
        if (request.getKisiSayisi() > oda.getOdaTipi().getKapasite()) {
            throw new IllegalArgumentException("Kisi sayisi oda kapasitesini (" + oda.getOdaTipi().getKapasite() + ") asiyor.");
        }

        Rezervasyon rezervasyon = new Rezervasyon();
        rezervasyon.setMisafir(misafir);
        rezervasyon.setOda(oda);
        rezervasyon.setGirisTarihi(request.getGirisTarihi());
        rezervasyon.setCikisTarihi(request.getCikisTarihi());
        rezervasyon.setKisiSayisi(request.getKisiSayisi());
        rezervasyon.setDurum(kullanici.getRol() == Rol.misafir ? RezervasyonDurum.beklemede : RezervasyonDurum.onayli);

        Rezervasyon kayitli = rezervasyonRepository.saveAndFlush(rezervasyon);

        mailService.mailGonderCommitSonrasi(
                misafir.getEPosta(),
                "Rezervasyonunuz Olusturuldu (#" + kayitli.getId() + ")",
                "Sayin " + misafir.getAd() + " " + misafir.getSoyad() + ",\n"
                        + kayitli.getGirisTarihi() + " - " + kayitli.getCikisTarihi()
                        + " tarihleri icin Oda " + oda.getOdaNumarasi() + " rezervasyonunuz alindi. Durum: " + kayitli.getDurum()
        );

        return kayitli;
    }

    public List<Rezervasyon> rezervasyonlariListele(String kullaniciAdi) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));

        if (kullanici.getRol() == Rol.misafir) {
            Misafir misafir = misafirRepository.findByKullaniciId(kullanici.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadi."));
            return rezervasyonRepository.findByMisafirIdOrderByOlusturmaTarihiDesc(misafir.getId());
        }
        return rezervasyonRepository.findAll();
    }

    @Transactional(rollbackFor = Exception.class)
    public Rezervasyon durumGuncelle(Integer rezervasyonId, RezervasyonDurum yeniDurum, String kullaniciAdi) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));

        Rezervasyon rezervasyon = rezervasyonRepository.findById(rezervasyonId)
                .orElseThrow(() -> new IllegalArgumentException("Rezervasyon bulunamadi: " + rezervasyonId));

        if (kullanici.getRol() == Rol.misafir) {
            Misafir misafir = misafirRepository.findByKullaniciId(kullanici.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadi."));
            if (!rezervasyon.getMisafir().getId().equals(misafir.getId())) {
                throw new IllegalStateException("Sadece kendi rezervasyonunuzda islem yapabilirsiniz.");
            }
            if (yeniDurum != RezervasyonDurum.iptal) {
                throw new IllegalStateException("Misafirler sadece iptal islemi yapabilir.");
            }
        }

        // Iptalden onayli/beklemede durumuna geciste eszamanli cakismayi onlemek icin Oda satirini kilitle
        if (yeniDurum == RezervasyonDurum.onayli || yeniDurum == RezervasyonDurum.beklemede) {
            odaRepository.findByIdForUpdate(rezervasyon.getOda().getId());
        }

        rezervasyon.setDurum(yeniDurum);
        Rezervasyon guncel = rezervasyonRepository.saveAndFlush(rezervasyon);

        mailService.mailGonderCommitSonrasi(
                guncel.getMisafir().getEPosta(),
                "Rezervasyon Durumu Guncellendi (#" + guncel.getId() + ")",
                "Sayin " + guncel.getMisafir().getAd() + " " + guncel.getMisafir().getSoyad() + ",\n"
                        + "#" + guncel.getId() + " numarali rezervasyonunuzun yeni durumu: " + guncel.getDurum()
        );

        return guncel;
    }
}