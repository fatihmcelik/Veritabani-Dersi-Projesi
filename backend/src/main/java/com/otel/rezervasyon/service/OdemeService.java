package com.otel.rezervasyon.service;

import com.otel.rezervasyon.entity.KonaklamaHizmeti;
import com.otel.rezervasyon.entity.Odeme;
import com.otel.rezervasyon.repository.KonaklamaHizmetiRepository;
import com.otel.rezervasyon.repository.OdemeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OdemeService {

    private final OdemeRepository odemeRepository;
    private final KonaklamaHizmetiRepository konaklamaHizmetiRepository;

    public List<Odeme> tumOdemeler() {
        return odemeRepository.findAllByOrderByTarihDesc();
    }

    public List<Odeme> konaklamaOdemeleri(Integer konaklamaId) {
        return odemeRepository.findByKonaklamaId(konaklamaId);
    }

    public List<KonaklamaHizmeti> konaklamaHizmetleri(Integer konaklamaId) {
        return konaklamaHizmetiRepository.findByKonaklamaId(konaklamaId);
    }
}