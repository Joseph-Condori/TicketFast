package com.ticketfast.dto;

public record AuthResponse(
    String token,
    String tipo,
    long expiraEnMs,
    UsuarioDto usuario
) {
    public AuthResponse(String token, long expiraEnMs, UsuarioDto usuario) {
        this(token, "Bearer", expiraEnMs, usuario);
    }
}
