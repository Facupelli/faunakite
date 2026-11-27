import {defineField, defineType} from 'sanity'

function requireTranslations(value: unknown) {
  const translations = Array.isArray(value) ? value : []
  return (
    ['es', 'en'].every((locale) =>
      translations.some(
        (entry) => entry?._key === locale && typeof entry.value === 'string' && entry.value.trim(),
      ),
    ) || 'Completá este campo en español e inglés antes de publicar.'
  )
}

export const teamMemberType = defineType({
  name: 'teamMember',
  title: 'Miembro del equipo',
  type: 'document',
  orderings: [
    {title: 'Orden de aparición', name: 'displayOrder', by: [{field: 'displayOrder', direction: 'asc'}, {field: 'name', direction: 'asc'}]},
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Nombre',
      type: 'string',
      validation: (rule) => rule.required().custom((value) => !value || !!value.trim() || 'Ingresá un nombre.'),
    }),
    defineField({
      name: 'position',
      title: 'Rol',
      type: 'internationalizedArrayString',
      validation: (rule) => rule.required().custom(requireTranslations),
    }),
    defineField({
      name: 'description',
      title: 'Biografía',
      type: 'internationalizedArrayText',
      validation: (rule) => rule.required().custom(requireTranslations),
    }),
    defineField({
      name: 'image',
      title: 'Retrato',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: 'languages',
      title: 'Idiomas que habla',
      description: 'Agregá un código en mayúsculas por idioma. Por ejemplo: ES, EN o IT.',
      type: 'array',
      of: [{type: 'string', validation: (rule) => rule.required().regex(/^[A-Z]{2,3}$/)}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Orden de aparición',
      description: 'Los números más bajos aparecen primero. Usá intervalos (10, 20, 30) para dejar espacio entre perfiles.',
      type: 'number',
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  preview: {
    select: {title: 'name', media: 'image', order: 'displayOrder'},
    prepare({title, media, order}) {
      return {title, media, subtitle: typeof order === 'number' ? `Orden: ${order}` : undefined}
    },
  },
})
