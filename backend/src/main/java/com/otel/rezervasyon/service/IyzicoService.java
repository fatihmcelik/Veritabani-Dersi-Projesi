package com.otel.rezervasyon.service;

import com.iyzipay.Options;
import com.iyzipay.model.*;
import com.iyzipay.request.CreatePaymentRequest;
import com.otel.rezervasyon.dto.KartBilgisiRequest;
import com.otel.rezervasyon.entity.Konaklama;
import com.otel.rezervasyon.entity.Misafir;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class IyzicoService {

    @Value("${iyzico.api-key}")
    private String apiKey;

    @Value("${iyzico.secret-key}")
    private String secretKey;

    @Value("${iyzico.base-url:https://sandbox-api.iyzipay.com}")
    private String baseUrl;

    public String kartIleOdemeAl(Konaklama konaklama, BigDecimal tutar, KartBilgisiRequest kart) {
        if (kart == null || kart.getKartNumarasi() == null || kart.getKartNumarasi().isBlank()) {
            throw new IllegalArgumentException("Kart ile odeme icin kart bilgileri zorunludur.");
        }

        Options options = new Options();
        options.setApiKey(apiKey);
        options.setSecretKey(secretKey);
        options.setBaseUrl(baseUrl);

        Misafir misafir = konaklama.getRezervasyon().getMisafir();

        CreatePaymentRequest request = new CreatePaymentRequest();
        request.setLocale(Locale.TR.getValue());
        request.setConversationId("KONAKLAMA-" + konaklama.getId() + "-" + UUID.randomUUID());
        request.setPrice(tutar);
        request.setPaidPrice(tutar);
        request.setCurrency(Currency.TRY.name());
        request.setInstallment(1);
        request.setBasketId("B" + konaklama.getId());
        request.setPaymentChannel(PaymentChannel.WEB.name());
        request.setPaymentGroup(PaymentGroup.PRODUCT.name());

        PaymentCard paymentCard = new PaymentCard();
        paymentCard.setCardHolderName(kart.getKartSahibi());
        paymentCard.setCardNumber(kart.getKartNumarasi().replaceAll("\\s+", ""));
        paymentCard.setExpireMonth(kart.getSonKullanmaAy());
        paymentCard.setExpireYear(kart.getSonKullanmaYil());
        paymentCard.setCvc(kart.getCvc());
        paymentCard.setRegisterCard(0);
        request.setPaymentCard(paymentCard);

        Buyer buyer = new Buyer();
        buyer.setId("M" + misafir.getId());
        buyer.setName(misafir.getAd());
        buyer.setSurname(misafir.getSoyad());
        buyer.setGsmNumber(misafir.getTelefon() != null ? misafir.getTelefon() : "+905350000000");
        buyer.setEmail(misafir.getEPosta() != null ? misafir.getEPosta() : "misafir@otel.local");
        buyer.setIdentityNumber(misafir.getTcPasaport());
        buyer.setRegistrationAddress("Trabzon, Turkiye");
        buyer.setIp("127.0.0.1");
        buyer.setCity("Trabzon");
        buyer.setCountry("Turkey");
        request.setBuyer(buyer);

        Address address = new Address();
        address.setContactName(misafir.getAd() + " " + misafir.getSoyad());
        address.setCity("Trabzon");
        address.setCountry("Turkey");
        address.setAddress("Trabzon, Turkiye");
        request.setShippingAddress(address);
        request.setBillingAddress(address);

        BasketItem item = new BasketItem();
        item.setId("ODA-" + konaklama.getRezervasyon().getOda().getOdaNumarasi());
        item.setName("Otel Konaklama Bedeli - Oda " + konaklama.getRezervasyon().getOda().getOdaNumarasi());
        item.setCategory1("Konaklama");
        item.setItemType(BasketItemType.VIRTUAL.name());
        item.setPrice(tutar);

        List<BasketItem> basketItems = new ArrayList<>();
        basketItems.add(item);
        request.setBasketItems(basketItems);

        Payment payment = Payment.create(request, options);

        if (!"success".equalsIgnoreCase(payment.getStatus())) {
            throw new IllegalStateException("iyzico odeme reddedildi: " + payment.getErrorMessage());
        }

        return payment.getPaymentId();
    }
}