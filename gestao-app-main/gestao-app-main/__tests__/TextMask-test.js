/* eslint-env jest */
import {
  centsToBRL,
  centsToNumber,
  parseBRLToReais,
  reaisToCents
} from '../src/utils/TextMask'

describe('Conversão monetária (TextMask)', () => {
  test.each([
    ['R$ 7,00', 7.0, 700],
    ['R$ 15,50', 15.5, 1550],
    ['R$ 120,99', 120.99, 12099],
    ['R$ 1.500,00', 1500.0, 150000],
    ['R$ 10.000,00', 10000.0, 1000000]
  ])('converte %s para %s reais e %s centavos', (masked, expectedReais, expectedCents) => {
    expect(parseBRLToReais(masked)).toBe(expectedReais)
    expect(reaisToCents(masked)).toBe(expectedCents)
    expect(reaisToCents(expectedReais)).toBe(expectedCents)
  })

  test('trata campo vazio ou nulo sem gerar NaN', () => {
    expect(parseBRLToReais('')).toBeNull()
    expect(parseBRLToReais('   ')).toBeNull()
    expect(parseBRLToReais(null)).toBeNull()
    expect(parseBRLToReais(undefined)).toBeNull()
    expect(reaisToCents('')).toBeNull()
    expect(reaisToCents(null)).toBeNull()
  })

  test('evita imprecisão de ponto flutuante ao converter para centavos', () => {
    // Em JS puro, 19.99 * 100 === 1998.9999999999998
    expect(reaisToCents(19.99)).toBe(1999)
    expect(reaisToCents('R$ 19,99')).toBe(1999)
    expect(reaisToCents('R$ 0,99')).toBe(99)
  })

  test('preserva o ciclo de edição de produto existente (centavos -> reais -> centavos)', () => {
    const backendCents = 1550
    const formikValue = centsToNumber(backendCents)
    expect(formikValue).toBe(15.5)
    expect(centsToBRL(backendCents)).toBe('R$ 15,50')
    expect(reaisToCents(formikValue)).toBe(1550)
  })

  test('não muta o objeto original de valores do Formik ao montar payload', () => {
    const formikValues = { name: 'Produto Teste', value: 7 }
    const payload = { ...formikValues, value: reaisToCents(formikValues.value) }

    expect(payload.value).toBe(700)
    expect(formikValues.value).toBe(7)
  })
})
