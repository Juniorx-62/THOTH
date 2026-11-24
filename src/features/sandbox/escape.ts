/**
 * Texto do usuário dentro de <script> e <style> do documento da prévia: se ele
 * trouxer `</script>` ou `</style>` (numa string, num modelo de HTML), o
 * navegador fecha a tag ali e o resto vira página. Estas funções trocam só a
 * barra, o que continua valendo dentro de strings JS/JSON e de strings CSS.
 */

export const escapeScript = (code: string) => code.replace(/<\/script/gi, '<\\/script')

export const escapeStyle = (code: string) => code.replace(/<\/style/gi, '<\\/style')

/** JSON pronto para ficar dentro de um <script>. */
export const jsonForScript = (value: unknown) => escapeScript(JSON.stringify(value))
