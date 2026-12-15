import React, { useState } from 'react'
import { ScrollView, TextInput } from 'react-native'
import { Block, Text } from 'galio-framework'
import Styles from '../ProductService/ProductServiceForm/styles'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { api } from '../../services/api'
import Button from '../../components/Form/Button'
import SearchableSelect from '../../components/Form/SearchableSelect'
import { TYPES_OPTIONS } from './types'
import { openPicker } from 'react-native-image-crop-picker'
import Themes from '../../constants/Themes'
import { If } from '../../components/Conditional'
import Toast from 'react-native-toast-message'

const PublicitiesForm = ({ onSave = () => {}, onCancel = () => {} }) => {
  const formRef = React.useRef()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedType, setSelectedType] = useState('')

  const initialValues = {
    image: '',
    type: ''
  }

  const schema = Yup.object().shape({
    image: Yup.string().required('Selecione uma imagem'),
    type: Yup.string().required('Informe o tipo'),
    url: Yup.string()
      .matches(
        /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
        'Informe um link válido'
      )
  })

  const onSubmit = React.useCallback(async (data, actions) => {
    try {
      setIsLoading(true)
      if (data.id) {
        await api.put(`/publicities/${data.id}`, data)
        await actions.resetForm()
        onSave()
      } else {
        await api.post('/publicities', data)
        await actions.resetForm()
        onSave()
      }

      Toast.show({
        type: 'success',
        text1: 'Propaganda Salva!',
        position: 'bottom'
      })
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [onSave])

  const handleAddImage = React.useCallback(() => {
    const heights = {
      0: 300,
      1: 200,
      2: 150
    }

    openPicker({
      width: 380,
      height: heights[formRef?.current?.values.type],
      cropping: true,
      includeBase64: true,
      cropperToolbarTitle: 'Cortar foto'
    })
      .catch((err) => console.log('erro ao selecionar imagem', err))
      .then(image => {
        formRef?.current?.setFieldValue('image', `data:${image.mime};base64,${image.data}`)
      })
  }, [])

  const handleCancel = React.useCallback(() => {
    formRef?.current?.resetForm()
    onCancel()
  }, [onCancel])

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <Block style={{ alignItems: 'center', marginTop: 100, paddingHorizontal: Themes.CONTAINER.PADDING }}>
        <Formik
          innerRef={formRef}
          initialValues={initialValues}
          validationSchema={schema}
          onSubmit={onSubmit}
        >
          {(form) =>
            <>
              <Text
                bold
                size={24}
                color={Themes.COLORS.BLACK}
                style={{ marginBottom: 36 }}
              >
                Nova Propaganda
              </Text>

              <SearchableSelect
                label='Tipo'
                placeholder='Selecione um tipo'
                onValueChange={(value) => {
                  setSelectedType(value)
                  form.setFieldValue('type', value)
                }}
                items={TYPES_OPTIONS}
                value={selectedType}
                searchable={false}
              />

              {
                form.errors?.type && form.touched.type &&
                <Text bold color={Themes.COLORS.VERMELHO}>{form.errors?.type}</Text>
              }

              <If condition={!['', null].includes(form?.values?.type)}>
                <>
                  <TextInput
                    style={{ ...Styles.input, width: '100%' }}
                    onChangeText={form.handleChange('url')}
                    onBlur={() => {
                      form.handleBlur('url')
                    }}
                    value={form.values.url}
                    placeholder="Link (para abrir ao clicar, opcional)"
                  />

                  <Button
                    style={{ marginBottom: 24 }}
                    color={Themes.COLORS.AMARELO_SECUDARIO}
                    onPress={handleAddImage}
                  >
                    Adicionar Imagem
                  </Button>

                  {
                    form.errors?.image && form.touched.image &&
                    <Text bold color={Themes.COLORS.VERMELHO}>{form.errors?.image}</Text>
                  }

                  <If condition={form.values?.image}>
                    <Text>Imagem selecionada.</Text>
                  </If>

                  <Button
                    loading={isLoading}
                    onPress={() => form.handleSubmit()}
                  >
                    SALVAR
                  </Button>
                </>
              </If>

              <Button color={Themes.COLORS.AZUL_SECUNDARIO} onPress={handleCancel}>Cancelar</Button>
            </>
          }
        </Formik>
      </Block>
    </ScrollView>
  )
}

export default PublicitiesForm
