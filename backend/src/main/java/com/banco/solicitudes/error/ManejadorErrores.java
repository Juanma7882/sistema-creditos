package com.banco.solicitudes.error;

import com.banco.solicitudes.error.ErrorRespuesta.ErrorCampo;
import com.banco.solicitudes.solicitud.SolicitudNoEditableException;
import com.banco.solicitudes.solicitud.SolicitudNoEncontradaException;
import com.fasterxml.jackson.databind.exc.MismatchedInputException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.List;

// Atrapa las excepciones de todos los controllers y las traduce a ErrorRespuesta + código HTTP.
@RestControllerAdvice
public class ManejadorErrores {

    private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);

    // Falló Bean Validation (@Valid): un error por cada campo inválido.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorRespuesta> validacion(MethodArgumentNotValidException ex) {
        List<ErrorCampo> errores = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> new ErrorCampo(e.getField(), e.getDefaultMessage()))
                .toList();
        return responder(HttpStatus.BAD_REQUEST, "Hay datos inválidos", errores);
    }

    // JSON mal formado, o un valor que no se puede convertir (ej. estado "CUALQUIERA" o monto "abc").
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorRespuesta> jsonInvalido(HttpMessageNotReadableException ex) {
        if (ex.getCause() instanceof MismatchedInputException formato && !formato.getPath().isEmpty()) {
            String campo = formato.getPath().get(formato.getPath().size() - 1).getFieldName();
            return responder(HttpStatus.BAD_REQUEST, "Hay datos inválidos",
                    List.of(new ErrorCampo(campo, "Valor inválido")));
        }
        return responder(HttpStatus.BAD_REQUEST, "El cuerpo de la solicitud no es un JSON válido", List.of());
    }

    // Parámetro de URL con tipo incorrecto (ej. /api/solicitudes/abc o ?estado=CUALQUIERA).
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorRespuesta> parametroInvalido(MethodArgumentTypeMismatchException ex) {
        return responder(HttpStatus.BAD_REQUEST, "Hay datos inválidos",
                List.of(new ErrorCampo(ex.getName(), "Valor inválido")));
    }

    @ExceptionHandler(SolicitudNoEncontradaException.class)
    public ResponseEntity<ErrorRespuesta> noEncontrada(SolicitudNoEncontradaException ex) {
        return responder(HttpStatus.NOT_FOUND, ex.getMessage(), List.of());
    }

    @ExceptionHandler(SolicitudNoEditableException.class)
    public ResponseEntity<ErrorRespuesta> noEditable(SolicitudNoEditableException ex) {
        return responder(HttpStatus.CONFLICT, ex.getMessage(), List.of());
    }

    // Sin estos dos, una ruta o un método inexistente caería en el 500 genérico de abajo.
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorRespuesta> rutaInexistente(NoResourceFoundException ex) {
        return responder(HttpStatus.NOT_FOUND, "La ruta no existe", List.of());
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorRespuesta> metodoNoPermitido(HttpRequestMethodNotSupportedException ex) {
        return responder(HttpStatus.METHOD_NOT_ALLOWED, "Método no permitido en esta ruta", List.of());
    }

    // Cualquier otro error: se registra completo en el log, pero al cliente no se le muestran detalles internos.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorRespuesta> inesperado(Exception ex) {
        log.error("Error inesperado", ex);
        return responder(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error inesperado", List.of());
    }

    private ResponseEntity<ErrorRespuesta> responder(HttpStatus estado, String mensaje, List<ErrorCampo> errores) {
        ErrorRespuesta cuerpo = new ErrorRespuesta(estado.value(), estado.getReasonPhrase(), mensaje, errores);
        return ResponseEntity.status(estado).body(cuerpo);
    }
}
