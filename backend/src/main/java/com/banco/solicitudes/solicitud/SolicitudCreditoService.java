package com.banco.solicitudes.solicitud;

import com.banco.solicitudes.calculo.CalculadoraCuota;
import com.banco.solicitudes.calculo.ResultadoCuota;
import com.banco.solicitudes.solicitud.dto.ActualizarSolicitudRequest;
import com.banco.solicitudes.solicitud.dto.CrearSolicitudRequest;
import com.banco.solicitudes.solicitud.dto.SimulacionRequest;
import com.banco.solicitudes.solicitud.dto.SimulacionResponse;
import com.banco.solicitudes.solicitud.dto.SolicitudResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SolicitudCreditoService {

    private final SolicitudCreditoRepository repositorio;
    private final CalculadoraCuota calculadora;

    // Inyección por constructor: las dependencias quedan final y se ven a simple vista.
    public SolicitudCreditoService(SolicitudCreditoRepository repositorio, CalculadoraCuota calculadora) {
        this.repositorio = repositorio;
        this.calculadora = calculadora;
    }

    @Transactional(readOnly = true)
    public List<SolicitudResponse> listar(EstadoSolicitud estado) {
        List<SolicitudCredito> solicitudes = (estado == null)
                ? repositorio.findAllByOrderByFechaCreacionDescIdDesc()
                : repositorio.findByEstadoOrderByFechaCreacionDescIdDesc(estado);
        return solicitudes.stream().map(SolicitudResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public SolicitudResponse obtener(Long id) {
        return SolicitudResponse.desde(buscar(id));
    }

    @Transactional
    public SolicitudResponse crear(CrearSolicitudRequest request) {
        SolicitudCredito solicitud = new SolicitudCredito(
                request.nombreSolicitante().trim(),
                request.dni(),
                dosDecimales(request.monto()),
                request.plazoMeses(),
                dosDecimales(request.tasaAnual())
        );
        aplicarCuota(solicitud);
        return SolicitudResponse.desde(repositorio.save(solicitud));
    }

    @Transactional
    public SolicitudResponse actualizar(Long id, ActualizarSolicitudRequest request) {
        SolicitudCredito solicitud = buscar(id);
        if (!solicitud.estaPendiente()) {
            throw new SolicitudNoEditableException(id, solicitud.getEstado());
        }

        solicitud.setNombreSolicitante(request.nombreSolicitante().trim());
        solicitud.setDni(request.dni());
        solicitud.setMonto(dosDecimales(request.monto()));
        solicitud.setPlazoMeses(request.plazoMeses());
        solicitud.setTasaAnual(dosDecimales(request.tasaAnual()));
        solicitud.setEstado(request.estado());
        aplicarCuota(solicitud);

        // No hace falta save(): la entidad está gestionada por JPA dentro de la
        // transacción y los cambios se guardan solos al hacer commit.
        return SolicitudResponse.desde(solicitud);
    }

    @Transactional
    public void eliminar(Long id) {
        if (!repositorio.existsById(id)) {
            throw new SolicitudNoEncontradaException(id);
        }
        repositorio.deleteById(id);
    }

    // Sin @Transactional: no toca la base.
    public SimulacionResponse simular(SimulacionRequest request) {
        ResultadoCuota resultado = calculadora.calcular(request.monto(), request.plazoMeses(), request.tasaAnual());
        return SimulacionResponse.desde(resultado);
    }

    private SolicitudCredito buscar(Long id) {
        return repositorio.findById(id).orElseThrow(() -> new SolicitudNoEncontradaException(id));
    }

    // 100000 y 100000.00 valen lo mismo, pero así la respuesta muestra siempre 2 decimales.
    // setScale(2) sin modo de redondeo nunca falla acá: @Digits ya garantizó como máximo 2 decimales.
    private BigDecimal dosDecimales(BigDecimal valor) {
        return valor.setScale(2);
    }

    private void aplicarCuota(SolicitudCredito solicitud) {
        ResultadoCuota resultado = calculadora.calcular(
                solicitud.getMonto(), solicitud.getPlazoMeses(), solicitud.getTasaAnual());
        solicitud.setCuota(resultado.cuota());
        solicitud.setTotalAPagar(resultado.totalAPagar());
    }
}
