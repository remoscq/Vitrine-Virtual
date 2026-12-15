import { Formik } from 'formik'
import * as Yup from 'yup'
import React, { useState } from 'react'
import { Alert, TextInput, Text, Image, ScrollView } from 'react-native'
import Styles from './styles'
import { api } from '../../../services/api'
import RNPickerSelect from 'react-native-picker-select'
import { TextInputMask } from 'react-native-masked-text'
import { openPicker } from 'react-native-image-crop-picker'
import { If } from '../../../components/Conditional'
import { Block } from 'galio-framework'
import NormalButton from '../../../components/NormalButton'
import Select from '../../../components/Form/Select'
import LoadingOverlay from '../../../components/LoadingOverlay'
import { formatLaravelFilters, getResponseError } from '../../../utils/Laravel'
import Theme from '../../../constants/Themes'
import Toast from 'react-native-toast-message'

const INITIAL_VALUES = {
  quantity: '',
  company_id: '',
  category_id: '',
  name: '',
  description: '',
  value: '',
  state_id: '',
  city_id: '',
  image: ''
}

const validationSchema = Yup.object().shape({
  quantity: Yup.number()
    .transform((val, orig) => (orig === '' || orig === null || orig === undefined ? undefined : val))
    .typeError('Informe uma quantidade válida')
    .moreThan(0, 'Informe uma quantidade maior que zero')
    .required('A quantidade é obrigatória!'),
  category_id: Yup.string().nullable().required('A categoria é obrigatória.'),
  name: Yup.string().trim().required('O nome é obrigatório.'),
  description: Yup.string().trim().required('A descrição é obrigatória.'),
  value: Yup.mixed()
    .test('required-value', 'O valor é obrigatório.', (val) => {
      return val !== undefined && val !== null && String(val).trim() !== ''
    })
    .test('positive-value', 'Informe um valor maior que zero.', (val) => {
      if (val === undefined || val === null || String(val).trim() === '') {
        return true
      }
      const num = Number(val)
      return !Number.isNaN(num) && num > 0
    }),
  state_id: Yup.string().nullable().required('O estado é obrigatório.'),
  city_id: Yup.string().nullable().required('A cidade é obrigatória.')
})

