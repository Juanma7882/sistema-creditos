package com.banco.solicitudes.calculo;

import java.math.BigDecimal;

public record ResultadoCuota(BigDecimal cuota, BigDecimal totalAPagar) {
}
