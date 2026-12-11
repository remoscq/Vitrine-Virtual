import React from 'react'
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { Block } from 'galio-framework'
import Input from '../../components/Form/Input'
import { api } from '../../services/api'
import Select from '../../components/Form/Select'
import { formatLaravelFilters, getResponseError } from '../../utils/Laravel'
import Header from '../../components/Header'
import Toast from 'react-native-toast-message'
import NormalButton from '../../components/NormalButton'
import Theme from '../../constants/Themes'

// Perfis de usuário disponíveis no cadastro
const USER_PROFILE_OPTIONS = [
  { id: 'COMPANY', name: 'Empresa / Fornecedora' },
  { id: 'CUSTOMER', name: 'Consumidora' }
]

// Constante central para o perfil consumidora — evita "magic strings" espalhadas
const PERFIL_CONSUMIDORA = 'CUSTOMER'

// Schema Yup com validação condicional de Razão Social.
// Regra: legal_name é obrigatório SOMENTE quando user_type for COMPANY.
// - user_type === ''       → perfil ainda não escolhido → legal_name opcional
//   (o erro de user_type required já bloqueia o submit neste estado)
// - user_type === CUSTOMER → Consumidora → legal_name opcional
// - user_type === COMPANY  → Empresa     → legal_name required
const validationSchema = Yup.object().shape({
  user_type: Yup.string().required('Selecione o tipo de perfil'),
  name: Yup.string().required('Nome é obrigatório'),
  legal_name: Yup.string().when('user_type', {
    is: 'COMPANY',
    then: (schema) => schema.required('Razão Social é obrigatória'),
    otherwise: (schema) => schema.optional()
  }),
  document: Yup.string().required('CPF/CNPJ é obrigatório'),
  email: Yup.string().email('E-mail inválido').required('E-mail é obrigatório'),
  cel_phone: Yup.string().required('Telefone é obrigatório'),
  password: Yup.string().min(6, 'Senha deve ter no mínimo 6 caracteres').required('Senha é obrigatória')
})

