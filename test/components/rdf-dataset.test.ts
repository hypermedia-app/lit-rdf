import { expect, fixture, html } from '@open-wc/testing'
import $rdf from '@zazuko/env/web.js'
import type RdfDataset from '../../src/components/rdf-dataset.js'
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
    expect(dataset.value?.size).to.equal(2)

    dataset.querySelector('rdf-graph')!.remove()
    const beforeReconnect = dataset.value
    expect(beforeReconnect?.size).to.equal(1)
    expect(beforeReconnect?.has(survivingQuad)).to.equal(true)

    dataset.remove()
    environment.append(dataset)
    await dataset.updateComplete

    expect(dataset.value).not.to.equal(beforeReconnect)
    expect(dataset.value?.size).to.equal(1)
    expect(dataset.value?.has(survivingQuad)).to.equal(true)
  })
})
