package com.otel.rezervasyon.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class JwtService {

    @Value("${app.jwt.secret:OtelRezervasyonProjesi2026GizliAnahtarEnAz32Karakter!}")
    private String secret;

    private static final long EXPIRATION_SECONDS = 86400; // 24 saat

    public String generateToken(String kullaniciAdi, String rol) {
        String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
        long exp = Instant.now().getEpochSecond() + EXPIRATION_SECONDS;
        String safeUser = kullaniciAdi.replace("\"", "");
        String safeRol = rol.replace("\"", "");
        String payloadJson = "{\"sub\":\"" + safeUser + "\",\"rol\":\"" + safeRol + "\",\"exp\":" + exp + "}";

        String header = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));
        String payload = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signature = sign(header + "." + payload);

        return header + "." + payload + "." + signature;
    }

    public boolean isTokenValid(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return false;
            }
            String expectedSig = sign(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(
                    expectedSig.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                return false;
            }
            String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            long exp = extractExp(payloadJson);
            return exp > Instant.now().getEpochSecond();
        } catch (Exception e) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return extractStringClaim(token, "sub");
    }

    public String extractRol(String token) {
        return extractStringClaim(token, "rol");
    }

    private String extractStringClaim(String token, String key) {
        String[] parts = token.split("\\.");
        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        Matcher matcher = Pattern.compile("\"" + key + "\":\"([^\"]+)\"").matcher(payloadJson);
        return matcher.find() ? matcher.group(1) : null;
    }

    private long extractExp(String payloadJson) {
        Matcher matcher = Pattern.compile("\"exp\":(\\d+)").matcher(payloadJson);
        return matcher.find() ? Long.parseLong(matcher.group(1)) : 0L;
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);
            return base64UrlEncode(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("JWT imzalama hatasi", e);
        }
    }

    private String base64UrlEncode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}