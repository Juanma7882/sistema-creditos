package com.banco.solicitudes.solicitud.dto;

import com.banco.solicitudes.calculo.ResultadoCuota;

import java.math.BigDecimal;

public record SimulacionResponse(BigDecimal cuota, BigDecimal totalAPagar) {

    public static SimulacionResponse desde(ResultadoCuota resultado) {
        return new SimulacionResponse(resultado.cuota(), resultado.totalAPagar());
    }
}
