import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './src/sanity/schemas'

export default defineConfig({
  name: 'yiiart-studio',
  title: 'Yiiart Studio',
  projectId: 'zlh03v8i',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: S => S.list().title('Content').items([
        S.listItem().title('Homepage collection').id('homeSelection')
          .child(S.document().schemaType('homeSelection').documentId('homeSelection')),
        ...S.documentTypeListItems().filter(item => item.getId() !== 'homeSelection'),
      ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: templates => templates.filter(t => t.id !== 'homeSelection'),
  },
})
