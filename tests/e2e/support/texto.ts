/** Escapes `texto` for use inside a RegExp (titles may carry `.`, `(`, `+`...). */
export function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
