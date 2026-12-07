package com.banco.solicitudes.solicitud;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// Spring Data genera la consulta a partir del nombre del método.
public interface SolicitudCreditoRepository extends JpaRepository<SolicitudCredito, Long> {

    List<SolicitudCredito> findAllByOrderByFechaCreacionDescIdDesc();

    List<SolicitudCredito> findByEstadoOrderByFechaCreacionDescIdDesc(EstadoSolicitud estado);
}
