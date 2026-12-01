package com.ticketfast.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardAdminDto(
    double ocupacionPromedioPorcentaje,
    long entradasVendidas,
    BigDecimal ingresosSimuladosTotales,
    long funcionesActivas,
    long peliculasActivas,
    long usuariosRegistrados,
    List<ReporteFuncionDto> reportesPorFuncion
) {
}
