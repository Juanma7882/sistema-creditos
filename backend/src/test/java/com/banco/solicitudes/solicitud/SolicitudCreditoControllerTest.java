package com.banco.solicitudes.solicitud;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Levanta la aplicación completa contra H2 (perfil "test"), con las migraciones de Flyway,
 * y le pega por HTTP simulado con MockMvc. Datos de ejemplo ficticios.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SolicitudCreditoControllerTest {

    private static final String URL = "/api/solicitudes";

    private static final String SOLICITUD_VALIDA = """
            {
              "nombreSolicitante": "Ana Prueba",
              "dni": "12345678",
              "monto": 100000.00,
              "plazoMeses": 12,
              "tasaAnual": 12.00
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SolicitudCreditoRepository repositorio;

    // Cada test arranca con la tabla vacía, así no dependen del orden en que corren.
    @BeforeEach
    void limpiarBase() {
        repositorio.deleteAll();
    }

    @Test
    void creaUnaSolicitudPendienteConCuotaCalculada() throws Exception {
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(SOLICITUD_VALIDA))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/api/solicitudes/\\d+")))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.estado").value("PENDIENTE"))
                .andExpect(jsonPath("$.cuota").value(8884.88))
                .andExpect(jsonPath("$.totalAPagar").value(106618.56))
                .andExpect(jsonPath("$.fechaCreacion").isNotEmpty());
    }

    @Test
    void rechazaDatosInvalidosConUnErrorPorCampo() throws Exception {
        String invalida = """
                {
                  "nombreSolicitante": "",
                  "dni": "123",
                  "monto": 100000,
                  "plazoMeses": 2,
                  "tasaAnual": 12
                }
                """;

        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(invalida))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.estado").value(400))
                .andExpect(jsonPath("$.errores", hasSize(3)))
                .andExpect(jsonPath("$.errores[*].campo",
                        containsInAnyOrder("nombreSolicitante", "dni", "plazoMeses")))
                .andExpect(jsonPath("$.errores[?(@.campo == 'dni')].motivo")
                        .value("El DNI debe tener 7 u 8 dígitos, sin puntos"));
    }

    @Test
    void rechazaJsonMalFormado() throws Exception {
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content("{ esto no es json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.estado").value(400))
                .andExpect(jsonPath("$.errores", hasSize(0)));
    }

    @Test
    void listaYFiltraPorEstado() throws Exception {
        Long id = crear();
        crear();
        aprobar(id);

        mockMvc.perform(get(URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get(URL).param("estado", "APROBADA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(id));
    }

    @Test
    void filtroConEstadoDesconocidoDevuelve400() throws Exception {
        mockMvc.perform(get(URL).param("estado", "CUALQUIERA"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores[0].campo").value("estado"));
    }

    @Test
    void obtenerUnaQueNoExisteDevuelve404() throws Exception {
        mockMvc.perform(get(URL + "/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.estado").value(404))
                .andExpect(jsonPath("$.errores", hasSize(0)));
    }

    @Test
    void editaUnaPendienteYRecalculaLaCuota() throws Exception {
        Long id = crear();
        String cambios = """
                {
                  "nombreSolicitante": "Ana Prueba",
                  "dni": "12345678",
                  "monto": 1200,
                  "plazoMeses": 12,
                  "tasaAnual": 0,
                  "estado": "PENDIENTE"
                }
                """;

        mockMvc.perform(put(URL + "/" + id).contentType(MediaType.APPLICATION_JSON).content(cambios))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cuota").value(100.00))
                .andExpect(jsonPath("$.totalAPagar").value(1200.00));
    }

    @Test
    void editarUnaQueYaNoEstaPendienteDevuelve409() throws Exception {
        Long id = crear();
        aprobar(id);

        mockMvc.perform(put(URL + "/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(actualizacion("RECHAZADA")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.estado").value(409));

        // Comprobamos que no cambió nada.
        mockMvc.perform(get(URL + "/" + id))
                .andExpect(jsonPath("$.estado").value("APROBADA"));
    }

    @Test
    void editarUnaQueNoExisteDevuelve404() throws Exception {
        mockMvc.perform(put(URL + "/999999").contentType(MediaType.APPLICATION_JSON)
                        .content(actualizacion("APROBADA")))
                .andExpect(status().isNotFound());
    }

    @Test
    void estadoDesconocidoEnElCuerpoDevuelve400ConElCampo() throws Exception {
        Long id = crear();

        mockMvc.perform(put(URL + "/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(actualizacion("CUALQUIERA")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores[0].campo").value("estado"));
    }

    @Test
    void borraYDespuesNoExiste() throws Exception {
        Long id = crear();

        mockMvc.perform(delete(URL + "/" + id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get(URL + "/" + id))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete(URL + "/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void simulaSinGuardarNada() throws Exception {
        String simulacion = """
                { "monto": 100000, "plazoMeses": 12, "tasaAnual": 12 }
                """;

        mockMvc.perform(post(URL + "/simulacion").contentType(MediaType.APPLICATION_JSON).content(simulacion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cuota").value(8884.88))
                .andExpect(jsonPath("$.totalAPagar").value(106618.56));

        mockMvc.perform(get(URL)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void simulacionValidaIgualQueElAlta() throws Exception {
        String invalida = """
                { "monto": 100000, "plazoMeses": 61, "tasaAnual": -1 }
                """;

        mockMvc.perform(post(URL + "/simulacion").contentType(MediaType.APPLICATION_JSON).content(invalida))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores[*].campo", containsInAnyOrder("plazoMeses", "tasaAnual")));
    }

    // --- ayudantes ---

    private Long crear() throws Exception {
        String respuesta = mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(SOLICITUD_VALIDA))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        JsonNode json = objectMapper.readTree(respuesta);
        return json.get("id").asLong();
    }

    private void aprobar(Long id) throws Exception {
        mockMvc.perform(put(URL + "/" + id).contentType(MediaType.APPLICATION_JSON).content(actualizacion("APROBADA")))
                .andExpect(status().isOk());
    }

    private String actualizacion(String estado) {
        return """
                {
                  "nombreSolicitante": "Ana Prueba",
                  "dni": "12345678",
                  "monto": 100000,
                  "plazoMeses": 12,
                  "tasaAnual": 12,
                  "estado": "%s"
                }
                """.formatted(estado);
    }
}
