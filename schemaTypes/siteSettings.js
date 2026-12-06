import { defineField, defineType } from 'sanity'
import SliderInput from './components/SliderInput'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  // Singleton — the Studio structure hides the create/duplicate affordances
  // for this type (see deskStructure.js) so only one document ever exists.
  fields: [
    defineField({
      name: 'heroTrailImages',
      title: 'Homepage hero cursor trail images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
      description:
        'Images that trail the cursor when hovering the homepage hero. Falls back to five placeholder colors when empty.',
    }),
    defineField({
      name: 'backgroundTexture',
      title: 'Background texture',
      type: 'object',
      description: 'Tiled texture behind the whole site. Leave the image empty to use the default concrete texture.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'image',
          title: 'Texture image',
          type: 'image',
        }),
        defineField({
          name: 'scale',
          title: 'Scale',
          type: 'number',
          description: 'Size of each tile relative to the image\'s original size. Default 100%.',
          options: { min: 10, max: 300, step: 5, unit: '%', defaultValue: 100 },
          components: { input: SliderInput },
          validation: (r) => r.min(10).max(300),
        }),
        defineField({
          name: 'opacity',
          title: 'Opacity',
          type: 'number',
          description: 'How visible the texture is. Default 100%.',
          options: { min: 0, max: 100, step: 1, unit: '%', defaultValue: 100 },
          components: { input: SliderInput },
          validation: (r) => r.min(0).max(100),
        }),
      ],
    }),
    defineField({
      name: 'footerTaglines',
      title: 'Footer taglines',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Short lines under the footer logo, e.g. "A Creative Studio".',
    }),
    defineField({
      name: 'contactLinks',
      title: 'Contact links',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'contactLink',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string' }),
            defineField({
              name: 'href',
              title: 'Link (leave blank for plain text, e.g. coordinates)',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'href' },
          },
        },
      ],
    }),
    defineField({
      name: 'typeformId',
      title: 'Typeform ID',
      type: 'string',
      description: 'The live-form ID used by the Contact page embed.',
    }),
  ],
})
