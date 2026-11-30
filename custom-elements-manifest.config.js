import { readFileSync, writeFileSync } from 'node:fs'
import { dts } from 'cem-plugin-dts'

const declarationsPath = './src/custom-elements.d.ts'

export default {
  globs: ['src/components/**/*.ts'],
  litelement: true,
  plugins: [
    dts({ path: declarationsPath }),
    {
      name: 'rdf-dataset-value-declaration',
      packageLinkPhase() {
        // cem-plugin-dts omits the getter's readonly flag and DatasetCore import.
        // Track the readonly fix at https://github.com/alexlafroscia/custom-elements-playground/issues/16.
        // Remove this step once generation preserves readonly and resolves DatasetCore.
        const generated = readFileSync(declarationsPath, 'utf8')
        const member = /(^interface HTMLRdfDatasetElement extends HTMLElement \{[^}]*?^ +)value: DatasetCore;/m
        const updated = generated.replace(member, '$1readonly value: DatasetCore;')
        if (updated === generated) {
          throw new Error('Could not find HTMLRdfDatasetElement.value in the generated declarations')
        }
        writeFileSync(declarationsPath, `import type { DatasetCore } from "@rdfjs/types";\n\n${updated}`)
      },
    },
  ],
}
