import type { ReactiveControllerHost } from 'lit'
import { type Context, ContextConsumer } from '@lit/context'
import { environment } from '../context.js'
import type { Environment as AppEnvironment, MinimumEnvironment } from '../environment.js'

function missingEnvironmentError() {
  return new Error('Environment not available. Make sure a parent <rdf-environment> element or provideEnvironment() mixin provides a defined rdf environment.')
}

/**
 * Reactive controller for consuming the ambient RDF/JS environment from context.
 */
export class Environment<E extends MinimumEnvironment = AppEnvironment> {
  private consumer: ContextConsumer<Context<unknown, E>, ReactiveControllerHost & HTMLElement>

  /**
   * Initializes the environment controller for the host element.
   *
   * @param host The hosting LitElement / ReactiveControllerHost
   * @param callback Optional callback invoked whenever the environment becomes available or changes
   * @param fallback Local environment to use when no parent provides one at connection time
   */
  constructor(host: ReactiveControllerHost & HTMLElement, callback?: (value: E) => void, private readonly fallback?: E) {
    this.consumer = new ContextConsumer(host, {
      context: environment as Context<unknown, E>,
      callback: (value) => {
        if (fallback === undefined && value) {
          callback?.(value)
        }
      },
    })

    host.addController({
      hostConnected: () => {
        const value = this.value
        if (fallback !== undefined) {
          callback?.(value)
        }
      },
      hostDisconnected: () => {
        this.consumer.value = undefined
      },
    })
  }

  /**
   * Gets the consumed RDF/JS environment or the supplied fallback.
   * Throws an error if neither is available.
   */
  get value() {
    const value = this.consumer.value ?? this.fallback
    if (!value) {
      throw missingEnvironmentError()
    }

    return value
  }
}