const CompanySignUp = ({ navigation }) => {
  const [isLoading, setIsLoading] = React.useState(false)
  const [states, setStates] = React.useState([])
  const [cities, setCities] = React.useState([])
  const formik = React.useRef()

  const onSubmit = React.useCallback(async (data) => {
    try {
      setIsLoading(true)

      // Para Consumidora, garantimos que legal_name não seja enviado nem bloqueie o cadastro
      const payload = { ...data }
      if (payload.user_type === PERFIL_CONSUMIDORA) {
        delete payload.legal_name
      }

      await api.post('empresa/cadastro', payload)
      Toast.show({ type: 'success', text1: 'sucesso', text2: 'Cadastro realizado!' })
      navigation.navigate('login')
    } catch (e) {
      Toast.show({
        type: 'error',
        text1: 'Erros',
        text2: getResponseError(e)
      })
    } finally {
      setIsLoading(false)
    }
  }, [navigation])

  React.useEffect(() => {
    try {
      const requests = []
      requests.push(api.get('/states', { params: { paginate: false } })
        .then(({ data: response }) => {
          setStates(response.data)
        }).catch(error => {
          console.log('Erro ao buscar STATES', error)
        }))
      Promise.all(requests)
    } catch (e) {
      console.error(e)
    }
  }, [])

  const handleStateSelect = React.useCallback(async (id) => {
    formik?.current?.setFieldValue('address.state_id', id)
    setCities([])
    formik?.current?.setFieldValue('address.city_id', '')
    const { data: response } = await api.get('/cities', { params: { paginate: false, ...formatLaravelFilters({ state_id: id }) } })
    setCities(response.data)
  }, [])

  // Quando o usuário troca para Consumidora, limpamos legal_name para não
  // deixar valor/erro residual que bloquearia o submit no novo perfil.
  const handleUserTypeChange = React.useCallback((value, setFieldValue) => {
    setFieldValue('user_type', value)
    if (value === PERFIL_CONSUMIDORA) {
      setFieldValue('legal_name', '')
    }
  }, [])

  const initialValues = React.useMemo(() => {
    return {
      user_type: '',
      name: '',
      legal_name: '',
      password: '',
      address:
        {
          zip_code: '',
          street: '',
          house_number: '',
          neighborhood: '',
          state_id: '',
          city_id: '',
          complement: '',
          observation: ''
        },
      document: '',
      email: '',
      cel_phone: '',
      instagram: ''
    }
  }, [])

  return (
        <>
          <Header
              showBackButton={true}
              title={'Cadastro'}
            style={{
              borderBottomLeftRadius: 200,
              borderTopRightRadius: 200,
              marginBotton: 30
            }}
          />
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            enabled
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={10}
          >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
              <Block style={{ alignItems: 'center' }}>
                <Formik
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  innerRef={formik}
                  onSubmit={onSubmit}
                >

                  {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => {
                    // Flag derivada do valor atual do formulário — sem estado extra
                    const isConsumidora = values.user_type === PERFIL_CONSUMIDORA

                    return (
                    <Block style={{ marginBotton: 10 }}>

                      {/* Seleção de tipo de perfil — deve vir primeiro para condicionar os campos abaixo */}
                      <Select
                        value={values.user_type}
                        label='Tipo de Perfil'
                        errors={errors.user_type}
                        touched={touched.user_type}
                        onValueChange={(item) => handleUserTypeChange(item, setFieldValue)}
                        items={USER_PROFILE_OPTIONS}
                        mapOptionLabel='name'
                        mapOptionValue='id'
                        itemKey={values.user_type}
                        placeholder={{ label: 'Selecione o perfil...', value: '' }}
                        mode='dropdown'
                      />

                      <Input
                        value={values.name}
                        onChangeText={handleChange('name')}
                        onBlur={handleBlur('name')}
                        label='Nome'
                        errors={errors.name}
                        touched={touched.name}
                      />

                      {/* Razão Social: visível e obrigatória apenas quando o perfil NÃO é Consumidora */}
                      {!isConsumidora && (
                        <Input
                          value={values.legal_name}
                          onChangeText={handleChange('legal_name')}
                          onBlur={handleBlur('legal_name')}
                          label='Razão Social'
                          errors={errors.legal_name}
                          touched={touched.legal_name}
                        />
                      )}

                      <Input
                        value={values.document}
                        onChangeText={handleChange('document')}
                        onBlur={handleBlur('document')}
                        label='CPF/CNPJ'
                        errors={errors.document}
                        touched={touched.document}
                      />

                      <Input
                        value={values.email}
                        onChangeText={handleChange('email')}
                        onBlur={handleBlur('email')}
                        label='Email'
                        errors={errors.email}
                        touched={touched.email}
                      />

                      <Input
                        value={values.cel_phone}
                        onChangeText={handleChange('cel_phone')}
                        onBlur={handleBlur('cel_phone')}
                        label='Telefone'
                        errors={errors.cel_phone}
                        touched={touched.cel_phone}
                      />

                      <Input
                        value={values.password}
                        onChangeText={handleChange('password')}
                        onBlur={handleBlur('password')}
                        label='Senha'
                        secureTextEntry={true}
                        errors={errors.password}
                        touched={touched.password}
                      />

                      <Select
                        value={values?.address?.state_id}
                        label='Estado'
                        errors={errors?.address?.state_id}
                        touched={touched.address?.state_id}
                        onValueChange={(item) => handleStateSelect(item)}
                        items={states}
                        mapOptionLabel='name'
                        mapOptionValue="id"
                        itemKey={values?.address?.state_id}
                        mode='dropdown'
                      />

                      <Select
                        value={values?.address?.city_id}
                        label='Cidade'
                        errors={errors.address?.city_id}
                        touched={touched.address?.city_id}
                        onValueChange={(item) => setFieldValue('address.city_id', item)}
                        items={cities}
                        mapOptionLabel='name'
                        mapOptionValue="id"
                        itemKey={values?.address?.city_id}
                      />

                      <Input
                        value={values.address?.zip_code}
                        onChangeText={handleChange('address.zip_code')}
                        onBlur={handleBlur('address.zip_code')}
                        label='CEP'
                        errors={errors.address?.zip_code}
                        touched={touched.address?.zip_code}
                      />

                      <Input
                        value={values.address?.street}
                        onChangeText={handleChange('address.street')}
                        onBlur={handleBlur('address.street')}
                        label='Logradouro'
                        placeholder='rua, avenida, travessa, etc.'
                        errors={errors.address?.street}
                        touched={touched.address?.street}
                      />

                      <Input
                        value={values.address?.house_number}
                        onChangeText={handleChange('address.house_number')}
                        onBlur={handleBlur('address.house_number')}
                        label='Número'
                        errors={errors.address?.house_number}
                        touched={touched.address?.house_number}
                      />

                      <Input
                        value={values.address?.neighborhood}
                        onChangeText={handleChange('address.neighborhood')}
                        onBlur={handleBlur('address.neighborhood')}
                        label='Bairro'
                        errors={errors.address?.neighborhood}
                        touched={touched.address?.neighborhood}
                      />

                      <Input
                        value={values.instagram}
                        onChangeText={handleChange('instagram')}
                        onBlur={handleBlur('instagram')}
                        label='Instagram'
                        errors={errors.instagram}
                        touched={touched.instagram}
                      />
                      {/* depois afastar esse botao do bottom */}
                      <NormalButton onPress={handleSubmit} loading={isLoading} title='Cadastrar' />

                      <NormalButton
                        onPress={navigation.goBack}
                        title="Voltar"
                        backgroundColor={Theme.COLORS.WHITE}
                        textColor={Theme.COLORS.AMARELO_PADRAO}
                        style={{
                          borderWidth: 2,
                          borderColor: Theme.COLORS.AMARELO_PADRAO
                        }}
                      />
                    </Block>
                    )
                  }}
                </Formik>
              </Block>
            </ScrollView>
          </KeyboardAvoidingView>
        </>

  )
}

export default CompanySignUp
