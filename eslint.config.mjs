
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
    rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'vue/require-default-prop': 'off',
        '@typescript-eslint/no-unused-vars': 'warn',
        '@typescript-eslint/unified-signatures': 'off',
        'vue/attributes-order': 'off',
        'vue/first-attribute-linebreak': 'off',
        'vue/html-closing-bracket-newline': 'off',
        'vue/max-attributes-per-line': 'off',
        'vue/multiline-html-element-content-newline': 'off',
        'vue/singleline-html-element-content-newline': 'off',
        'vue/html-self-closing': 'off'
    }
})
