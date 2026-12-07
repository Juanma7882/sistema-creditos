package com.banco.solicitudes.solicitud;

import com.banco.solicitudes.solicitud.dto.ActualizarSolicitudRequest;
import com.banco.solicitudes.solicitud.dto.CrearSolicitudRequest;
import com.banco.solicitudes.solicitud.dto.SimulacionRequest;
import com.banco.solicitudes.solicitud.dto.SimulacionResponse;
import com.banco.solicitudes.solicitud.dto.SolicitudResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/solicitudes")
public class SolicitudCreditoController {

    private final SolicitudCreditoService servicio;

    public SolicitudCreditoController(SolicitudCreditoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<SolicitudResponse> listar(@RequestParam(required = false) EstadoSolicitud estado) {
        return servicio.listar(estado);
    }

    @GetMapping("/{id}")
    public SolicitudResponse obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PostMapping
    public ResponseEntity<SolicitudResponse> crear(@Valid @RequestBody CrearSolicitudRequest request) {
        SolicitudResponse creada = servicio.crear(request);
        // 201 + header Location con la URL del recurso nuevo, como indica REST.
        URI ubicacion = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creada.id())
                .toUri();
        return ResponseEntity.created(ubicacion).body(creada);
    }

    @PutMapping("/{id}")
    public SolicitudResponse actualizar(@PathVariable Long id,
                                        @Valid @RequestBody ActualizarSolicitudRequest request) {
        return servicio.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }

    @PostMapping("/simulacion")
    public SimulacionResponse simular(@Valid @RequestBody SimulacionRequest request) {
        return servicio.simular(request);
    }
}
