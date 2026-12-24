import { ErrorDeApi } from '../errores'

export function buscar<T extends { id: number }>(lista: T[], id: number): T {
  const encontrado = lista.find((uno) => uno.id === id)
  if (!encontrado) throw new ErrorDeApi('NO_EXISTE', 'No encontramos lo que buscas.')
  return encontrado
}

export function paginar<T>(todos: T[], { pagina = 0, tamano = 20 } = {}) {
  const inicio = pagina * tamano
  return { pagina, tamano, total: todos.length, elementos: todos.slice(inicio, inicio + tamano) }
}
