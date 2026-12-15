import Styles from '../ProductService/ProductServiceForm/styles'
import { Formik } from 'formik'
import { ScrollView } from 'react-native'
import { Block } from 'galio-framework'
import React, { useState } from 'react'
import * as Yup from 'yup'
import { api } from '../../services/api'
import Toast from 'react-native-toast-message'
import { formatLaravelFilters, getResponseError } from '../../utils/Laravel'
import NormalButton from '../../components/NormalButton'
import Input from '../../components/Form/Input'
import Header from '../../components/Header'
import SearchableSelect from '../../components/Form/SearchableSelect'
import LoadingOverlay from '../../components/LoadingOverlay'

const EditAddress = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [states, setStates] = React.useState([])
  const [addressID, setAddressID] = React.useState([])
  const formik = React.useRef()
  const [cities, setCities] = React.useState([])

  const ValidationSchema = Yup.object().shape({
    zip_code: Yup.string().required('Informe o CEP'),
    street: Yup.string().required('Informe o logradouro'),
    house_number: Yup.string().required('Informe o número'),
    neighborhood: Yup.string().required('Informe o bairro'),
    state_id: Yup.string().required('Selecione o estado'),
    city_id: Yup.string().required('Selecione a cidade')
  })

  const handleStateSelect = React.useCallback(async (id) => {
    formik?.current?.setFieldValue('state_id', id)
    setCities([])
    formik?.current?.setFieldValue('city_id', '')
    const { data: response } = await api.get('/cities', { params: { paginate: false, ...formatLaravelFilters({ state_id: id }) } })
    setCities(response.data)
  }, [])

  const handleSubmit = React.useCallback(
    async (data) => {
      try {
        setIsLoading(true)

        await api.put(`/addresses/${addressID}`, data)

        Toast.show({
          type: 'success',
          text1: 'Endereço Editado!',
          position: 'bottom'
        })
      } catch (error) {
        console.log(error)

        Toast.show({
          type: 'error',
          text1: 'Algo deu errado!',
          text2: getResponseError(error),
          position: 'bottom'
        })
      } finally {
        setIsLoading(false)
      }
    }, [addressID])

  React.useEffect(() => {
    try {
      setIsLoading(true)
      const requests = []
      requests.push(api.get('/states', { params: { paginate: false } })
        .then(({ data: response }) => {
          setStates(response.data)
        }).catch(error => {
          console.log('Erro ao buscar STATES', error)
        }))

      requests.push(
        api.get('/addresses')
          .then(({ data: response }) => {
            const { data: responseData } = response
            if (responseData?.length > 0) {
              const {
                id,
                state_id,
                city_id,
                zip_code,
                street,
                house_number,
                neighborhood
              } = responseData?.find(Boolean)

              setAddressID(id)

              formik?.current?.setValues({
                state_id,
                city_id,
                zip_code,
                street,
                house_number,
                neighborhood
              })
            }
          })
      )

      Promise.all(requests).finally(() => setIsLoading(false))
    } catch (e) {
      console.error(e)
    }
  }, [])

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <Header
        showBackButton={false}
        title={'Editar Endereço'}
      />

      <LoadingOverlay visible={isLoading} />

      <Block style={{ flex: 1, alignItems: 'center', marginVertical: 24 }}>
        <Formik
          innerRef={formik}
          style={Styles.container}
          initialValues={{
            city_id: '',
            house_number: '',
            neighborhood: '',
            state_id: '',
            zip_code: '',
            street: ''
          }}
          validationSchema={ValidationSchema}
          onSubmit={handleSubmit}
        >
          {(form) => (
            <>
              <SearchableSelect
                value={form.values?.state_id}
                label='Estado'
                errors={form.errors?.state_id}
                touched={form.touched.state_id}
                onValueChange={(item) => handleStateSelect(item)}
                items={states}
                mapOptionLabel='name'
                mapOptionValue='id'
                placeholder='Selecione o estado'
                searchable={false}
              />

              <SearchableSelect
                value={form.values?.city_id}
                label='Cidade'
                errors={form.errors.city_id}
                touched={form.touched.city_id}
                onValueChange={(item) => form.setFieldValue('city_id', item)}
                items={cities}
                mapOptionLabel='name'
                mapOptionValue='id'
                placeholder='Selecione a cidade'
              />

              <Input
                value={form.values.zip_code}
                onChangeText={form.handleChange('zip_code')}
                onBlur={form.handleBlur('zip_code')}
                label='CEP'
                errors={form.errors.zip_code}
                touched={form.touched.zip_code}
              />

              <Input
                value={form.values.street}
                onChangeText={form.handleChange('street')}
                onBlur={form.handleBlur('street')}
                label='Logradouro'
                placeholder='rua, avenida, travessa, etc.'
                errors={form.errors.street}
                touched={form.touched.street}
              />

              <Input
                value={form.values.house_number}
                onChangeText={form.handleChange('house_number')}
                onBlur={form.handleBlur('house_number')}
                label='Número'
                errors={form.errors.house_number}
                touched={form.touched.house_number}
              />

              <Input
                value={form.values.neighborhood}
                onChangeText={form.handleChange('neighborhood')}
                onBlur={form.handleBlur('neighborhood')}
                label='Bairro'
                errors={form.errors.neighborhood}
                touched={form.touched.neighborhood}
              />

              <NormalButton
                onPress={() => form.handleSubmit()}
                loading={isLoading}
                title='Alterar'
                width='85%'
              />
            </>
          )}
        </Formik>
      </Block>
    </ScrollView>
  )
}

export default EditAddress
