package com.otel.rezervasyon.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:noreply@otelrezervasyon.local}")
    private String gonderen;

    public void mailGonderCommitSonrasi(String alici, String konu, String icerik) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    mailGonder(alici, konu, icerik);
                }
            });
        } else {
            mailGonder(alici, konu, icerik);
        }
    }

    public void mailGonder(String alici, String konu, String icerik) {
        if (alici == null || alici.isBlank()) {
            return;
        }

        if (!mailEnabled) {
            log.info("[MAIL SIMULASYON] Alici: {} | Konu: {} | Icerik: {}", alici, konu, icerik);
            return;
        }

        try {
            SimpleMailMessage mesaj = new SimpleMailMessage();
            mesaj.setFrom(gonderen);
            mesaj.setTo(alici);
            mesaj.setSubject(konu);
            mesaj.setText(icerik);
            mailSender.send(mesaj);
            log.info("E-posta gonderildi: {}", alici);
        } catch (Exception ex) {
            log.warn("E-posta gonderilemedi ({}): {}", alici, ex.getMessage());
        }
    }
}