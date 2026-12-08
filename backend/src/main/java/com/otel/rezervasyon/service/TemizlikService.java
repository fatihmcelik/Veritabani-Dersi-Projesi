package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.TemizlikAtaRequest;
import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.entity.Personel;
import com.otel.rezervasyon.entity.TemizlikKaydi;
import com.otel.rezervasyon.entity.enums.OdaDurum;
import com.otel.rezervasyon.entity.enums.TemizlikDurum;
import com.otel.rezervasyon.repository.OdaRepository;
import com.otel.rezervasyon.repository.PersonelRepository;
import com.otel.rezervasyon.repository.TemizlikKaydiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TemizlikService {

    private final TemizlikKaydiRepository temizlikKaydiRepository;
    private final OdaRepository odaRepository;
    private final PersonelRepository personelRepository;

    public List<TemizlikKaydi> bekleyenTemizlikleriGetir() {
        return temizlikKaydiRepository.findByDurum(TemizlikDurum.bekliyor);
    }

    public TemizlikKaydi gorevAta(TemizlikAtaRequest request) {
        Oda oda = odaRepository.findById(request.getOdaId())
                .orElseThrow(() -> new IllegalArgumentException("Oda bulunamadi: " + request.getOdaId()));
        Personel personel = personelRepository.findById(request.getPersonelId())
                .orElseThrow(() -> new IllegalArgumentException("Personel bulunamadi: " + request.getPersonelId()));

        TemizlikKaydi kayit = new TemizlikKaydi();
        kayit.setOda(oda);
        kayit.setPersonel(personel);
        kayit.setTarih(LocalDateTime.now());
        kayit.setDurum(TemizlikDurum.bekliyor);
        return temizlikKaydiRepository.save(kayit);
    }

    @Transactional
    public TemizlikKaydi temizlikTamamla(Integer kayitId) {
        TemizlikKaydi kayit = temizlikKaydiRepository.findById(kayitId)
                .orElseThrow(() -> new IllegalArgumentException("Temizlik kaydi bulunamadi: " + kayitId));

        kayit.setDurum(TemizlikDurum.tamamlandi);
        kayit.setTarih(LocalDateTime.now());
        temizlikKaydiRepository.save(kayit);

        Oda oda = kayit.getOda();
        if (oda.getDurum() == OdaDurum.temizlikte) {
            oda.setDurum(OdaDurum.bos);
            odaRepository.save(oda);
        }

        return kayit;
    }
}