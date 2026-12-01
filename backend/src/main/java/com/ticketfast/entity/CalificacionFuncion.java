package com.ticketfast.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "calificacion_funcion",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_calificacion_usuario_funcion", columnNames = {"id_funcion", "id_usuario"})
    }
)
public class CalificacionFuncion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_funcion", nullable = false)
    private Funcion funcion;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @Column(name = "nota_audio", nullable = false)
    private Double notaAudio;

    @Column(name = "nota_proyeccion", nullable = false)
    private Double notaProyeccion;

    @Column(name = "nota_atencion", nullable = false)
    private Double notaAtencion;

    @Column(name = "promedio", nullable = false)
    private Double promedio;

    @Column(name = "comentario", length = 500)
    private String comentario;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    public CalificacionFuncion() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.fechaRegistro == null) {
            this.fechaRegistro = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Funcion getFuncion() {
        return funcion;
    }

    public void setFuncion(Funcion funcion) {
        this.funcion = funcion;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Double getNotaAudio() {
        return notaAudio;
    }

    public void setNotaAudio(Double notaAudio) {
        this.notaAudio = notaAudio;
    }

    public Double getNotaProyeccion() {
        return notaProyeccion;
    }

    public void setNotaProyeccion(Double notaProyeccion) {
        this.notaProyeccion = notaProyeccion;
    }

    public Double getNotaAtencion() {
        return notaAtencion;
    }

    public void setNotaAtencion(Double notaAtencion) {
        this.notaAtencion = notaAtencion;
    }

    public Double getPromedio() {
        return promedio;
    }

    public void setPromedio(Double promedio) {
        this.promedio = promedio;
    }

    public String getComentario() {
        return comentario;
    }

    public void setComentario(String comentario) {
        this.comentario = comentario;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(LocalDateTime fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }
}
