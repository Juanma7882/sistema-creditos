# Guion del video (2 minutos)

Ritmo de referencia: unas 130 palabras por minuto. Cada bloque dice qué se ve en
pantalla y qué se dice. Grabar con la app levantada con `docker compose up --build`
y la base vacía. Cuando esté la capa 3D, reemplazar el bloque 1 (ver nota al final).

---

### 1. Presentación · 0:00 a 0:15

**Pantalla:** la lista vacía de la app, con el estado "Todavía no hay solicitudes".

**Voz:**
"Hola, soy Juan. Armé por mi cuenta una mini feature de solicitudes de crédito,
parecida a la de la semana 4 de Kala.init: pantalla, endpoint y base de datos,
todo levantando con un solo comando de Docker."

### 2. Crear con validación · 0:15 a 0:45

**Pantalla:** "Crear la primera solicitud". Escribir un nombre, un DNI de 3 dígitos,
monto 150000,50, plazo 12, tasa 75,5. Mostrar que aparece la cuota. Tocar "Crear":
el error aparece en el DNI con el foco puesto ahí. Corregir el DNI y crear.

**Voz:**
"Mientras escribo, la cuota la calcula el backend con un endpoint de simulación:
el front no hace cuentas con dinero, solo formatea. Si un dato está mal, el error
aparece en el campo y el foco va directo ahí. Las reglas son las mismas en Zod y en
Bean Validation, y si el backend responde 400, el error también se pinta en el campo."

### 3. Lista, filtro y estados · 0:45 a 1:10

**Pantalla:** la lista con el aviso "Solicitud creada.". Editar la solicitud y
pasarla a "Aprobada". Volver: ya no aparece "Editar". Tocar el filtro "Aprobadas"
y mostrar la URL con `?estado=APROBADA`. Borrar otra solicitud con la confirmación.

**Voz:**
"Solo se pueden editar las pendientes: una vez aprobada, el backend responde 409.
El filtro queda en la URL, así se puede compartir. Para borrar, se pide
confirmación con un diálogo nativo y accesible."

### 4. Backend · 1:10 a 1:40

**Pantalla:** `CalculadoraCuota.java`, después `CalculadoraCuotaTest.java` y la
terminal con `./mvnw verify` en verde.

**Voz:**
"El cálculo es sistema francés con BigDecimal, en una clase sin Spring. Uso 34
dígitos de precisión y redondeo una sola vez, al final. La tasa cero es un caso
aparte, porque la fórmula dividiría por cero. Hay tests con valores conocidos y
tests de integración con MockMvc sobre H2, que corren las mismas migraciones de
Flyway que PostgreSQL."

### 5. Cierre · 1:40 a 2:00

**Pantalla:** el README, en la sección "Decisiones y por qué".

**Voz:**
"En el README dejé cada decisión con su porqué: el lazy loading, los errores
uniformes, cómo viaja el dinero sin punto flotante. Me encantaría seguir
aprendiendo con ustedes en Kala.init. ¡Gracias!"

---

**Nota para cuando esté la capa 3D:** reemplazar el bloque 1 por 15 segundos del
recorrido (loader con el nombre → cuarto gamer → la cámara entra al monitor) y
cerrar con el "¡Felices fiestas!" en lugar del README, si entra en el tiempo.
