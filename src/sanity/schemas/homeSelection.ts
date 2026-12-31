import { defineType, defineField, defineArrayMember } from 'sanity'

export default defineType({
  name: 'homeSelection', type: 'document', title: 'Homepage collection',
  fields: [
    defineField({ name: 'eyebrow', title: 'Hero label', type: 'string' }),
    defineField({ name: 'heading', title: 'Hero headline', type: 'string' }),
    defineField({ name: 'intro', title: 'Hero introduction', type: 'text', rows: 3 }),
    defineField({ name: 'title', title: 'Collection heading', type: 'string' }),
    defineField({
      name: 'groups', type: 'array', title: 'Featured groups',
      description: 'Drag groups and artworks to reorder. The first work opens the homepage using its first Room scene. Use each painting once. Only public works are shown.',
      of: [defineArrayMember({
        name: 'selectionGroup', type: 'object', title: 'Group',
        fields: [
          defineField({ name: 'title', type: 'string', title: 'Group name', validation: r => r.required() }),
          defineField({ name: 'works', type: 'array', title: 'Artworks in display order',
            of: [defineArrayMember({type: 'reference', weak: true, to: [{type: 'artwork'}]})],
            validation: r => r.unique().min(1).required() }),
        ],
        preview: { select: {title: 'title', works: 'works'}, prepare: ({title, works}) =>
          ({title, subtitle: (works?.length || 0) + ' artworks'}) },
      })],
    }),
  ],
})
