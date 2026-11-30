import { expect, fixture, html } from '@open-wc/testing'
import $rdf from '@zazuko/env/web.js'
import type RdfDataset from '../../src/components/rdf-dataset.js'
import type { HTMLRdfDatasetElement } from '../../src/custom-elements.js'
import '../../src/components/rdf-dataset.js'
import '../../src/components/rdf-environment.js'
import '../../src/components/rdf-graph.js'

describe('rdf-dataset', function () {
  it('removes a child graph and rebuilds the surviving graph on reconnect', async function () {
    const graph1 = $rdf.namedNode('https://example.org/graph1')
    const graph2 = $rdf.namedNode('https://example.org/graph2')
    const subject = $rdf.namedNode('https://example.org/subject')
    const first = $rdf.quad(subject, $rdf.ns.rdfs.label, $rdf.literal('First'))
    const second = $rdf.quad(subject, $rdf.ns.rdfs.label, $rdf.literal('Second'))
    const survivingQuad = $rdf.quad(second.subject, second.predicate, second.object, graph2)
    const environment = await fixture(html`
      <rdf-environment>
        <rdf-dataset>
          <rdf-graph .graph=${graph1} .value=${$rdf.dataset([first])}></rdf-graph>
          <rdf-graph .graph=${graph2} .value=${$rdf.dataset([second])}></rdf-graph>
        </rdf-dataset>
      </rdf-environment>
    `)
    const dataset = environment.querySelector<RdfDataset>('rdf-dataset')!
    expect(dataset.value.size).to.equal(2)

    dataset.querySelector('rdf-graph')!.remove()
    const beforeReconnect = dataset.value
    expect(beforeReconnect.size).to.equal(1)
    expect(beforeReconnect.has(survivingQuad)).to.equal(true)

    dataset.remove()
    environment.append(dataset)
    await dataset.updateComplete

    expect(dataset.value).not.to.equal(beforeReconnect)
    expect(dataset.value.size).to.equal(1)
    expect(dataset.value.has(survivingQuad)).to.equal(true)
  })

  it('publishes an empty dataset when the last graph is removed while detached', async function () {
    const quad = $rdf.quad($rdf.namedNode('https://example.org/subject'), $rdf.ns.rdfs.label, $rdf.literal('Label'))
    const environment = await fixture(html`
      <rdf-environment>
        <rdf-dataset>
          <rdf-graph .value=${$rdf.dataset([quad])}></rdf-graph>
        </rdf-dataset>
      </rdf-environment>
    `)
    const dataset = environment.querySelector<RdfDataset>('rdf-dataset')!
    expect(dataset.value.has(quad)).to.equal(true)

    dataset.remove()
    dataset.querySelector('rdf-graph')!.remove()
    expect(dataset.value.size).to.equal(0)
    environment.append(dataset)
    await dataset.updateComplete

    expect(dataset.value.size).to.equal(0)
  })

  it('publishes an empty dataset before connection and when no graph contributes data', async function () {
    const dataset: HTMLRdfDatasetElement = document.createElement('rdf-dataset')
    expect(dataset.value.size).to.equal(0)
    expect(() => {
      // @ts-expect-error The generated DOM declaration exposes a read-only value.
      dataset.value = $rdf.dataset()
    }).to.throw(TypeError)

    const environment = await fixture(html`<rdf-environment></rdf-environment>`)
    environment.append(dataset)
    expect(dataset.value.size).to.equal(0)
  })

  it('rejects direct writes and retains the graph contributions', async function () {
    const quad = $rdf.quad($rdf.namedNode('https://example.org/subject'), $rdf.ns.rdfs.label, $rdf.literal('Label'))
    const environment = await fixture(html`
      <rdf-environment>
        <rdf-dataset>
          <rdf-graph .value=${$rdf.dataset([quad])}></rdf-graph>
        </rdf-dataset>
      </rdf-environment>
    `)
    const dataset = environment.querySelector<RdfDataset>('rdf-dataset')!
    const aggregate = dataset.value
    expect(aggregate.has(quad)).to.equal(true)
    expect(() => {
      // @ts-expect-error The component class exposes a read-only value.
      dataset.value = $rdf.dataset()
    }).to.throw(TypeError)
    expect(dataset.hasAttribute('value')).to.equal(false)
    dataset.setAttribute('value', '[]')
    expect(dataset.value).to.equal(aggregate)
  })
})
