import { expect, fixture, html } from '@open-wc/testing'
import { getDefaultEnvironment, setDefaultEnvironment } from '@zazuko/env-default'
import $rdf from '@zazuko/env/web.js'
import { LitElement } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Environment } from '../../src/controllers/Environment.js'
import type { Environment as RdfEnvironment } from '../../src/environment.js'
import { provideEnvironment } from '../../src/mixins/environment.js'
import '../../src/components/rdf-environment.js'

@customElement('test-environment-consumer')
class TestEnvironmentConsumer extends LitElement {
  received?: RdfEnvironment

  readonly environment = new Environment(this, (value) => {
    this.received = value
  })

  connectionError?: Error

  override connectedCallback() {
    try {
      super.connectedCallback()
    }
    catch (error) {
      this.connectionError = error as Error
    }
  }
}

@customElement('test-empty-environment-provider')
class TestEmptyEnvironmentProvider extends provideEnvironment(LitElement) {
  render() {
    return html`<slot></slot>`
  }
}

const localDefault = new Proxy($rdf, {})

@customElement('test-local-environment-provider')
class TestLocalEnvironmentProvider extends provideEnvironment(LitElement, localDefault) {
  render() {
    return html`<slot></slot>`
  }
}

describe('rdf-environment', function () {
  it('provides the stock environment without startup configuration', async function () {
    setDefaultEnvironment(undefined)

    try {
      const provider = await fixture(html`
        <rdf-environment>
          <test-environment-consumer></test-environment-consumer>
        </rdf-environment>
      `)

      const consumer = provider.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!
      expect(consumer.environment.value).to.equal($rdf)
      expect(getDefaultEnvironment()).to.equal($rdf)
    }
    finally {
      setDefaultEnvironment(undefined)
    }
  })

  it('provides the environment configured through @zazuko/env-default', async function () {
    const configured = new Proxy($rdf, {})
    setDefaultEnvironment(configured)

    try {
      const provider = await fixture(html`
        <rdf-environment>
          <test-environment-consumer></test-environment-consumer>
        </rdf-environment>
      `)

      const consumer = provider.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!
      expect(consumer.environment.value).to.equal(configured)
    }
    finally {
      setDefaultEnvironment(undefined)
    }
  })

  it('provides the configured environment to descendants of new providers', async function () {
    const configured = new Proxy($rdf, {})
    setDefaultEnvironment(configured)

    try {
      const root = await fixture(html`
        <div>
          <rdf-environment>
            <test-environment-consumer></test-environment-consumer>
          </rdf-environment>
          <rdf-environment>
            <test-environment-consumer></test-environment-consumer>
          </rdf-environment>
        </div>
      `)

      const consumers = root.querySelectorAll<TestEnvironmentConsumer>('test-environment-consumer')
      expect(consumers).to.have.length(2)
      for (const consumer of consumers) {
        expect(consumer.environment.value).to.equal(configured)
        expect(consumer.received).to.equal(configured)
      }
    }
    finally {
      setDefaultEnvironment($rdf)
    }
  })

  it('uses the configured default when nested without an explicit assignment', async function () {
    const previous = getDefaultEnvironment()
    const configured = new Proxy($rdf, {})
    const parentEnvironment = new Proxy($rdf, {})
    setDefaultEnvironment(configured)

    try {
      const parent = await fixture(html`
        <rdf-environment .rdf=${parentEnvironment}>
          <rdf-environment>
            <test-environment-consumer></test-environment-consumer>
          </rdf-environment>
        </rdf-environment>
      `)
      const consumer = parent.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!

      expect(consumer.environment.value === configured, 'nested rdf-environment uses the configured default').to.be.true
    }
    finally {
      setDefaultEnvironment(previous)
    }
  })

  it('keeps an explicit environment when moved under a parent provider', async function () {
    const parentEnvironment = new Proxy($rdf, {})
    const childEnvironment = new Proxy($rdf, {})
    const root = await fixture(html`
      <div>
        <rdf-environment id="parent" .rdf=${parentEnvironment}></rdf-environment>
        <rdf-environment id="child" .rdf=${childEnvironment}>
          <test-environment-consumer></test-environment-consumer>
        </rdf-environment>
      </div>
    `)
    const parent = root.querySelector('#parent')!
    const child = root.querySelector('#child')!
    const consumer = child.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!

    expect(consumer.environment.value === childEnvironment, 'consumer uses the child environment when standalone').to.be.true

    parent.append(child)

    expect(consumer.environment.value === childEnvironment, 'explicit assignment takes precedence over parent').to.be.true
  })

  it('explains how to provide an environment when connected without one', async function () {
    const consumer = await fixture<TestEnvironmentConsumer>(html`<test-environment-consumer></test-environment-consumer>`)

    expect(consumer.connectionError).to.be.instanceOf(Error)
    expect(consumer.connectionError?.message).to.match(/<rdf-environment>|provideEnvironment/)
    expect(() => consumer.environment.value).to.throw(/<rdf-environment>|provideEnvironment/)
  })

  it('rejects a provider with an undefined environment before invoking callbacks', async function () {
    const provider = await fixture(html`
      <test-empty-environment-provider>
        <test-environment-consumer></test-environment-consumer>
      </test-empty-environment-provider>
    `)

    expect(provider).to.be.instanceOf(TestEmptyEnvironmentProvider)
    const consumer = provider.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!
    expect(consumer.connectionError).to.be.instanceOf(Error)
    expect(consumer.received).to.be.undefined
  })

  it('does not reuse the previous environment after reconnecting without a provider', async function () {
    const provider = await fixture(html`
      <rdf-environment>
        <test-environment-consumer></test-environment-consumer>
      </rdf-environment>
    `)
    const consumer = provider.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!
    const destination = await fixture(html`<div></div>`)

    expect(consumer.environment.value).to.equal($rdf)
    consumer.remove()
    destination.append(consumer)

    expect(consumer.connectionError).to.be.instanceOf(Error)
    expect(() => consumer.environment.value).to.throw(/<rdf-environment>|provideEnvironment/)
  })
})

