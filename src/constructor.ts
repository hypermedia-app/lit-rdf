import type { LitElement } from 'lit'
import type { Environment } from './environment.js'

/**
 * Constructor type for LitElement classes and mixins.
 */
export type LitElementConstructor<T = unknown> = new (...args: any[]) => T & LitElement

/**
 * Interface for elements providing an RDF/JS environment.
 */
export type WithEnvironment<E extends Environment = Environment> = {
  /** The RDF/JS environment instance. */
  rdf: E
}
