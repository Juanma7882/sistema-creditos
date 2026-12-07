package com.banco.solicitudes.solicitud.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

// Mismas reglas que el alta para monto, plazo y tasa, así la vista previa nunca muestra algo que después no se puede crear.
public record SimulacionRequest(

        @NotNull(message = "El monto es obligatorio")
        @DecimalMin(value = "1000.00", message = "El monto mínimo es 1.000")
        @DecimalMax(value = "100000000.00", message = "El monto máximo es 100.000.000")
        @Digits(integer = 13, fraction = 2, message = "El monto admite hasta 2 decimales")
        BigDecimal monto,

        @NotNull(message = "El plazo es obligatorio")
        @Min(value = 3, message = "El plazo mínimo es 3 meses")
        @Max(value = 60, message = "El plazo máximo es 60 meses")
        Integer plazoMeses,

        @NotNull(message = "La tasa es obligatoria")
        @DecimalMin(value = "0.00", message = "La tasa no puede ser negativa")
        @DecimalMax(value = "500.00", message = "La tasa máxima es 500 %")
        @Digits(integer = 3, fraction = 2, message = "La tasa admite hasta 2 decimales")
        BigDecimal tasaAnual
) {
}
