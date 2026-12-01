package com.ticketfast.service;

import com.ticketfast.dto.AuthResponse;
import com.ticketfast.dto.LoginRequest;
import com.ticketfast.dto.RegisterRequest;
import com.ticketfast.dto.UsuarioDto;
import com.ticketfast.entity.Rol;
import com.ticketfast.entity.Usuario;
import com.ticketfast.exception.ConflictException;
import com.ticketfast.exception.ResourceNotFoundException;
import com.ticketfast.repository.UsuarioRepository;
import com.ticketfast.security.JwtService;
import com.ticketfast.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
        UsuarioRepository usuarioRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String emailNormalizado = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(emailNormalizado)) {
            throw new ConflictException("Ya existe una cuenta registrada con el correo " + emailNormalizado);
        }

        Usuario nuevo = new Usuario(
            request.nombreCompleto().trim(),
            emailNormalizado,
            passwordEncoder.encode(request.password()),
            Rol.ROLE_CLIENTE
        );
        Usuario guardado = usuarioRepository.save(nuevo);
        UserPrincipal principal = new UserPrincipal(guardado);
        String token = jwtService.generarToken(principal);
        return new AuthResponse(token, jwtService.getExpirationMs(), toDto(guardado));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        Usuario usuario = usuarioRepository.findById(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));
        String token = jwtService.generarToken(principal);
        return new AuthResponse(token, jwtService.getExpirationMs(), toDto(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioDto obtenerPerfil(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));
        return toDto(usuario);
    }

    public static UsuarioDto toDto(Usuario u) {
        return new UsuarioDto(
            u.getId(),
            u.getNombreCompleto(),
            u.getEmail(),
            u.getRol(),
            u.getActivo(),
            u.getCreadoEn()
        );
    }
}
