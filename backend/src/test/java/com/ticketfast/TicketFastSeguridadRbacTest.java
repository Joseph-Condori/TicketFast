package com.ticketfast;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketfast.dto.AuthResponse;
import com.ticketfast.dto.LoginRequest;
import com.ticketfast.dto.RegisterRequest;
import com.ticketfast.entity.Rol;
import com.ticketfast.entity.Usuario;
import com.ticketfast.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TicketFastSeguridadRbacTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Test
    void tfDebeRegistrarYAutenticarCliente() throws Exception {
        RegisterRequest reg = new RegisterRequest("Cliente Prueba", "cliente1@ticketfast.test", "Clave123!");
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reg)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty());

        LoginRequest login = new LoginRequest("cliente1@ticketfast.test", "Clave123!");
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(login)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void tfDebeRechazarTokenInvalido() throws Exception {
        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer token.invalido.firmado"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void tfDebeRestringirRutasAdminSegunRol() throws Exception {
        RegisterRequest reg = new RegisterRequest("Cliente Rol", "cliente-rol@ticketfast.test", "Clave123!");
        String regJson = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reg)))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        String tokenCliente = objectMapper.readValue(regJson, AuthResponse.class).token();

        mockMvc.perform(get("/api/admin/peliculas")
                .header("Authorization", "Bearer " + tokenCliente))
            .andExpect(status().isForbidden());

        if (!usuarioRepository.existsByEmailIgnoreCase("admin-rbac@ticketfast.test")) {
            usuarioRepository.save(new Usuario(
                "Admin RBAC", "admin-rbac@ticketfast.test", passwordEncoder.encode("Admin123!"), Rol.ROLE_ADMIN));
        }
        String loginJson = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest("admin-rbac@ticketfast.test", "Admin123!"))))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        String tokenAdmin = objectMapper.readValue(loginJson, AuthResponse.class).token();

        mockMvc.perform(get("/api/admin/peliculas")
                .header("Authorization", "Bearer " + tokenAdmin))
            .andExpect(status().isOk());
    }
}
