package com.ticketfast.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.util.List;
import org.springframework.dao.CannotAcquireLockException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotFound(ResourceNotFoundException ex, HttpServletRequest req) {
        return build(HttpStatus.NOT_FOUND, "Recurso no encontrado", ex.getMessage(), req, List.of());
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ApiErrorResponse> handleConflict(ConflictException ex, HttpServletRequest req) {
        return build(HttpStatus.CONFLICT, "Conflicto de estado", ex.getMessage(), req, List.of());
    }

    @ExceptionHandler({PessimisticLockingFailureException.class, CannotAcquireLockException.class})
    public ResponseEntity<ApiErrorResponse> handleLockConflict(RuntimeException ex, HttpServletRequest req) {
        return build(
            HttpStatus.CONFLICT,
            "Conflicto de concurrencia",
            "Uno o más asientos están siendo reservados en este momento. Intenta nuevamente.",
            req,
            List.of()
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(DataIntegrityViolationException ex, HttpServletRequest req) {
        return build(
            HttpStatus.CONFLICT,
            "Conflicto de integridad",
            "No se pudo completar la operación porque uno o más datos ya están en uso o el asiento ya fue reservado.",
            req,
            List.of()
        );
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiErrorResponse> handleBadRequest(BadRequestException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "Solicitud inválida", ex.getMessage(), req, List.of());
    }

    @ExceptionHandler({ForbiddenOperationException.class, AccessDeniedException.class})
    public ResponseEntity<ApiErrorResponse> handleForbidden(Exception ex, HttpServletRequest req) {
        return build(
            HttpStatus.FORBIDDEN,
            "Acceso denegado",
            ex.getMessage() != null ? ex.getMessage() : "No cuentas con permisos para realizar esta acción.",
            req,
            List.of()
        );
    }

    @ExceptionHandler({BadCredentialsException.class, AuthenticationException.class})
    public ResponseEntity<ApiErrorResponse> handleUnauthorized(AuthenticationException ex, HttpServletRequest req) {
        return build(
            HttpStatus.UNAUTHORIZED,
            "No autorizado",
            "Credenciales inválidas o sesión no autenticada.",
            req,
            List.of()
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest req) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
            .map(err -> err.getField() + ": " + err.getDefaultMessage())
            .toList();
        return build(
            HttpStatus.BAD_REQUEST,
            "Error de validación",
            "Revisa los campos enviados en la solicitud.",
            req,
            details
        );
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(ConstraintViolationException ex, HttpServletRequest req) {
        List<String> details = ex.getConstraintViolations().stream()
            .map(v -> v.getPropertyPath() + ": " + v.getMessage())
            .toList();
        return build(HttpStatus.BAD_REQUEST, "Error de validación", "Parámetros inválidos.", req, details);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGeneric(Exception ex, HttpServletRequest req) {
        return build(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "Error interno del servidor",
            "Ocurrió un error inesperado al procesar la solicitud.",
            req,
            List.of()
        );
    }

    private ResponseEntity<ApiErrorResponse> build(
        HttpStatus status,
        String error,
        String message,
        HttpServletRequest req,
        List<String> details
    ) {
        return ResponseEntity.status(status)
            .body(new ApiErrorResponse(status.value(), error, message, req.getRequestURI(), details));
    }
}
