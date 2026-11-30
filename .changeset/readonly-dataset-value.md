---
"lit-rdf": minor
---

`rdf-dataset.value` is now a read-only view of the datasets contributed by its child `<rdf-graph>` elements. It returns an empty RDF/JS dataset when no graph contributes data. The `value` attribute on `<rdf-dataset>` has been removed.

Move Lit bindings from `<rdf-dataset .value=${data}>` to a child `<rdf-graph .value=${data}></rdf-graph>`. For imperative updates, assign `graphElement.value = data` on the child `<rdf-graph>`.

This also fixes teardown errors and rebuilds the combined dataset on reconnect, including when the last child graph was removed while detached.
