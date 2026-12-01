package com.ticketfast.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expirationMs;

    public JwtService(
        @Value("${app.jwt.secret}") String secret,
        @Value("${app.jwt.expiration-ms}") long expirationMs
    ) {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.secretKey = Keys.hmacShaKeyFor(keyBytes);
        this.expirationMs = expirationMs;
    }

    public String generarToken(UserPrincipal principal) {
        Date ahora = new Date();
        Date expiracion = new Date(ahora.getTime() + expirationMs);
        return Jwts.builder()
            .subject(principal.getEmail())
            .claim("uid", principal.getId())
            .claim("role", principal.getRol().name())
            .claim("nombre", principal.getNombreCompleto())
            .issuedAt(ahora)
            .expiration(expiracion)
            .signWith(secretKey)
            .compact();
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public String extraerEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean esTokenValido(String token, String emailEsperado) {
        try {
            Claims claims = parseClaims(token);
            String subject = claims.getSubject();
            Date exp = claims.getExpiration();
            return subject != null
                && subject.equalsIgnoreCase(emailEsperado)
                && exp != null
                && exp.after(new Date());
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
