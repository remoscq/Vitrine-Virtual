export const maskPlate = plate => {
  return String(plate)
    .replace(/([a-z]{3})(\d{1})([a-z\d]{1})(\d{2})/gi, '$1-$2$3$4')
    .toUpperCase()
}

export const maskPhone = phone => {
  return String(phone)
    .replace(/\D/g, '')
    .replace(/^(\d{2})(\d{5}|\d{4})(\d{4})/g, '($1) $2-$3')
}

export const maskDocument = doc => {
  const [pattern, mask] =
    String(doc).length > 11
      ? [/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/g, '$1.$2.$3/$4-$5']
      : [/^(\d{3})(\d{3})(\d{3})(\d{2})/g, '$1.$2.$3-$4']

  return String(doc).replace(/\D/g, '').replace(pattern, mask)
}

export const formatNumber = (amount, scale = 2, radix = ',', mapToRadix = '.') => {
  try {
    amount = Math.abs(Number(amount) || 0).toFixed(scale)

    scale = Math.abs(scale)
    scale = isNaN(scale) ? 2 : scale

    const negativeSign = amount < 0 ? '-' : ''

    const i = parseInt(amount, 10).toString()

    const j = (i.length > 3) ? i.length % 3 : 0

    return negativeSign + (j ? i.substr(0, j) + mapToRadix : '') + i.substr(j).replace(/(\d{3})(?=\d)/g, '$1' + mapToRadix) + (scale ? radix + Math.abs(amount - i).toFixed(scale).slice(2) : '')
  } catch (e) {
    console.error(e)
  }
}

export const numberToBRL = (number) => `R$ ${formatNumber(number)}`

export const centsToBRL = (number) => {
  number = Number(number)

  const signal = number < 0 ? '-' : ''

  return `${signal}R$ ${formatNumber(number / 100)}`
}

export const abbreviateNumber = (number) => {
  number = Number(number) || 0

  const si = [
    { value: 1, symbol: '' },
    { value: 1e3, symbol: 'k' },
    { value: 1e6, symbol: 'M' },
    { value: 1e9, symbol: 'G' },
    { value: 1e12, symbol: 'T' },
    { value: 1e15, symbol: 'P' },
    { value: 1e18, symbol: 'E' }
  ]

  for (let size = si.length - 1; size >= 0; size--) {
    if (number >= si[size].value) {
      return (
        (number / si[size].value)
          .toFixed(1)
          .replace(/\.0+$|(\.[0-9]*[1-9])0+$/, '$1') + si[size].symbol
      )
    }
  }
}

export const centsToNumber = (cents) => {
  return parseFloat(cents) / 100
}

/**
 * Converte um valor monetário (número em reais, string decimal ou string mascarada BRL como "R$ 1.500,00")
 * para número decimal em reais, sem mutar a entrada. Retorna null para valores vazios ou inválidos.
 */
export const parseBRLToReais = (value) => {
  if (value === null || value === undefined || value === '') {
    return null
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  const trimmed = String(value).trim()
  if (!trimmed) {
    return null
  }

  // Formato mascarado brasileiro (ex.: "R$ 1.500,00" ou "15,50")
  if (trimmed.includes(',')) {
    const normalized = trimmed
      .replace(/R\$/gi, '')
      .replace(/\s+/g, '')
      .replace(/\./g, '')
      .replace(',', '.')
    const parsed = Number(normalized)
    return Number.isFinite(parsed) ? parsed : null
  }

  // String numérica com ponto decimal (ex.: "7.00", "120.99", "10000")
  const cleaned = trimmed.replace(/R\$/gi, '').replace(/\s+/g, '')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

/**
 * Converte um valor em reais (ou string BRL) para inteiro em centavos (contrato da API/MySQL),
 * usando Math.round para evitar imprecisões de ponto flutuante (ex.: 19.99 * 100).
 */
export const reaisToCents = (value) => {
  const reais = parseBRLToReais(value)
  if (reais === null) {
    return null
  }

  return Math.round(reais * 100)
}

export const abbreviateCents = (number) => {
  return abbreviateNumber(Number(number) / 100)
}
