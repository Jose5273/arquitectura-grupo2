import { arquitecturaActual, elegirArquitectura, listarArquitecturas } from '../api/arquitecturas'

export function SelectorDeArquitectura() {
  function cambiar(codigo: string) {
    elegirArquitectura(codigo)
    // Recargar evita mezclar en pantalla datos de dos arquitecturas.
    window.location.reload()
  }

  return (
    <label className="selector">
      <span>Arquitectura</span>
      <select value={arquitecturaActual().codigo} onChange={(evento) => cambiar(evento.target.value)}>
        {listarArquitecturas().map(({ codigo, nombre }) => (
          <option key={codigo} value={codigo}>
            {nombre}
          </option>
        ))}
      </select>
    </label>
  )
}
