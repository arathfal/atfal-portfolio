export default {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  plugins: ['prettier-plugin-astro', 'prettier-plugin-tailwindcss'],
  tailwindStylesheet: './packages/ui/src/styles.css',
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
}
