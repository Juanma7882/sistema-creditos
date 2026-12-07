package com.banco.solicitudes.solicitud;

public class SolicitudNoEditableException extends RuntimeException {

    public SolicitudNoEditableException(Long id, EstadoSolicitud estado) {
        super("La solicitud " + id + " está " + estado + " y solo se pueden editar las pendientes");
    }
}
