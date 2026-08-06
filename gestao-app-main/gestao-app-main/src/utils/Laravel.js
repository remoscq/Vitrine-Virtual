import axios from 'axios'

const getFilterType = (name, customPatters = []) => {
  const defaultType = 'like'

  const patterns = [
    ...customPatters,
    ['_id', 'where'],
    ['_at', 'between'],
    ['date', 'between'],
    ['search', 'search']
  ]

  const [, type] = patterns.find(([pattern]) => name.match(pattern)) || []

  return type || defaultType
}

const formatValue = (key, value) => {
  if (Array.isArray(value)) {
    return value.map((item) => formatValue(key, item).find(Boolean))
  }

  if (value instanceof Object) {
    return Object.entries(value)
      .filter(([, innerValue]) => {
        return !(innerValue == null || innerValue === '')
      })
      .map(([innerKey, innerValue]) => {
        return formatValue(innerKey, innerValue).find(Boolean) // ignore deeper values
      })
  } else {
    return [`${key},${value}`]
  }
}

export function formatLaravelFilters (params, customPatters = {}) {
  const paramsFormatted = Object.entries(params)
    .filter(([key, value]) => {
      return key !== 'from' && !(value == null || value === '')
    })
    .reduce(
      (formatted, [key, value]) => {
        if (customPatters[key] === 'raw') {
          formatted[key] = value
          return formatted
        }

        key = String(key).replace(/:/g, '.') // use deep props in laravel

        const type = getFilterType(key, Object.entries(customPatters))

        formatted[type].push(...formatValue(key, value))

        return formatted
      },
      { like: [], where: [], search: [], between: [] }
    )

  return paramsFormatted
}

export function getResponseError (error) {
  if (!axios.isAxiosError(error)) {
    return 'Erro inesperado, tente novamente em alguns instantes'
  }

  const validationError = getInvalidFields(error)

  if (validationError) {
    return validationError
  }

  const defaults = {
    401: 'Você precisa fazer login',
    403: 'Você não tem permissão para usar este recurso',
    422: 'Verifique os dados e tente novamente',
    0: 'Verifique sua conexão com a internet'
  }

  const defaultMessage = defaults[error.response?.status] || 'Tente novamente em alguns instantes'

  const messages = error.response?.data?.message

  const firstMessage = Array.isArray(messages)
    ? messages.find(Boolean)?.error?.find(Boolean)
    : messages

  return firstMessage || defaultMessage
}

export function getInvalidFields (error) {
  const validations = {
    'validation.exists': ':attribute selecionado é inválido.',
    'validation.unique': ':attribute já cadastrado(a) anteriormente.',
    'validation.required': ':attribute é obrigatório.'
  }

  const labels = {
    email: 'Email',
    city: 'Cidade',
    document: 'CNPJ / CPF',
    phone: 'Telefone',
    plate: 'Placa',
    stage: 'Etapa',
    status: 'Situação',
    renavam: 'RENAVAM',
    services: 'Serviço',
    start_at: 'Inicío',
    name: 'Nome',
    end_at: 'Termino',
    value: 'Valor',
    created_at: 'Periodo',
    collaborators: 'Colaborador',
    stores: 'Estabelecimento',
    payments: 'Pagamento',
    companies: 'Empresa',
    purchases: 'Compra',
    sales: 'Venda',
    groups: 'Grupo',
    credits: 'Saldo',
    company_user: 'Usuário',
    bank_id: 'Banco',
    '(customer|client)(_name)?': 'Cliente'
  }

  try {
    const messages = error?.response?.data?.message?.map(erro => {
      const field = Object.keys(erro)[0]
      const validationType = erro[field][0]

      const [, fieldName] = Object.entries(labels).find(([pattern, mappedLabel]) => {
        return field.match(pattern)
      })

      return validations[validationType].replace(':attribute', fieldName)
    })

    return messages.find(Boolean)
  } catch (exception) {
    console.info(error, exception)
    return ''
  }
}
