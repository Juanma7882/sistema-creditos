package com.banco.solicitudes.solicitud.dto;

import com.banco.solicitudes.solicitud.EstadoSolicitud;
import com.banco.solicitudes.solicitud.SolicitudCredito;

import java.math.BigDecimal;
import java.time.Instant;

// La API devuelve este record y no la entidad: el contrato JSON no cambia si cambia la tabla.
public record SolicitudResponse(
        Long id,
        String nombreSolicitante,
        String dni,
        BigDecimal monto,
        Integer plazoMeses,
        BigDecimal tasaAnual,
        EstadoSolicitud estado,
        BigDecimal cuota,
        BigDecimal totalAPagar,
        Instant fechaCreacion
) {

    public static SolicitudResponse desde(SolicitudCredito s) {
        return new SolicitudResponse(
                s.getId(),
                s.getNombreSolicitante(),
                s.getDni(),
                s.getMonto(),
                s.getPlazoMeses(),
                s.getTasaAnual(),
                s.getEstado(),
                s.getCuota(),
                s.getTotalAPagar(),
                s.getFechaCreacion()
        );
    }
}
