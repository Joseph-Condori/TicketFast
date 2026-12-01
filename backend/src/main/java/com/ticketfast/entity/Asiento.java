package com.ticketfast.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "asiento",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_asiento_sala_codigo", columnNames = {"id_sala", "codigo"}),
        @UniqueConstraint(name = "uq_asiento_sala_fila_num", columnNames = {"id_sala", "fila", "numero"})
    }
)
public class Asiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_sala", nullable = false)
    private Sala sala;

    @Column(name = "fila", nullable = false, length = 2)
    private String fila;

    @Column(name = "numero", nullable = false)
    private Integer numero;

    @Column(name = "codigo", nullable = false, length = 10)
    private String codigo;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_asiento", nullable = false, length = 20)
    private TipoAsiento tipoAsiento = TipoAsiento.NORMAL;

    public Asiento() {
    }

    public Asiento(Sala sala, String fila, Integer numero, String codigo, TipoAsiento tipoAsiento) {
        this.sala = sala;
        this.fila = fila;
        this.numero = numero;
        this.codigo = codigo;
        this.tipoAsiento = tipoAsiento;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Sala getSala() {
        return sala;
    }

    public void setSala(Sala sala) {
        this.sala = sala;
    }

    public String getFila() {
        return fila;
    }

    public void setFila(String fila) {
        this.fila = fila;
    }

    public Integer getNumero() {
        return numero;
    }

    public void setNumero(Integer numero) {
        this.numero = numero;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public TipoAsiento getTipoAsiento() {
        return tipoAsiento;
    }

    public void setTipoAsiento(TipoAsiento tipoAsiento) {
        this.tipoAsiento = tipoAsiento;
    }
}
