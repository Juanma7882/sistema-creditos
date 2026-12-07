package com.banco.solicitudes.calculo;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

// Valores esperados verificados a mano con la fórmula del sistema francés.
class CalculadoraCuotaTest {

    private final CalculadoraCuota calculadora = new CalculadoraCuota();

    @Test
    void calculaCuotaConValorConocido() {
        // 12 % anual = 1 % mensual. 100000 * 0.01 * 1.01^12 / (1.01^12 - 1) = 8884.8788...
        ResultadoCuota r = calculadora.calcular(new BigDecimal("100000.00"), 12, new BigDecimal("12.00"));

        assertThat(r.cuota()).isEqualByComparingTo("8884.88");
        assertThat(r.totalAPagar()).isEqualByComparingTo("106618.56");
    }

    @Test
    void calculaCuotaConPlazoCorto() {
        // 1000 * 0.01 * 1.01^3 / (1.01^3 - 1) = 340.0221...
        ResultadoCuota r = calculadora.calcular(new BigDecimal("1000.00"), 3, new BigDecimal("12.00"));

        assertThat(r.cuota()).isEqualByComparingTo("340.02");
        assertThat(r.totalAPagar()).isEqualByComparingTo("1020.06");
    }

    @Test
    void calculaCuotaConTasaAltaYPlazoLargo() {
        // 60 % anual = 5 % mensual, 24 meses: 500000 * 0.05 * 1.05^24 / (1.05^24 - 1) = 36235.4503...
        ResultadoCuota r = calculadora.calcular(new BigDecimal("500000.00"), 24, new BigDecimal("60.00"));

        assertThat(r.cuota()).isEqualByComparingTo("36235.45");
        assertThat(r.totalAPagar()).isEqualByComparingTo("869650.80");
    }

    @Test
    void conTasaCeroLaCuotaEsMontoSobrePlazo() {
        ResultadoCuota r = calculadora.calcular(new BigDecimal("1200.00"), 12, BigDecimal.ZERO);

        assertThat(r.cuota()).isEqualByComparingTo("100.00");
        assertThat(r.totalAPagar()).isEqualByComparingTo("1200.00");
    }

    @Test
    void conTasaCeroYDivisionInexactaRedondeaMitadHaciaArriba() {
        // 1000 / 3 = 333.333... -> 333.33. El total (cuota x plazo) queda 1 centavo abajo del monto.
        ResultadoCuota r = calculadora.calcular(new BigDecimal("1000.00"), 3, new BigDecimal("0.00"));

        assertThat(r.cuota()).isEqualByComparingTo("333.33");
        assertThat(r.totalAPagar()).isEqualByComparingTo("999.99");
    }

    @Test
    void siempreDevuelveDosDecimales() {
        ResultadoCuota r = calculadora.calcular(new BigDecimal("1200"), 12, BigDecimal.ZERO);

        assertThat(r.cuota().scale()).isEqualTo(2);
        assertThat(r.totalAPagar().scale()).isEqualTo(2);
    }
}
