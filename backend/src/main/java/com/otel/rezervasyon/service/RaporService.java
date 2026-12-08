package com.otel.rezervasyon.service;

import com.otel.rezervasyon.entity.IslemLog;
import com.otel.rezervasyon.repository.IslemLogRepository;
import com.otel.rezervasyon.repository.OtelProcedureViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RaporService {

    private final OtelProcedureViewRepository procedureViewRepository;
    private final IslemLogRepository islemLogRepository;

    public Object bugunkuGirisCikislariGetir() {
        return procedureViewRepository.bugunkuGirisCikislariGetir();
    }

    public Object odaDurumVeSonTemizlikGetir() {
        return procedureViewRepository.odaDurumVeSonTemizlikGetir();
    }

    public Object aylikDolulukVeGelirRaporu(Integer yil, Integer ay) {
        return procedureViewRepository.aylikDolulukVeGelirRaporu(yil, ay);
    }

    public List<IslemLog> islemLoglariniGetir(String tabloAdi) {
        if (tabloAdi != null && !tabloAdi.isBlank()) {
            return islemLogRepository.findByTabloAdiOrderByIslemZamaniDesc(tabloAdi.trim());
        }
        return islemLogRepository.findAllByOrderByIslemZamaniDesc();
    }
}