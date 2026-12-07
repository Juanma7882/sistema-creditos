// Piso y dos paredes. Las paredes son más altas que el encuadre para que desde ningún
// punto del recorrido se vea por encima de ellas.
const ALTO_PARED = 7
export function Cuarto() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial color="#1a1030" roughness={0.8} />
      </mesh>

      <mesh position={[0, ALTO_PARED / 2, -1.5]}>
        <planeGeometry args={[10, ALTO_PARED]} />
        <meshStandardMaterial color="#3a2470" roughness={0.9} />
      </mesh>

      <mesh position={[-3, ALTO_PARED / 2, 1.5]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6, ALTO_PARED]} />
        <meshStandardMaterial color="#2c1a58" roughness={0.9} />
      </mesh>
    </group>
  )
}
