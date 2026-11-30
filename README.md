# lit-rdf

A collection of lightweight, declarative Web Components for building RDF-driven user interfaces with [Lit](https://lit.dev) and [Clownface](https://zazuko.github.io/clownface/).

Interactive examples, live previews, and API documentation are available in the [Storybook](https://hypermedia-app.github.io/lit-rdf/).

## Installation

```bash
npm install lit-rdf @zazuko/env-default
```

Declare `@zazuko/env-default` as an application dependency. `<rdf-environment>`
imports it at runtime, including when using the stock RDF environment.

## Available Elements

| Element | Description | Storybook |
| --- | --- | --- |
| [`<rdf-environment>`](src/components/rdf-environment.ts) | Provides an RDF/JS environment in the context for downstream elements. | - |
| [`<rdf-dataset>`](src/components/rdf-dataset.ts) | Combines child `<rdf-graph>` elements into a single RDF dataset. | - |
| [`<rdf-graph>`](src/components/rdf-graph.ts) | Data source for parent `<rdf-dataset>` elements. | - |
| [`<target-node>`](src/components/target-node.ts) | Selects focus nodes from the graph (by type, predicate, or path) with optional sorting. | [Docs](https://hypermedia-app.github.io/lit-rdf/?path=/docs/target-node--docs) ([Source](stories/TargetNode.stories.ts)) |
| [`<focus-node>`](src/components/focus-node.ts) | Sets or provides focus nodes in the context for child elements. | - |
| [`<filter-node>`](src/components/filter-node.ts) | Filters the current focus nodes using clownface filter callbacks. | [Docs](https://hypermedia-app.github.io/lit-rdf/?path=/docs/filter-node--docs) ([Source](stories/FilterNode.stories.ts)) |
| [`<traverse-graph>`](src/components/traverse-graph.ts) | Traverses RDF graph relationships along property paths and renders object nodes. | - |
| [`<resource-label>`](src/components/resource-label.ts) | Renders a human-readable label for the focus node (`rdfs:label`, `schema:name`, etc.). | - |
| [`<resource-link>`](src/components/resource-link.ts) | Renders an anchor (`<a>`) tag linking to a resource URI or property value. | - |
| [`<resource-value>`](src/components/resource-value.ts) | Formats and displays literal or resource values from the focus node. | - |

## Example Usage

Import the elements into your project:

```typescript
import 'lit-rdf'
```

In a Lit template, bind your RDF/JS dataset to `.value` on a child `<rdf-graph>`.
Add more `<rdf-graph>` children when you have multiple sources to merge.

```html
<rdf-environment>
  <rdf-dataset id="graph2">
    <rdf-graph .value=${graph}></rdf-graph>

    <!-- Target person nodes and sort them by name -->
    <target-node target-class="schema:Person" order-by="schema:name">
      <!-- Filter nodes (e.g. by custom condition) -->
      <filter-node .filter=${person => Number(person.out(ns.schema.age).value) >= 18}>
        <article>
          <!-- Display resource label and properties -->
          <h2><resource-label></resource-label></h2>
          <p>Homepage: <resource-link property="schema:url"></resource-link></p>

          <!-- Traverse relations -->
          <h3>Friends:</h3>
          <traverse-graph property-path="schema:knows">
            <p><resource-label></resource-label></p>
          </traverse-graph>
        </article>
      </filter-node>
    </target-node>
  </rdf-dataset>
</rdf-environment>
```

For more detailed guides and interactive demonstrations, visit the [Storybook documentation](https://hypermedia-app.github.io/lit-rdf/).

## Custom RDF environments

`<rdf-environment>` provides the stock `@zazuko/env/web.js` environment by default.

To use an app environment throughout your project, configure it before creating any
`<rdf-environment>` elements. In TypeScript, register its type in the same startup module.
If the page already contains the tag, configure the environment before importing
`lit-rdf` or the module that registers the element.

```ts
import { setDefaultEnvironment } from '@zazuko/env-default'
import { appEnv } from './app-env.js'

declare module '@zazuko/env-default' {
  interface EnvironmentConfig {
    rdf: typeof appEnv
  }
}

setDefaultEnvironment(appEnv)
```

In descendant Lit elements, `new Environment(this)` from `lit-rdf/controllers.js`
uses the registered type for its `.value` and its callback. The registration applies
throughout the TypeScript project, so any providers that set `rdf` directly should
supply a compatible environment as well.
