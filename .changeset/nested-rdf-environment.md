---
"lit-rdf": patch
---

Use `provideEnvironment(Base, defaultEnv)` to opt in to inheriting an ancestor’s RDF/JS environment. An explicit `rdf` assignment takes precedence, and `defaultEnv` is used when no ancestor provides an environment. The one-argument mixin and plain `<rdf-environment>` retain their existing behavior.
