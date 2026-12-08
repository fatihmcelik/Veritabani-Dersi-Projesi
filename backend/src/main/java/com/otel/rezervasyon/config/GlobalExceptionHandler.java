package com.otel.rezervasyon.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Object> handleDataAccessException(DataAccessException ex) {
        SQLException sqlEx = findSqlException(ex);

        // Bizim MySQL trigger'larindan gelen ozel is kurali hatalari (SIGNAL SQLSTATE '45000')
        if (sqlEx != null && "45000".equals(sqlEx.getSQLState())) {
            return buildResponse(HttpStatus.BAD_REQUEST, "Is Kurali Hatasi", sqlEx.getMessage());
        }

        // Foreign Key ve Unique kisit ihlalleri (500 yerine 409 Conflict)
        if (ex instanceof DataIntegrityViolationException || isConstraintError(sqlEx)) {
            int code = (sqlEx != null) ? sqlEx.getErrorCode() : 0;
            if (code == 1062) {
                return buildResponse(HttpStatus.CONFLICT, "Tekrarlanan Kayit", "Bu bilgilerle kayitli bir veri zaten mevcut.");
            }
            if (code == 1451 || code == 1452) {
                return buildResponse(HttpStatus.CONFLICT, "Iliskili Kayit Hatasi", "Bu kayit baska kayitlarla iliskili oldugu icin islem yapilamadi.");
            }
            return buildResponse(HttpStatus.CONFLICT, "Veri Butunlugu Hatasi", "Veri butunlugu kurallari nedeniyle islem tamamlanamadi.");
        }

        log.error("Veritabani hatasi: ", ex);
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Veritabani Hatasi", "Veritabani islemi sirasinda bir hata olustu.");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Object> handleIllegalArgument(IllegalArgumentException ex) {
        return buildResponse(HttpStatus.BAD_REQUEST, "Gecersiz Istek", ex.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Object> handleIllegalState(IllegalStateException ex) {
        return buildResponse(HttpStatus.CONFLICT, "Islem Cakismasi", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleGeneral(Exception ex) {
        log.error("Beklenmeyen sunucu hatasi: ", ex);
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Sunucu Hatasi", "Beklenmeyen bir sunucu hatasi olustu.");
    }

    private SQLException findSqlException(Throwable ex) {
        Throwable current = ex;
        while (current != null) {
            if (current instanceof SQLException sqlEx) {
                return sqlEx;
            }
            current = current.getCause();
        }
        return null;
    }

    private boolean isConstraintError(SQLException sqlEx) {
        if (sqlEx == null) {
            return false;
        }
        int code = sqlEx.getErrorCode();
        return code == 1062 || code == 1451 || code == 1452;
    }

    private ResponseEntity<Object> buildResponse(HttpStatus status, String error, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("status", status.value());
        body.put("error", error);
        body.put("message", message);
        return ResponseEntity.status(status).body(body);
    }
}