import { css, html, LitElement } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { provide } from '@lit/context'
import Dataset from '@rdfjs/dataset'
import type { DatasetCore, NamedNode } from '@rdfjs/types'
import type { DatasetProvider } from '../context.js'
import { dataset as context, datasetProvider } from '../context.js'
import { Environment } from '../controllers/Environment.js'

/**
 * Combines RDF data contributed by child `<rdf-graph>` elements and provides it in context.
 *
 * @summary Provides the combined RDF dataset to child elements.
 * @tag rdf-dataset
 * @slot - Default slot for child elements that consume the RDF graph context.
 */
@customElement('rdf-dataset')
export default class RdfDataset extends LitElement implements DatasetProvider {
  static styles = css`
    :host {
      display: contents;
    }
  `

  /** @ignore */
  private graphs: Map<HTMLElement, { dataset: DatasetCore, graph: NamedNode | undefined }> = new Map()
  private env = new Environment(this)

  /** @ignore */
  @provide({ context })
  @state()
  private _aggregate: DatasetCore = Dataset.dataset()

  /** @ignore */
  @provide({ context: datasetProvider })
  @state()
  private provider: DatasetProvider = this

  /** The combined RDF/JS dataset, which is empty when no graphs contribute data. */
  get value(): DatasetCore {
    return this._aggregate
  }

  connectedCallback() {
    super.connectedCallback()
    this.updateDataset()
  }

  /** Registers or updates a named or default graph contributed by a child element. */
  updateGraph(host: HTMLElement, dataset: DatasetCore, graph: NamedNode | undefined): void {
    if (host.isConnected) {
      this.graphs.set(host, { dataset, graph })
      this.updateDataset()
    }
  }

  /**
   * Removes a graph previously registered by a child element.
   *
   * @param host The hosting element whose graph to remove
   */
  removeGraph(host: HTMLElement): void {
    if (this.graphs.delete(host)) {
      this.updateDataset()
    }
  }

  /** @ignore */
  private updateDataset() {
    // Child graphs can unregister after this element's environment has been cleared.
    if (!this.isConnected) {
      if (this.graphs.size === 0) {
        this._aggregate = Dataset.dataset()
      }
      return
    }

    const rdf = this.env.value
    this._aggregate = [...this.graphs.values()]
      .reduce((acc: ReturnType<typeof rdf.dataset>, { dataset, graph }) => {
        if (graph) {
          return acc.merge([...dataset].map(quad => rdf.fromQuad({
            ...quad,
            termType: 'Quad',
            graph,
          })))
        }

        return acc.merge(dataset)
      }, rdf.dataset())
  }

  render(): unknown {
    return html`<slot></slot>`
  }
}
