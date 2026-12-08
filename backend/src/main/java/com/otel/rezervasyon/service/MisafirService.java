package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.MisafirRequest;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.MisafirRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MisafirService {

    private final MisafirRepository misafirRepository;
    private final KullaniciRepository kullaniciRepository;

    public List<Misafir> misafirleriListele(String arama) {
        if (arama != null && !arama.isBlank()) {
            return misafirRepository.findByAdContainingIgnoreCaseOrSoyadContainingIgnoreCase(arama.trim(), arama.trim());
        }
        return misafirRepository.findAll();
    }

    public Misafir misafirGetir(Integer id) {
        return misafirRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Misafir bulunamadi: " + id));
    }

    public Misafir profilim(String kullaniciAdi) {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanici bulunamadi."));
        return misafirRepository.findByKullaniciId(kullanici.getId())
                .orElseThrow(() -> new IllegalArgumentException("Misafir profili bulunamadi."));
    }

    public Misafir misafirEkle(MisafirRequest req) {
        if (misafirRepository.findByTcPasaport(req.getTcPasaport().trim()).isPresent()) {
            throw new IllegalStateException("Bu TC/Pasaport numarasi ile kayitli bir misafir zaten var.");
        }
        Misafir misafir = new Misafir();
        misafir.setAd(req.getAd().trim());
        misafir.setSoyad(req.getSoyad().trim());
        misafir.setTcPasaport(req.getTcPasaport().trim());
        misafir.setTelefon(req.getTelefon());
        misafir.setEPosta(req.getEposta());
        misafir.setDogumTarihi(req.getDogumTarihi());
        return misafirRepository.save(misafir);
    }

    public Misafir misafirGuncelle(Integer id, MisafirRequest req) {
        Misafir misafir = misafirGetir(id);
        misafir.setAd(req.getAd().trim());
        misafir.setSoyad(req.getSoyad().trim());
        misafir.setTcPasaport(req.getTcPasaport().trim());
        misafir.setTelefon(req.getTelefon());
        misafir.setEPosta(req.getEposta());
        misafir.setDogumTarihi(req.getDogumTarihi());
        return misafirRepository.save(misafir);
    }
}