// eslint-disable-next-line react/prop-types
const ProductServiceForm = ({ navigation, route, onSave = () => {} }) => {
  const formRef = React.useRef()
  const isSubmittingRef = React.useRef(false)

  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const [isFocusQuantity, setIsFocusQuantity] = useState(false)
  const [isFocusValue, setIsFocusValue] = useState(false)
  const [isFocusName, setIsFocusname] = useState(false)
  const [states, setStates] = React.useState([])
  const [cities, setCities] = React.useState([])

  const handleBack = React.useCallback(() => {
    formRef?.current?.resetForm({ values: INITIAL_VALUES })
    setCities([])
    navigation.goBack()
  }, [navigation])

  const onSubmit = React.useCallback(async (data, actions) => {
    if (isSubmittingRef.current) return

    try {
      isSubmittingRef.current = true
      setIsLoading(true)
      const payload = { ...data, value: data.value * 100 }
      if (data.id) {
        await api.put(`/products-services/${data.id}`, payload)
        await actions.resetForm({ values: INITIAL_VALUES })
        setCities([])
        handleBack()
        Alert.alert('Sucesso!', 'Produto atualizado com sucesso!', [{ text: 'OK' }])
      } else {
        await api.post('/products-services', payload)
        await actions.resetForm({ values: INITIAL_VALUES })
        setCities([])
        onSave()
        Alert.alert('Sucesso!', 'Produto cadastrado com sucesso!', [{ text: 'OK' }])
      }
    } catch (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: 'Erro ao salvar!',
        text2: getResponseError(error),
        position: 'bottom'
      })
    } finally {
      isSubmittingRef.current = false
      setIsLoading(false)
    }
  }, [handleBack, onSave])

  const handleSavePress = React.useCallback(async () => {
    if (isSubmittingRef.current) return
    const form = formRef.current
    if (!form) return

    const validationErrors = await form.validateForm()
    if (Object.keys(validationErrors).length > 0) {
      Toast.show({
        type: 'error',
        text1: 'Atenção!',
        text2: 'Preencha os campos obrigatórios',
        position: 'bottom'
      })
    }
    form.handleSubmit()
  }, [])

  React.useEffect(() => {
    if (route?.params?.product) {
      formRef?.current?.setValues({
        ...INITIAL_VALUES,
        ...route?.params?.product
      })
    }
  }, [route])

  React.useEffect(() => {
    const requests = []

    requests.push(api.get('/categories?order=name,asc', { params: { paginate: false } })
      .then((response) => {
        setCategories(response.data.data)
      }))

    requests.push(api.get('/states', { params: { paginate: false } })
      .then(({ data: response }) => {
        setStates(response.data)
      }))
    Promise.all(requests)
  }, [])

  const handleAddImage = React.useCallback(() => {
    openPicker({
      width: 350,
      height: 300,
      cropping: true,
      includeBase64: true,
      cropperToolbarTitle: 'Cortar foto'
    })
      .catch((err) => console.log('erro ao selecionar imagem', err))
      .then(image => {
        formRef?.current?.setFieldValue('image', `data:${image.mime};base64,${image.data}`)
      })
  }, [])

  const handleStateSelect = React.useCallback(async (id) => {
    formRef?.current?.setFieldValue('state_id', id || '')
    setCities([])
    formRef?.current?.setFieldValue('city_id', '')
    if (!id) return
    const { data: response } = await api.get('/cities', { params: { paginate: false, ...formatLaravelFilters({ state_id: id }) } })
    setCities(response.data)
  }, [])

  return (
    <>
      <LoadingOverlay visible={isLoading} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Block style={{ flex: 1, alignItems: 'center' }}>
          <Formik
            innerRef={formRef}
            style={Styles.container}
            initialValues={INITIAL_VALUES}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
          >
            {({ handleChange, values, errors, touched, submitCount, setFieldValue, setFieldTouched }) => (
              <>
                <NormalButton onPress={handleAddImage} title='Adicionar Imagem' width='85%' />

                <If condition={values?.image}>
                  <Image style={{ width: 175, height: 300 }} source={{ uri: values?.image }} />
                </If>

                <TextInput
                  style={[Styles.input, isFocusQuantity && Styles.inputFocus]}
                  onChangeText={handleChange('quantity')}
                  onBlur={() => {
                    setFieldTouched('quantity', true)
                    setIsFocusQuantity(false)
                  }}
                  value={values.quantity}
                  placeholder="Quantidade"
                  keyboardType="numeric"
                  onFocus={() => { setIsFocusQuantity(true) }}
                />
                {(touched.quantity || submitCount > 0) && errors.quantity && (
                  <Text style={Styles.error}>{errors.quantity}</Text>
                )}

                <TextInput
                  style={[Styles.input, isFocusName && Styles.inputFocus]}
                  onChangeText={handleChange('name')}
                  onBlur={() => {
                    setFieldTouched('name', true)
                    setIsFocusname(false)
                  }}
                  value={values.name}
                  placeholder="Nome"
                  onFocus={() => { setIsFocusname(true) }}
                />
                {(touched.name || submitCount > 0) && errors.name && (
                  <Text style={Styles.error}>{errors.name}</Text>
                )}

                <TextInput
                  style={[Styles.input, isFocusName && Styles.inputFocus]}
                  onChangeText={handleChange('description')}
                  onBlur={() => {
                    setFieldTouched('description', true)
                    setIsFocusname(false)
                  }}
                  value={values.description}
                  placeholder="Descrição"
                  onFocus={() => { setIsFocusname(true) }}
                />
                {(touched.description || submitCount > 0) && errors.description && (
                  <Text style={Styles.error}>{errors.description}</Text>
                )}

                <TextInputMask
                  style={[Styles.input, isFocusValue && Styles.inputFocus]}
                  onFocus={() => { setIsFocusValue(true) }}
                  onBlur={() => {
                    setFieldTouched('value', true)
                    setIsFocusValue(false)
                  }}
                  type={'money'}
                  options={{
                    precision: 2,
                    separator: ',',
                    delimiter: '.',
                    unit: 'R$',
                    suffixUnit: '',
                    maskType: 'BRL'
                  }}
                  value={values.value}
                  includeRawValueInChangeText
                  onChangeText={(text, rawText) => {
                    setFieldValue('value', rawText) // Atualiza o valor sem máscara
                  }}
                  placeholder="Digite o valor em reais"
                />
                {(touched.value || submitCount > 0) && errors.value && (
                  <Text style={Styles.error}>{errors.value}</Text>
                )}

                {/*
                  1- Fala estilizar o RNPickerSelect e o Button, ver com Micael o Button ja é
                  um componente;
                  */}
                <RNPickerSelect
                  style={Styles.input}
                  onValueChange={(value) => {
                    const nextValue = value || ''
                    if (nextValue === (values.category_id || '')) return
                    setFieldValue('category_id', nextValue)
                    setFieldTouched('category_id', true, false)
                  }}
                  placeholder={{ label: 'Selecione uma categoria', value: null }}
                  items={categories.map(({ name, id }) => ({
                    label: name,
                    value: id
                  }))}
                  value={values.category_id || null}
                />
                {(touched.category_id || submitCount > 0) && errors.category_id && (
                  <Text style={Styles.error}>{errors.category_id}</Text>
                )}
                {/*
                  ver como colocar estilo no Select
                  */}

                <Select
                  value={values?.state_id}
                  label='Estado'
                  errors={errors?.state_id}
                  touched={Boolean(touched?.state_id || submitCount > 0)}
                  onValueChange={(item) => {
                    const nextValue = item || ''
                    if (nextValue === (values?.state_id || '')) return
                    handleStateSelect(nextValue)
                    setFieldTouched('state_id', true, false)
                  }}
                  items={states}
                  mapOptionLabel='name'
                  mapOptionValue="id"
                  itemKey={values?.state_id}
                  mode='dropdown'
                />

                <Select
                  value={values?.city_id}
                  label='Cidade'
                  errors={errors?.city_id}
                  touched={Boolean(touched?.city_id || submitCount > 0)}
                  onValueChange={(item) => {
                    const nextValue = item || ''
                    if (nextValue === (values?.city_id || '')) return
                    setFieldValue('city_id', nextValue)
                    setFieldTouched('city_id', true, false)
                  }}
                  items={cities}
                  mapOptionLabel='name'
                  mapOptionValue="id"
                />

                <NormalButton
                  onPress={handleSavePress}
                  loading={isLoading}
                  title='Salvar'
                  width='85%'
                />

                <NormalButton
                  onPress={handleBack}
                  title="Voltar"
                  backgroundColor={Theme.COLORS.WHITE}
                  textColor={Theme.COLORS.AMARELO_PADRAO}
                  style={{
                    borderWidth: 2,
                    borderColor: Theme.COLORS.AMARELO_PADRAO
                  }}
                  width={'85%'}
                />

              </>
            )}
          </Formik>
        </Block>
      </ScrollView>
    </>
  )
}

export default ProductServiceForm
