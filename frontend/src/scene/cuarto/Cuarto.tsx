// Piso y dos paredes (como un diorama abierto): la cámara puede salir por arriba hacia el cielo.
export function Cuarto() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial color="#1a1030" roughness={0.8} />
      </mesh>

      <mesh position={[0, 1.75, -1.5]}>
        <planeGeometry args={[8, 3.5]} />
        <meshStandardMaterial color="#3a2470" roughness={0.9} />
      </mesh>

      <mesh position={[-3, 1.75, 1.5]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6, 3.5]} />
        <meshStandardMaterial color="#2c1a58" roughness={0.9} />
      </mesh>
    </group>
  )
}
