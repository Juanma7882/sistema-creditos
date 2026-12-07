# Guion del video (2 minutos)

Ritmo de referencia: unas 130 palabras por minuto. Cada bloque dice qué se ve en
pantalla y qué se dice. Grabar con la app levantada con `docker compose up --build`
y la base vacía. Hay una versión alternativa de los bloques 1 y 5 con la capa 3D
(ver al final).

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

## Versión con la capa 3D

**Bloque 1 (0:00 a 0:15):** abrir `/`. Se ve el loader con el nombre y después el
cuarto. Scrollear hasta que la cámara entre al monitor.
*Voz:* "Hola, soy Juan. Esta es mi presentación: un cuarto en 3D hecho con código.
Y adentro del monitor está la mini feature de solicitudes de crédito que armé, la app
real, funcionando ahí mismo."
Seguir con los bloques 2 y 3 usando la app dentro del monitor (o en `/app`, si se
lee mejor en la grabación).

**Bloque 5 (1:40 a 2:00):** scrollear hasta meterse en la pantalla: el árbol se arma solo y se escribe "¡Felices fiestas!".
*Voz:* "El 3D se carga con lazy loading y tiene una versión simple para celulares;
la app funciona sola en /app. En el README está cada decisión con su porqué.
¡Felices fiestas, y ojalá nos veamos en Kala.init!"
