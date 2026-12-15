package com.otel.rezervasyon.service;

import com.otel.rezervasyon.config.JwtService;
import com.otel.rezervasyon.dto.AuthResponse;
import com.otel.rezervasyon.dto.LoginRequest;
import com.otel.rezervasyon.dto.RegisterRequest;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.entity.Personel;
import com.otel.rezervasyon.entity.enums.Rol;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.MisafirRepository;
import com.otel.rezervasyon.repository.PersonelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final KullaniciRepository kullaniciRepository;
    private final MisafirRepository misafirRepository;
    private final PersonelRepository personelRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final MailService mailService;

    private final Map<String, SifreSifirlamaKodu> sifirlamaKodlari = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    private static class SifreSifirlamaKodu {
        final String kod;
        final LocalDateTime sonGecerlilik;

        SifreSifirlamaKodu(String kod, LocalDateTime sonGecerlilik) {
            this.kod = kod;
            this.sonGecerlilik = sonGecerlilik;
        }
    }

    private static class HesapBilgisi {
        final Kullanici kullanici;
        final String eposta;

        HesapBilgisi(Kullanici kullanici, String eposta) {
            this.kullanici = kullanici;
            this.eposta = eposta;
        }
    }

    private boolean sifreEslesiyorMu(String girilenSifre, String kayitliSifre) {
        if (kayitliSifre.startsWith("$2a$") || kayitliSifre.startsWith("$2b$") || kayitliSifre.startsWith("$2y$")) {
            return passwordEncoder.matches(girilenSifre, kayitliSifre);
        }
        return kayitliSifre.equals(girilenSifre);
    }

    private HesapBilgisi hesapVeEpostaBul(String kimlik) {
        if (kimlik == null || kimlik.isBlank()) {
            throw new IllegalArgumentException("Kullanıcı adı veya e-posta adresi zorunludur.");
        }
        String temiz = kimlik.trim();

        Optional<Kullanici> kullaniciOpt = kullaniciRepository.findByKullaniciAdi(temiz);
        if (kullaniciOpt.isPresent()) {
            Kullanici k = kullaniciOpt.get();
            if (k.getRol() != Rol.misafir) {
                throw new IllegalStateException("Personel hesaplarının şifre sıfırlama işlemi yönetici tarafından yapılır.");
            }
            Misafir m = misafirRepository.findByKullaniciId(k.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Bu hesaba bağlı misafir profili bulunamadı."));
            if (m.getEPosta() == null || m.getEPosta().isBlank()) {
                throw new IllegalArgumentException("Hesabınızda kayıtlı e-posta adresi bulunmuyor.");
            }
            return new HesapBilgisi(k, m.getEPosta().trim());
        }

        Optional<Misafir> misafirOpt = misafirRepository.findByEposta(temiz);
        if (misafirOpt.isPresent()) {
            Misafir m = misafirOpt.get();
            if (m.getKullanici() == null) {
                throw new IllegalArgumentException("Bu e-posta adresine bağlı bir kullanıcı hesabı bulunamadı.");
            }
            return new HesapBilgisi(m.getKullanici(), m.getEPosta().trim());
        }

        throw new IllegalArgumentException("Bu kullanıcı adı veya e-posta adresiyle kayıtlı hesap bulunamadı.");
    }

    private String maskeleEposta(String eposta) {
        int atIndex = eposta.indexOf('@');
        if (atIndex <= 1) {
            return "***" + (atIndex >= 0 ? eposta.substring(atIndex) : "");
        }
        int goster = Math.min(2, atIndex);
        return eposta.substring(0, goster) + "***" + eposta.substring(atIndex);
    }

    public AuthResponse login(LoginRequest request) {
        if (request.getKullaniciAdi() == null || request.getSifre() == null) {
            throw new IllegalArgumentException("Kullanici adi ve sifre zorunludur.");
        }

        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(request.getKullaniciAdi().trim())
                .orElseThrow(() -> new IllegalArgumentException("Kullanici adi veya sifre hatali."));

        String kayitliSifre = kullanici.getSifre();
        boolean sifreDogru = sifreEslesiyorMu(request.getSifre(), kayitliSifre);

        if (sifreDogru && !(kayitliSifre.startsWith("$2a$") || kayitliSifre.startsWith("$2b$") || kayitliSifre.startsWith("$2y$"))) {
            kullanici.setSifre(passwordEncoder.encode(request.getSifre()));
            kullaniciRepository.save(kullanici);
        }

        if (!sifreDogru) {
            throw new IllegalArgumentException("Kullanici adi veya sifre hatali.");
        }

        Integer iliskiliId = null;
        String adSoyad = kullanici.getKullaniciAdi();

        if (kullanici.getRol() == Rol.misafir) {
            Misafir m = misafirRepository.findByKullaniciId(kullanici.getId()).orElse(null);
            if (m != null) {
                iliskiliId = m.getId();
                adSoyad = m.getAd() + " " + m.getSoyad();
            }
        } else {
            Personel p = personelRepository.findByKullaniciId(kullanici.getId()).orElse(null);
            if (p != null) {
                iliskiliId = p.getId();
                adSoyad = p.getAd() + " " + p.getSoyad();
            }
        }

        String token = jwtService.generateToken(kullanici.getKullaniciAdi(), kullanici.getRol().name());
        return new AuthResponse(
                token,
                kullanici.getId(),
                kullanici.getKullaniciAdi(),
                kullanici.getRol().name(),
                iliskiliId,
                adSoyad
        );
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getKullaniciAdi() == null || request.getKullaniciAdi().isBlank()
                || request.getSifre() == null || request.getSifre().isBlank()) {
            throw new IllegalArgumentException("Kullanici adi ve sifre bos birakilamaz.");
        }
        if (request.getAd() == null || request.getSoyad() == null || request.getTcPasaport() == null) {
            throw new IllegalArgumentException("Ad, soyad ve TC/Pasaport zorunludur.");
        }
        if (kullaniciRepository.existsByKullaniciAdi(request.getKullaniciAdi().trim())) {
            throw new IllegalStateException("Bu kullanici adi zaten kayitli.");
        }
        if (misafirRepository.findByTcPasaport(request.getTcPasaport().trim()).isPresent()) {
            throw new IllegalStateException("Bu TC/Pasaport numarasi ile kayitli bir misafir var.");
        }
        if (request.getEposta() != null && !request.getEposta().isBlank()
                && misafirRepository.findByEposta(request.getEposta().trim()).isPresent()) {
            throw new IllegalStateException("Bu e-posta adresi zaten kullaniliyor.");
        }

        Kullanici kullanici = new Kullanici();
        kullanici.setKullaniciAdi(request.getKullaniciAdi().trim());
        kullanici.setSifre(passwordEncoder.encode(request.getSifre()));
        kullanici.setRol(Rol.misafir);
        Kullanici kayitliKullanici = kullaniciRepository.save(kullanici);

        Misafir misafir = new Misafir();
        misafir.setKullanici(kayitliKullanici);
        misafir.setAd(request.getAd().trim());
        misafir.setSoyad(request.getSoyad().trim());
        misafir.setTcPasaport(request.getTcPasaport().trim());
        misafir.setTelefon(request.getTelefon());
        misafir.setEPosta(request.getEposta());
        misafir.setDogumTarihi(request.getDogumTarihi());
        Misafir kayitliMisafir = misafirRepository.save(misafir);

        String token = jwtService.generateToken(kayitliKullanici.getKullaniciAdi(), kayitliKullanici.getRol().name());
        return new AuthResponse(
                token,
                kayitliKullanici.getId(),
                kayitliKullanici.getKullaniciAdi(),
                kayitliKullanici.getRol().name(),
                kayitliMisafir.getId(),
                kayitliMisafir.getAd() + " " + kayitliMisafir.getSoyad()
        );
    }

    public Map<String, Object> sifremiUnuttum(String kimlik) {
        HesapBilgisi hesap = hesapVeEpostaBul(kimlik);
        String kod = String.valueOf(100000 + secureRandom.nextInt(900000));
        String anahtar = hesap.kullanici.getKullaniciAdi().toLowerCase();

        sifirlamaKodlari.put(anahtar, new SifreSifirlamaKodu(kod, LocalDateTime.now().plusMinutes(10)));

        String icerik = "Merhaba,\n\n"
                + "FMÇ Suites hesabınız için şifre sıfırlama doğrulama kodunuz: " + kod + "\n\n"
                + "Bu kod 10 dakika boyunca geçerlidir. Bu talebi siz oluşturmadıysanız bu e-postayı dikkate almayınız.\n\n"
                + "FMÇ Suites";

        mailService.mailGonder(hesap.eposta, "FMÇ Suites — Şifre Sıfırlama Kodu", icerik);

        Map<String, Object> sonuc = new LinkedHashMap<>();
        sonuc.put("mesaj", "6 haneli doğrulama kodu e-posta adresinize gönderildi.");
        sonuc.put("maskeliEposta", maskeleEposta(hesap.eposta));
        return sonuc;
    }

    @Transactional
    public Map<String, Object> sifreSifirla(String kimlik, String kod, String yeniSifre) {
        if (kod == null || kod.isBlank()) {
            throw new IllegalArgumentException("Doğrulama kodu zorunludur.");
        }
        if (yeniSifre == null || yeniSifre.length() < 4) {
            throw new IllegalArgumentException("Yeni şifre en az 4 karakter olmalıdır.");
        }

        HesapBilgisi hesap = hesapVeEpostaBul(kimlik);
        String anahtar = hesap.kullanici.getKullaniciAdi().toLowerCase();
        SifreSifirlamaKodu kayit = sifirlamaKodlari.get(anahtar);

        if (kayit == null) {
            throw new IllegalArgumentException("Aktif bir şifre sıfırlama kodu bulunamadı. Lütfen yeni kod isteyin.");
        }
        if (LocalDateTime.now().isAfter(kayit.sonGecerlilik)) {
            sifirlamaKodlari.remove(anahtar);
            throw new IllegalArgumentException("Doğrulama kodunun süresi dolmuş. Lütfen yeni kod isteyin.");
        }
        if (!kayit.kod.equals(kod.trim())) {
            throw new IllegalArgumentException("Doğrulama kodu hatalı.");
        }

        hesap.kullanici.setSifre(passwordEncoder.encode(yeniSifre));
        kullaniciRepository.save(hesap.kullanici);
        sifirlamaKodlari.remove(anahtar);

        return Map.of("mesaj", "Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.");
    }

    @Transactional
    public Map<String, Object> sifreDegistir(String kullaniciAdi, String mevcutSifre, String yeniSifre) {
        if (mevcutSifre == null || mevcutSifre.isBlank() || yeniSifre == null || yeniSifre.length() < 4) {
            throw new IllegalArgumentException("Mevcut şifre ve en az 4 karakterli yeni şifre zorunludur.");
        }

        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(kullaniciAdi)
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));

        if (!sifreEslesiyorMu(mevcutSifre, kullanici.getSifre())) {
            throw new IllegalArgumentException("Mevcut şifreniz hatalı.");
        }

        kullanici.setSifre(passwordEncoder.encode(yeniSifre));
        kullaniciRepository.save(kullanici);

        return Map.of("mesaj", "Şifreniz başarıyla değiştirildi.");
    }
}