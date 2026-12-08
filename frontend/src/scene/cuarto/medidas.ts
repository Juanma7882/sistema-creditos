// Medidas compartidas (en metros, aprox.). El recorrido de la cámara apunta al centro de la pantalla.
export const ALTO_ESCRITORIO = 0.75

export const PANTALLA = {
  ancho: 1.2,
  alto: 0.675, // 16:9
  centro: [0, 1.27, -0.2] as [number, number, number],
}

// Árbol de Navidad del final, en el piso a la derecha del escritorio (que llega hasta x = 1.2).
export const ARBOL = {
  posicion: [2.3, 0, 0.3] as [number, number, number],
}
