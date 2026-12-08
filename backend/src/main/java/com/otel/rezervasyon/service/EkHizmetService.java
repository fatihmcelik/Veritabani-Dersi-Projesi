package com.otel.rezervasyon.service;

import com.otel.rezervasyon.dto.EkHizmetRequest;
import com.otel.rezervasyon.entity.EkHizmet;
import com.otel.rezervasyon.repository.EkHizmetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EkHizmetService {

    private final EkHizmetRepository ekHizmetRepository;

    public List<EkHizmet> listele() {
        return ekHizmetRepository.findAll();
    }

    public EkHizmet ekle(EkHizmetRequest req) {
        EkHizmet hizmet = new EkHizmet();
        hizmet.setHizmetAdi(req.getHizmetAdi());
        hizmet.setBirimFiyat(req.getBirimFiyat());
        return ekHizmetRepository.save(hizmet);
    }

    public EkHizmet guncelle(Integer id, EkHizmetRequest req) {
        EkHizmet hizmet = ekHizmetRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ek hizmet bulunamadi: " + id));
        hizmet.setHizmetAdi(req.getHizmetAdi());
        hizmet.setBirimFiyat(req.getBirimFiyat());
        return ekHizmetRepository.save(hizmet);
    }

    public void sil(Integer id) {
        if (!ekHizmetRepository.existsById(id)) {
            throw new IllegalArgumentException("Ek hizmet bulunamadi: " + id);
        }
        ekHizmetRepository.deleteById(id);
    }
}