package com.banco.solicitudes.error;

import java.util.List;

/**
 * Forma única de todos los errores de la API, para que el front los lea siempre igual.
 * "errores" trae un elemento por campo inválido; en 404/409 viene vacío.
 */
public record ErrorRespuesta(int estado, String error, String mensaje, List<ErrorCampo> errores) {

    public record ErrorCampo(String campo, String motivo) {
    }
}
