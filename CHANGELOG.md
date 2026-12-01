# lit-rdf

## 0.4.3

### Patch Changes

- f61e146: Allow `provideEnvironment` to accept a fallback that satisfies `MinimumEnvironment` while preserving the fallback's type on `rdf`.

## 0.4.2

### Patch Changes

- 92e2714: Preserve the provided RDF environment subtype in the `provideEnvironment` mixin's `rdf` property.

## 0.4.1

### Patch Changes

- 41849a2: Use `provideEnvironment(Base, defaultEnv)` to opt in to inheriting an ancestor’s RDF/JS environment. An explicit `rdf` assignment takes precedence, and `defaultEnv` is used when no ancestor provides an environment. The one-argument mixin and plain `<rdf-environment>` retain their existing behavior.

## 0.4.0

### Minor Changes

- dc57e69: `rdf-dataset.value` is now a read-only view of the datasets contributed by its child `<rdf-graph>` elements. It returns an empty RDF/JS dataset when no graph contributes data. The `value` attribute on `<rdf-dataset>` has been removed.
  
  Move Lit bindings from `<rdf-dataset .value=${data}>` to a child `<rdf-graph .value=${data}></rdf-graph>`. For imperative updates, assign `graphElement.value = data` on the child `<rdf-graph>`.
  
  This also fixes teardown errors and rebuilds the combined dataset on reconnect, including when the last child graph was removed while detached.

### Patch Changes

- dc57e69: Throw an actionable error when an environment controller is connected without a defined RDF/JS environment provider.
- dc57e69: Allow apps to configure a custom RDF/JS environment at startup and register its type through module augmentation. Apps that use the stock environment retain its full type.
- 3ec5f7f: Allow GraphPointer property bindings for all four target-node selectors, matching the existing Clownface runtime support.

## 0.3.5

### Patch Changes

- c557dd5: Remove superfluous `postinstall` script

## 0.3.4

### Patch Changes

- 0bd749b: Include the lit-rdf skill in the published package and clarify when to use it.

## 0.3.3

### Patch Changes

- 3b452a8: Remove unused direct dependency `rdf-canonize`
- 3b452a8: Update `@zazuko/env` to `^3.0.4`.
- 5a504bc: Made `@zazuko/prefixes` a peer dependency
- 3b452a8: Add a repository AI skill demonstrating lit-rdf data binding, filtering, sorting, and custom component patterns, with an interactive example and contributor guidance.

## 0.3.2

### Patch Changes

- ee852da: Allow both `[id]` and `[data-attribute]` to select the graph from `window.graphs`
- ee852da: `rdf-graph` should not rely on RDF environment so that populating data from `window.graphs` is as fast as possible

## 0.3.1

### Patch Changes

- 248eebf: No actual `custom-elements.js` module caused issues at runtime
- 7a53892: `rdf-graph` now initializes itself from 'window.graphs`
- 7a53892: Removed `data-graph.js` (technically breaking change but the script does not work in 4.0 anyway)

## 0.3.0

### Minor Changes

- 78012d0: Removed mixins `provideDataset`, `provideGraph`, `provideTargetNode` and `traverseGraph`. Their functionality is now provided by the respective elements.
- 78012d0: Removed `data-graph` and introduced `rdf-dataset` and `rdf-graph` instead

### Patch Changes

- b3e31ed: Added `<filter-node>` element

## 0.2.2

### Patch Changes

- af27103: Sorting numeric literals is now correctly based on value and not plain literal form
- af27103: Added `<resource-value>` component

## 0.2.1

### Patch Changes

- 02c819c: Added `order-dir` and function-based `orderBy` to `<target-node>`

## 0.2.0

### Minor Changes

- db31aa2: Removed `provideFocusNode`, `provideGraph` and `provideEnvironment` mixins. Instead, the respecitve controllers must be used
- db31aa2: Change the `resource-label` `property` property to `predicate`.

## 0.1.0

### Minor Changes

- First release
