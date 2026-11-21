/**
 * Extrai o ID de um vídeo do YouTube a partir de qualquer formato de URL suportado:
 *   - https://www.youtube.com/watch?v=XXXXXXXXXXX
 *   - https://youtu.be/XXXXXXXXXXX
 *   - https://www.youtube.com/embed/XXXXXXXXXXX
 *   - https://www.youtube.com/v/XXXXXXXXXXX
 *   - ID puro (11 caracteres alfanuméricos)
 *
 * Retorna null se a entrada for vazia, nula ou não produzir um ID válido
 * (11 caracteres [0-9a-zA-Z_-]).
 */
export const getYouTubeID = (url) => {
  if (!url || typeof url !== 'string') {
    return null
  }

  const trimmed = url.trim()
  if (!trimmed) return null

  // Aceita ID puro (11 chars) sem protocolo
  const YOUTUBE_ID_REGEX = /^[0-9a-zA-Z_-]{11}$/
  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed
  }

  // Extrai ID de qualquer URL conhecida do YouTube
  const URL_REGEX = /(?:vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)([0-9a-zA-Z_-]{11})/
  const match = trimmed.match(URL_REGEX)
  if (match && match[1]) {
    return match[1]
  }

  // Sem correspondência — retorna null em vez de retornar a string original
  return null
}
