package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.SezonFiyatiRequest;
import com.otel.rezervasyon.entity.OdaTipi;
import com.otel.rezervasyon.entity.SezonFiyati;
import com.otel.rezervasyon.repository.OdaTipiRepository;
import com.otel.rezervasyon.repository.SezonFiyatiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SezonFiyatiService {

    private final SezonFiyatiRepository sezonFiyatiRepository;
    private final OdaTipiRepository odaTipiRepository;

    public List<SezonFiyati> listele() {
        return sezonFiyatiRepository.findAll();
    }

    public SezonFiyati ekle(SezonFiyatiRequest req) {
        if (req.getBitisTarihi().isBefore(req.getBaslangicTarihi())) {
            throw new IllegalArgumentException("Bitis tarihi baslangic tarihinden once olamaz.");
        }
        OdaTipi tip = odaTipiRepository.findById(req.getOdaTipiId())
                .orElseThrow(() -> new IllegalArgumentException("Oda tipi bulunamadi: " + req.getOdaTipiId()));

        SezonFiyati sezon = new SezonFiyati();
        sezon.setOdaTipi(tip);
        sezon.setBaslangicTarihi(req.getBaslangicTarihi());
        sezon.setBitisTarihi(req.getBitisTarihi());
        sezon.setGecelikFiyat(req.getGecelikFiyat());
        return sezonFiyatiRepository.save(sezon);
    }

    public void sil(Integer id) {
        if (!sezonFiyatiRepository.existsById(id)) {
            throw new IllegalArgumentException("Sezon fiyati bulunamadi: " + id);
        }
        sezonFiyatiRepository.deleteById(id);
    }
}