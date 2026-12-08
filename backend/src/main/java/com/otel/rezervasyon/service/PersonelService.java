package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.PersonelRequest;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Personel;
import com.otel.rezervasyon.entity.enums.Gorev;
import com.otel.rezervasyon.entity.enums.Rol;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.PersonelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PersonelService {

    private final PersonelRepository personelRepository;
    private final KullaniciRepository kullaniciRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Personel> listele() {
        return personelRepository.findAll();
    }

    public List<Personel> katGorevlileriniGetir() {
        return personelRepository.findByGorev(Gorev.kat_gorevlisi);
    }

    @Transactional
    public Personel ekle(PersonelRequest req) {
        if (kullaniciRepository.existsByKullaniciAdi(req.getKullaniciAdi().trim())) {
            throw new IllegalStateException("Bu kullanici adi zaten kayitli.");
        }

        Kullanici kullanici = new Kullanici();
        kullanici.setKullaniciAdi(req.getKullaniciAdi().trim());
        kullanici.setSifre(passwordEncoder.encode(req.getSifre()));
        kullanici.setRol(req.getGorev() == Gorev.yonetici ? Rol.yonetici : Rol.resepsiyon);
        Kullanici kayitliKullanici = kullaniciRepository.save(kullanici);

        Personel personel = new Personel();
        personel.setKullanici(kayitliKullanici);
        personel.setAd(req.getAd().trim());
        personel.setSoyad(req.getSoyad().trim());
        personel.setGorev(req.getGorev());
        personel.setIseGirisTarihi(req.getIseGirisTarihi() != null ? req.getIseGirisTarihi() : LocalDate.now());
        return personelRepository.save(personel);
    }

    public Personel guncelle(Integer id, PersonelRequest req) {
        Personel personel = personelRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Personel bulunamadi: " + id));
        personel.setAd(req.getAd().trim());
        personel.setSoyad(req.getSoyad().trim());
        personel.setGorev(req.getGorev());
        if (req.getIseGirisTarihi() != null) {
            personel.setIseGirisTarihi(req.getIseGirisTarihi());
        }
        return personelRepository.save(personel);
    }

    public void sil(Integer id) {
        if (!personelRepository.existsById(id)) {
            throw new IllegalArgumentException("Personel bulunamadi: " + id);
        }
        personelRepository.deleteById(id);
    }
}