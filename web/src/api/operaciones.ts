import type { paths } from './tipos'

// Une cada ruta del contrato con lo que recibe y lo que responde.
export type Metodo = 'get' | 'post' | 'put' | 'delete'

export type Ruta<M extends Metodo> = {
  [R in keyof paths]: paths[R][M] extends { responses: unknown } ? R : never
}[keyof paths]

type Contenido<T> = T extends { content: infer C } ? C[keyof C] : undefined

type Exito<O> = O extends { responses: infer S }
  ? Contenido<S[Extract<keyof S, 200 | 201 | 202 | 204>]>
  : never

export type Respuesta<M extends Metodo, R extends keyof paths> = Exito<paths[R][M]>

type ConRuta<O> = O extends { parameters: { path: infer P } } ? { ruta: P } : { ruta?: undefined }

type ConConsulta<O> = O extends { parameters: { query: infer Q } }
  ? { consulta: Q }
  : O extends { parameters: { query?: infer Q } }
    ? { consulta?: Q }
    : { consulta?: undefined }

type ConCuerpo<O> = O extends { requestBody: { content: infer C } }
  ? { cuerpo: 'multipart/form-data' extends keyof C ? FormData : C[keyof C] }
  : { cuerpo?: undefined }

export type Opciones<M extends Metodo, R extends keyof paths> = ConRuta<paths[R][M]> &
  ConConsulta<paths[R][M]> &
  ConCuerpo<paths[R][M]>

/** Las opciones solo se pueden omitir si la operación no exige ninguna. */
export type Argumentos<M extends Metodo, R extends keyof paths> =
  object extends Opciones<M, R> ? [opciones?: Opciones<M, R>] : [opciones: Opciones<M, R>]
