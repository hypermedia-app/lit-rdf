import { provide } from '@lit/context'
import { property } from 'lit/decorators.js'
import type { LitElementConstructor, WithEnvironment } from '../constructor.js'
import type { Environment, MinimumEnvironment } from '../environment.js'
import { environment as context } from '../context.js'
import { Environment as EnvironmentController } from '../controllers/Environment.js'

/**
 * Mixin that adds RDF environment providing capabilities to a Lit element.
 * Exposes an `rdf` environment property and provides it to child components via the `environment` context.
 *
 * @param base Base LitElement constructor class
 * @param defaultEnv Enables parent lookup and supplies a fallback when neither an explicit `rdf` nor a parent environment is available.
 * @returns Enhanced class providing environment context
 */
export function provideEnvironment<T extends LitElementConstructor, E extends MinimumEnvironment = Environment>(base: T, defaultEnv?: E) {
  class Impl extends base {
    private hasExplicitEnvironment?: true

    @provide({ context })
    private providedEnvironment!: E

    @property({ state: true, noAccessor: true })
    get rdf(): E {
      return this.providedEnvironment
    }

    set rdf(value: E) {
      this.hasExplicitEnvironment = true
      this.setEnvironment(value)
    }

    constructor(...args: any[]) {
      super(...args)
      if (defaultEnv !== undefined) {
        new EnvironmentController<E>(this, (value) => {
          if (!this.hasExplicitEnvironment) {
            this.setEnvironment(value)
          }
        }, defaultEnv)
      }
    }

    private setEnvironment(value: E) {
      const previous = this.providedEnvironment
      this.providedEnvironment = value
      this.requestUpdate('rdf', previous)
    }
  }

  return Impl as T & LitElementConstructor<WithEnvironment<E>>
}
