package com.otel.rezervasyon.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(
                                "/api/auth/login",
                                "/api/auth/register",
                                "/api/auth/sifremi-unuttum",
                                "/api/auth/sifre-sifirla"
                        ).permitAll()
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/odalar/**",
                                "/api/oda-tipleri/**",
                                "/api/ek-hizmetler/**",
                                "/api/sezon-fiyatlari/**",
                                "/api/degerlendirmeler/ozet",
                                "/api/degerlendirmeler/liste"
                        ).permitAll()
                        .requestMatchers(
                                "/api/misafirler/profilim",
                                "/api/konaklamalar/benim",
                                "/api/auth/sifre-degistir"
                        ).authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/personeller/kat-gorevlileri").hasAnyRole("RESEPSIYON", "YONETICI")
                        .requestMatchers(HttpMethod.PATCH, "/api/odalar/*/durum").hasAnyRole("RESEPSIYON", "YONETICI")
                        .requestMatchers("/api/personeller/**", "/api/raporlar/**", "/api/loglar/**").hasRole("YONETICI")
                        .requestMatchers(HttpMethod.POST, "/api/odalar/**", "/api/oda-tipleri/**", "/api/ek-hizmetler/**", "/api/sezon-fiyatlari/**").hasRole("YONETICI")
                        .requestMatchers(HttpMethod.PUT, "/api/odalar/**", "/api/oda-tipleri/**", "/api/ek-hizmetler/**").hasRole("YONETICI")
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/odalar/**",
                                "/api/oda-tipleri/**",
                                "/api/ek-hizmetler/**",
                                "/api/sezon-fiyatlari/**",
                                "/api/degerlendirmeler/**"
                        ).hasRole("YONETICI")
                        .requestMatchers("/api/misafirler/**", "/api/resepsiyon/**", "/api/konaklamalar/**", "/api/odemeler/**", "/api/temizlik/**").hasAnyRole("RESEPSIYON", "YONETICI")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}