package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.OdaTipiRequest;
import com.otel.rezervasyon.entity.OdaTipi;
import com.otel.rezervasyon.repository.OdaTipiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OdaTipiService {

    private final OdaTipiRepository odaTipiRepository;

    public List<OdaTipi> listele() {
        return odaTipiRepository.findAll();
    }

    public OdaTipi ekle(OdaTipiRequest req) {
        OdaTipi tip = new OdaTipi();
        tip.setTipAdi(req.getTipAdi());
        tip.setKapasite(req.getKapasite());
        tip.setAciklama(req.getAciklama());
        tip.setTemelFiyat(req.getTemelFiyat());
        return odaTipiRepository.save(tip);
    }

    public OdaTipi guncelle(Integer id, OdaTipiRequest req) {
        OdaTipi tip = odaTipiRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Oda tipi bulunamadi: " + id));
        tip.setTipAdi(req.getTipAdi());
        tip.setKapasite(req.getKapasite());
        tip.setAciklama(req.getAciklama());
        tip.setTemelFiyat(req.getTemelFiyat());
        return odaTipiRepository.save(tip);
    }

    public void sil(Integer id) {
        if (!odaTipiRepository.existsById(id)) {
            throw new IllegalArgumentException("Oda tipi bulunamadi: " + id);
        }
        odaTipiRepository.deleteById(id);
    }
}