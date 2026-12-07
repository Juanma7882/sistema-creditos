package com.banco.solicitudes.calculo;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

import org.springframework.stereotype.Component;

/**
 * Cuota fija con sistema francés.
 *
 * cuota = monto * i * (1 + i)^n / ((1 + i)^n - 1)
 * donde i = tasa nominal anual / 100 / 12 y n = plazo en meses.
 *
 * @Component solo la registra para inyectarla en el servicio; no tiene estado ni
 * dependencias, así que en los tests se usa con un simple "new CalculadoraCuota()".
 */
@Component
public class CalculadoraCuota {

    // 34 dígitos significativos para las cuentas intermedias; recién al final se redondea.
    private static final MathContext PRECISION = MathContext.DECIMAL128;
    private static final BigDecimal CIEN = new BigDecimal("100");
    private static final BigDecimal MESES_POR_ANIO = new BigDecimal("12");
    private static final int DECIMALES = 2;
    private static final RoundingMode REDONDEO = RoundingMode.HALF_UP;

    public ResultadoCuota calcular(BigDecimal monto, int plazoMeses, BigDecimal tasaAnual) {
        BigDecimal cuota;

        if (tasaAnual.signum() == 0) {
            // Sin interés la fórmula divide por cero: la cuota es monto / plazo.
            cuota = monto.divide(BigDecimal.valueOf(plazoMeses), DECIMALES, REDONDEO);
        } else {
            BigDecimal tasaMensual = tasaAnual.divide(CIEN, PRECISION).divide(MESES_POR_ANIO, PRECISION);
            BigDecimal factor = BigDecimal.ONE.add(tasaMensual).pow(plazoMeses, PRECISION);
            BigDecimal numerador = monto.multiply(tasaMensual, PRECISION).multiply(factor, PRECISION);
            BigDecimal denominador = factor.subtract(BigDecimal.ONE, PRECISION);
            cuota = numerador.divide(denominador, DECIMALES, REDONDEO);
        }

        // Total = lo que la persona paga de verdad: la cuota ya redondeada, todos los meses.
        BigDecimal total = cuota.multiply(BigDecimal.valueOf(plazoMeses)).setScale(DECIMALES, REDONDEO);
        return new ResultadoCuota(cuota, total);
    }
}