describe('provideEnvironment', function () {
  it('leaves the one-argument mixin unset inside an environment provider', async function () {
    const parent = await fixture(html`
      <rdf-environment>
        <test-empty-environment-provider>
          <test-environment-consumer></test-environment-consumer>
        </test-empty-environment-provider>
      </rdf-environment>
    `)
    const consumer = parent.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!

    expect(consumer.connectionError).to.be.instanceOf(Error)
    expect(consumer.received).to.be.undefined
  })

  it('uses the parent when nested and the supplied default ahead of the global default when standalone', async function () {
    const previous = getDefaultEnvironment()
    const globalDefault = new Proxy($rdf, {})
    const parentEnvironment = new Proxy($rdf, {})
    setDefaultEnvironment(globalDefault)

    try {
      const root = await fixture(html`
        <div>
          <rdf-environment .rdf=${parentEnvironment}></rdf-environment>
          <test-local-environment-provider>
            <test-environment-consumer></test-environment-consumer>
          </test-local-environment-provider>
        </div>
      `)
      const parent = root.querySelector('rdf-environment')!
      const child = root.querySelector<TestLocalEnvironmentProvider>('test-local-environment-provider')!
      const consumer = child.querySelector<TestEnvironmentConsumer>('test-environment-consumer')!

      expect(consumer.environment.value === localDefault, 'supplied default takes precedence over global default').to.be.true

      parent.append(child)

      expect(consumer.environment.value === parentEnvironment, 'parent takes precedence over supplied default').to.be.true

      root.append(child)

      expect(consumer.environment.value === localDefault, 'supplied default returns after leaving the parent').to.be.true

      parent.append(child)

      expect(consumer.environment.value === parentEnvironment, 'parent is inherited again after reconnecting').to.be.true

      child.rdf = globalDefault
      root.append(child)
      parent.append(child)

      expect(consumer.environment.value === globalDefault, 'later explicit assignment takes precedence over parent').to.be.true
    }
    finally {
      setDefaultEnvironment(previous)
    }
  })
})
