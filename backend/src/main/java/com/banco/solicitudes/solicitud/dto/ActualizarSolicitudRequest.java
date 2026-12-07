package com.banco.solicitudes.solicitud.dto;

import com.banco.solicitudes.solicitud.EstadoSolicitud;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Igual que el alta, más el estado: así se aprueba o rechaza una solicitud pendiente.
public record ActualizarSolicitudRequest(

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar los 100 caracteres")
        String nombreSolicitante,

        @NotNull(message = "El DNI es obligatorio")
        @Pattern(regexp = "\\d{7,8}", message = "El DNI debe tener 7 u 8 dígitos, sin puntos")
        String dni,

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
        BigDecimal tasaAnual,

        @NotNull(message = "El estado es obligatorio")
        EstadoSolicitud estado
) {
}
