package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.OdaRequest;
import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.entity.OdaTipi;
import com.otel.rezervasyon.entity.enums.OdaDurum;
import com.otel.rezervasyon.repository.OdaRepository;
import com.otel.rezervasyon.repository.OdaTipiRepository;
import com.otel.rezervasyon.repository.OtelProcedureViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OdaService {

    private final OdaRepository odaRepository;
    private final OdaTipiRepository odaTipiRepository;
    private final OtelProcedureViewRepository procedureViewRepository;

    public List<Oda> tumOdalariGetir() {
        return odaRepository.findAll();
    }

    public Object musaitOdalariListele(LocalDate girisTarihi, LocalDate cikisTarihi, Integer odaTipiId) {
        return procedureViewRepository.musaitOdalariListele(girisTarihi, cikisTarihi, odaTipiId);
    }

    public Oda odaEkle(OdaRequest req) {
        if (odaRepository.findByOdaNumarasi(req.getOdaNumarasi()).isPresent()) {
            throw new IllegalStateException("Bu oda numarasi zaten kayitli: " + req.getOdaNumarasi());
        }
        OdaTipi tip = odaTipiRepository.findById(req.getOdaTipiId())
                .orElseThrow(() -> new IllegalArgumentException("Oda tipi bulunamadi: " + req.getOdaTipiId()));

        Oda oda = new Oda();
        oda.setOdaNumarasi(req.getOdaNumarasi());
        oda.setKat(req.getKat());
        oda.setOdaTipi(tip);
        oda.setDurum(req.getDurum() != null ? req.getDurum() : OdaDurum.bos);
        return odaRepository.save(oda);
    }

    public Oda odaGuncelle(Integer id, OdaRequest req) {
        Oda oda = odaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Oda bulunamadi: " + id));
        OdaTipi tip = odaTipiRepository.findById(req.getOdaTipiId())
                .orElseThrow(() -> new IllegalArgumentException("Oda tipi bulunamadi: " + req.getOdaTipiId()));

        oda.setOdaNumarasi(req.getOdaNumarasi());
        oda.setKat(req.getKat());
        oda.setOdaTipi(tip);
        if (req.getDurum() != null) {
            oda.setDurum(req.getDurum());
        }
        return odaRepository.save(oda);
    }

    public Oda odaDurumuGuncelle(Integer odaId, OdaDurum yeniDurum) {
        Oda oda = odaRepository.findById(odaId)
                .orElseThrow(() -> new IllegalArgumentException("Oda bulunamadi: " + odaId));
        oda.setDurum(yeniDurum);
        return odaRepository.save(oda);
    }

    public void odaSil(Integer id) {
        if (!odaRepository.existsById(id)) {
            throw new IllegalArgumentException("Oda bulunamadi: " + id);
        }
        odaRepository.deleteById(id);
    }
}