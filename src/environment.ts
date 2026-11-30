import type { Environment as RdfEnv } from '@rdfjs/environment/Environment.js'
import type { DataFactory } from '@rdfjs/types'
import type NsBuildersFactory from '@tpluscode/rdf-ns-builders'
import type { Environment as DefaultEnvironment } from '@zazuko/env-default'
import type { DatasetFactory } from '@zazuko/env/lib/DatasetFactory.js'
import type $rdf from '@zazuko/env/web.js'
import type ClownfaceFactory from 'clownface/Factory.js'

/** RDF/JS environment with the Clownface, dataset, data model, and namespace builder factories. */
export type MinimumEnvironment = RdfEnv<ClownfaceFactory | DatasetFactory | DataFactory | NsBuildersFactory>

/** The registered RDF/JS environment type, defaulting to the full stock web environment. */
export type Environment = DefaultEnvironment extends MinimumEnvironment
  ? DefaultEnvironment
  : typeof $rdf
