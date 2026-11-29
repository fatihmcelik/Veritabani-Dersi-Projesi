package com.otel.rezervasyon.entity;

import com.otel.rezervasyon.entity.enums.TemizlikDurum;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "TemizlikKaydi")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TemizlikKaydi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "oda_id", nullable = false)
    private Oda oda;

    @ManyToOne
    @JoinColumn(name = "personel_id", nullable = false)
    private Personel personel;

    @Column(name = "tarih")
    private LocalDateTime tarih = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(name = "durum")
    private TemizlikDurum durum = TemizlikDurum.bekliyor;
}