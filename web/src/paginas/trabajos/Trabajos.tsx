import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { quitarDeGuardados } from '../../utilidades/perfil'
import { textoDeError } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar } from './estados'
import { ListaDeTrabajos } from './ListaDeTrabajos'
import { VistaRapida } from './VistaRapida'

type Esquemas = components['schemas']
type Pagina = Esquemas['PaginaDeRecomendaciones']
type Catalogos = Esquemas['Catalogos']
type Recomendacion = Esquemas['Recomendacion']

export function Trabajos() {
  const [texto, setTexto] = useState('')
  const [textoBuscado, setTextoBuscado] = useState('')
  const [soloCaben, setSoloCaben] = useState(false)
  const [deMiCarrera, setDeMiCarrera] = useState(false)
  const [soloGuardadas, setSoloGuardadas] = useState(false)
  const [vistaRapida, setVistaRapida] = useState<Recomendacion | null>(null)
  const [pagina, setPagina] = useState(0)
  const [datos, setDatos] = useState<Pagina | null>(null)
  const [catalogos, setCatalogos] = useState<Catalogos | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [perfilIncompleto, setPerfilIncompleto] = useState(false)
  const [reintentos, setReintentos] = useState(0)
  const buscadorId = useId()
  // Cada búsqueda lleva su número: una respuesta vieja no pisa a una más nueva.
  const secuencia = useRef(0)

  // Se espera 300 ms tras la última tecla antes de pedir.
  useEffect(() => {
    const temporizador = setTimeout(() => setTextoBuscado(texto.trim()), 300)
    return () => clearTimeout(temporizador)
  }, [texto])

  useEffect(() => {
    const mia = ++secuencia.current
    setCargando(true)
    setError(null)
    setPerfilIncompleto(false)
    pedir('get', '/recomendaciones', {
      consulta: {
        ...(textoBuscado ? { texto: textoBuscado } : {}),
        soloCaben,
        deMiCarrera,
        soloGuardadas,
        pagina,
      },
    })
      .then((respuesta) => {
        if (mia === secuencia.current) setDatos(respuesta)
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setError(textoDeError(fallo))
        setPerfilIncompleto(fallo instanceof ErrorDeApi && fallo.codigo === 'PERFIL_INCOMPLETO')
      })
      .finally(() => {
        if (mia === secuencia.current) setCargando(false)
      })
  }, [textoBuscado, soloCaben, deMiCarrera, soloGuardadas, pagina, reintentos])

  useEffect(() => {
    // Los km y los nombres salen del catálogo; si no llega, la lista igual se muestra.
    pedir('get', '/catalogos')
      .then(setCatalogos)
      .catch(() => setCatalogos(null))
  }, [])

  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.tamano)) : 1
  const kmDe = (barrio: string) => catalogos?.barrios.find((uno) => uno.nombre === barrio)?.kmDesdeUce
  const sinOtrosFiltros = soloGuardadas && !soloCaben && !deMiCarrera && !textoBuscado

  const actualizarGuardado = (ofertaId: number, guardada: boolean) => {
    if (!datos) return
    setDatos((actual) =>
      actual
        ? guardada || !soloGuardadas
          ? {
              ...actual,
              elementos: actual.elementos.map((una) =>
                una.oferta.id === ofertaId ? { ...una, guardada } : una,
              ),
            }
          : quitarDeGuardados(actual, ofertaId)
        : actual,
    )
    setVistaRapida((actual) =>
      actual && actual.oferta.id === ofertaId ? { ...actual, guardada } : actual,
    )
    if (!guardada && soloGuardadas) {
      setVistaRapida(null)
      // Se vuelve a pedir la página: al quitar uno, el servidor corre los de la siguiente.
      if (quitarDeGuardados(datos, ofertaId).elementos.length === 0 && pagina > 0) setPagina(pagina - 1)
      else setReintentos((n) => n + 1)
    }
  }

  const todos = !soloCaben && !deMiCarrera && !soloGuardadas

  return (
    <div className="pagina-trabajo">
      <h1 className="sr-only">Trabajo</h1>
      <form
        className="filtros"
        onSubmit={(evento) => evento.preventDefault()}
        aria-label="Buscar y filtrar trabajos"
      >
        <div role="group" aria-label="Filtros">
          <Boton
            variante="borde"
            chico
            aria-pressed={todos}
            onClick={() => {
              setSoloCaben(false)
              setDeMiCarrera(false)
              setSoloGuardadas(false)
              setPagina(0)
            }}
          >
            Todos
          </Boton>
          <Boton
            variante="borde"
            chico
            aria-pressed={soloCaben}
            onClick={() => {
              setSoloCaben((esta) => !esta)
              setPagina(0)
            }}
          >
            Cabe en mi semana
          </Boton>
          <Boton
            variante="borde"
            chico
            aria-pressed={deMiCarrera}
            onClick={() => {
              setDeMiCarrera((esta) => !esta)
              setPagina(0)
            }}
          >
            De mi carrera
          </Boton>
          <Boton
            variante="borde"
            chico
            aria-pressed={soloGuardadas}
            onClick={() => {
              setSoloGuardadas((esta) => !esta)
              setPagina(0)
            }}
          >
            Guardados
          </Boton>
        </div>
        <div className="campo buscador-trabajos">
          <label className="sr-only" htmlFor={buscadorId}>
            Buscar trabajos
          </label>
          <input
            id={buscadorId}
            type="search"
            value={texto}
            onChange={(evento) => {
              setTexto(evento.target.value)
              setPagina(0)
            }}
            placeholder="Buscar trabajos"
          />
        </div>
      </form>

      {cargando && !datos && <Cargando texto="Cargando trabajos…" />}
      {error && (
        <ErrorConReintentar mensaje={error} alReintentar={() => setReintentos((n) => n + 1)} />
      )}
      {datos && (
        <ListaDeTrabajos
          pagina={datos}
          catalogos={catalogos}
          textoVacio={sinOtrosFiltros ? 'Todavía no guardas trabajos.' : undefined}
          alVistaRapida={setVistaRapida}
        />
      )}

      {datos && datos.total > datos.tamano && (
        <div className="paginacion">
          <Boton variante="borde" chico disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>
            Anterior
          </Boton>
          <span aria-live="polite">
            Página {pagina + 1} de {totalPaginas}
          </span>
          <Boton
            variante="borde"
            chico
            disabled={pagina + 1 >= totalPaginas}
            onClick={() => setPagina(pagina + 1)}
          >
            Siguiente
          </Boton>
        </div>
      )}

      {perfilIncompleto && (
        <p>
          <Link to="/perfil">Completar mi perfil</Link>
        </p>
      )}

      {vistaRapida && (
        <VistaRapida
          recomendacion={vistaRapida}
          kmDesdeUce={kmDe(vistaRapida.oferta.barrio)}
          alCerrar={() => setVistaRapida(null)}
          alCambiarGuardado={actualizarGuardado}
        />
      )}
    </div>
  )
}
