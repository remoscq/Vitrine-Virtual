import { Formik } from 'formik'
import * as Yup from 'yup'
import React, { useState } from 'react'
import { TextInput, Text, Image, ScrollView } from 'react-native'
import Styles from './styles'
import { api } from '../../../services/api'
import RNPickerSelect from 'react-native-picker-select'
import { TextInputMask } from 'react-native-masked-text'
import { openPicker } from 'react-native-image-crop-picker'
import { If } from '../../../components/Conditional'
import { Block } from 'galio-framework'
import NormalButton from '../../../components/NormalButton'
import Select from '../../../components/Form/Select'
import SearchableSelect from '../../../components/Form/SearchableSelect'
import { formatLaravelFilters } from '../../../utils/Laravel'
import Theme from '../../../constants/Themes'

const validationSchema = Yup.object().shape({
  quantity: Yup.number().required('A quantidade é obrigatória!'),
  category_id: Yup.string().required('A categoria é obrigatória.'),
  name: Yup.string().required('O nome é obrigatório.'),
  value: Yup.string().required('O valor é obrigatório.')

})

// eslint-disable-next-line react/prop-types
const ProductServiceForm = ({ navigation, route, onSave = () => {} }) => {
  const initialValues = {
    quantity: '',
    company_id: '',
    category_id: '',
    name: '',
    value: '',
    state_id: '',
    city_id: ''
  }

  const formRef = React.useRef()

  const [categories, setCategories] = useState([])
  const [selectCategoria, setSelectCategoria] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [isFocusQuantity, setIsFocusQuantity] = useState(false)
  const [isFocusValue, setIsFocusValue] = useState(false)
  const [isFocusName, setIsFocusname] = useState(false)
  const [states, setStates] = React.useState([])
  const [cities, setCities] = React.useState([])

  const [isTouchedEndQuantity, setIsTouchedEndQuantity] = useState(false)
  const [isTouchedEndNome, setIsTouchedEndNome] = useState(false)
  const [isTouchedEndValue, setIsTouchedEndValue] = useState(false)
  const handleBack = React.useCallback(() => {
    formRef?.current?.resetForm()
    navigation.goBack()
  }, [navigation])

  const onSubmit = React.useCallback(async (data, actions) => {
    try {
      setIsLoading(true)
      data.value = data.value * 100
      if (data.id) {
        await api.put(`/products-services/${data.id}`, data)
        await actions.resetForm()
        handleBack()
      } else {
        await api.post('/products-services', data)
        await actions.resetForm()
        onSave()
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [handleBack, onSave])

  React.useEffect(() => {
    if (route?.params?.product) {
      formRef?.current?.setValues(route?.params?.product)
      setSelectCategoria(route?.params?.product?.category_id)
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
    formRef?.current?.setFieldValue('state_id', id)
    setCities([])
    formRef?.current?.setFieldValue('city_id', '')
    const { data: response } = await api.get('/cities', { params: { paginate: false, ...formatLaravelFilters({ state_id: id }) } })
    setCities(response.data)
  }, [])

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <Block style={{ flex: 1, alignItems: 'center' }}>
        <Formik
          innerRef={formRef}
          style={Styles.container}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={onSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
            <>
              <NormalButton onPress={handleAddImage} title='Adicionar Imagem' width='85%' />

              <If condition={values?.image}>
                <Image style={{ width: 175, height: 300 }} source={{ uri: values?.image }} />
              </If>

              <TextInput
                style={[Styles.input, isFocusQuantity && Styles.inputFocus]}
                onChangeText={handleChange('quantity')}
                onBlur={() => {
                  handleBlur('quantity')
                  setIsFocusQuantity(false)
                }}
                value={values.quantity}
                placeholder="Quantidade"
                keyboardType="numeric"
                onFocus={() => { setIsFocusQuantity(true) }}
                onTouchEnd={() => { setIsTouchedEndQuantity(true) }}
              />

              <TextInput
                style={[Styles.input, isFocusName && Styles.inputFocus]}
                onChangeText={handleChange('name')}
                onBlur={() => {
                  handleBlur('name')
                  setIsFocusname(false)
                }}
                value={values.name}
                placeholder="Nome"
                onFocus={() => { setIsFocusname(true) }}
                onTouchEnd={() => { setIsTouchedEndNome(true) }}
              />

              <TextInput
                style={[Styles.input, isFocusName && Styles.inputFocus]}
                onChangeText={handleChange('description')}
                onBlur={() => {
                  handleBlur('description')
                  setIsFocusname(false)
                }}
                value={values.description}
                placeholder="Descrição"
                onFocus={() => { setIsFocusname(true) }}
              />

              <TextInputMask
                style={[Styles.input, isFocusValue && Styles.inputFocus]}
                onFocus={() => { setIsFocusValue(true) }}
                onTouchEnd={() => { setIsTouchedEndValue(true) }}
                onBlur= { () => {
                  handleBlur('value')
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

              {/*
                1- Fala estilizar o RNPickerSelect e o Button, ver com Micael o Button ja é
                um componente;
                */}
              <RNPickerSelect
                style={Styles.input}
                onValueChange={(value) => {
                  setSelectCategoria(value)
                  setFieldValue('category_id', value)
                }}

                placeholder={{ label: 'Selecione uma categoria', value: null }}
                items={categories.map(({ name, id }) => ({
                  label: name,
                  value: id
                }))}
                value={selectCategoria}
              />
              {/*
                ver como colocar estilo no Select
                */}

              <Select
                value={values?.state_id}
                label='Estado'
                errors={errors?.state_id}
                touched={touched?.state_id}
                onValueChange={(item) => handleStateSelect(item)}
                items={states}
                mapOptionLabel='name'
                mapOptionValue="id"
                itemKey={values?.state_id}
                mode='dropdown'
              />

              <SearchableSelect
                value={values?.city_id}
                label='Cidade'
                errors={errors?.city_id}
                touched={touched?.city_id}
                onValueChange={(item) => setFieldValue('city_id', item)}
                items={cities}
                mapOptionLabel='name'
                mapOptionValue='id'
                placeholder='Selecione a cidade'
              />

              <NormalButton onPress={handleSubmit} loading={isLoading} title='Salvar' width='85%'/>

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

              {
                errors.quantity && !isFocusQuantity && isTouchedEndQuantity &&
                <Text style={Styles.error}>{errors.quantity}</Text>
              }

              {
                errors.name && !isFocusName && isTouchedEndNome &&
                <Text style={Styles.error}>{errors.name}</Text>
              }

              {
                errors.value && !isFocusValue && isTouchedEndValue &&
                <Text style={Styles.error}>{errors.value}</Text>
              }

            </>
          )}
        </Formik>
      </Block>
    </ScrollView>
  )
}

export default ProductServiceForm
