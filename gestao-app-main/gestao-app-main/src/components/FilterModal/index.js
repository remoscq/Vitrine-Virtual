import { Formik } from 'formik'
import React, { useState } from 'react'
import { Modal, TouchableOpacity, Text, TextInput } from 'react-native'
import { api } from '../../services/api'
import { Block } from 'galio-framework'
import { formatLaravelFilters } from '../../utils/Laravel'
import StylesModal from './styles'
import { MagnifyingGlass, XCircle } from 'phosphor-react-native'
import Theme from '../../constants/Themes'
import SearchableSelect from '../Form/SearchableSelect'

const FilterModal = ({ visible, onClose, onApplyFilter, onClear, inicialValues = {} }) => {
  const [selectCategoria, setSelectCategoria] = useState('')

  const [selectState, setSelectState] = useState('')
  const [selectCity, setSelectCity] = useState('')

  const [categories, setCategories] = useState([])
  const [states, setStates] = React.useState([])
  const [cities, setCities] = React.useState([])

  const placeholder = {
    label: 'Selecione uma opção',
    value: null,
    color: 'gray'
  }

  const formiRef = React.useRef()

  const handleApplyFilter = (data) => {
    console.log(formiRef.current.values)
    // Chame a função de callback para aplicar o filtro com a opção selecionada

    onApplyFilter(data)
    onClose() // Feche o modal
  }

  const limpar = React.useCallback(async () => {
    delete formiRef?.current.values.category_id
    await formiRef.current.setFieldValue('category_id', null)
    await formiRef.current.setFieldValue('state_id', null)
    await formiRef.current.setFieldValue('city_id', null)
    setSelectCategoria('')
    setSelectState('')
    setSelectCity('')
  }, [])

  const filterForPicker = (data) => {
    return data.map(({ name, id }) => ({
      label: name,
      value: id
    }))
  }

  React.useEffect(() => {
    if (visible) {
      const requests = []
      requests.push(api.get('/categories?order=name,asc', { params: { paginate: false } })
        .then((response) => {
          setCategories(filterForPicker(response.data.data))
        }))
      requests.push(api.get('/states', { params: { paginate: false } })
        .then(({ data: response }) => {
          setStates(filterForPicker(response.data))
        }))
      Promise.all(requests)
    }
  }, [visible])

  const handleStateSelect = React.useCallback(async (id) => {
    formiRef?.current?.setFieldValue('state_id', id)
    setCities([])
    setSelectCity('')
    formiRef?.current?.setFieldValue('city_id', '')
    const { data: response } = await api.get('/cities', { params: { paginate: false, ...formatLaravelFilters({ state_id: id }) } })
    setCities(filterForPicker(response.data))
  }, [])

  return (
    <Modal visible={visible} animationType="slide">
      <Block style={{
        flexGrow: 1,
        marginBottom: 50,
        marginLeft: 10,
        marginRight: 10,
        padding: 5,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowOffset: 5
      }}>

        <Formik
          innerRef={formiRef}
          initialValues={inicialValues}
          onSubmit={handleApplyFilter}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
            <>
              <Block style={StylesModal.container} flex>

                {/*
                1- Fala estilizar o RNPickerSelect e o Button, ver com Micael o Button ja é
                um componente;
                */}
                <Block row>
                  <Text style={StylesModal.textName}>
                    Selecione o(s) filtro(s) abaixo!
                  </Text>
                  {/* <Text style={{ margin: 10 }}>
                    filtros selecionados: {appliedFilters}
                  </Text> */}
                </Block>
                <Block >
                  <Block card width={320} style={{ marginBottom: 10 }} >
                    <Block row>
                      <MagnifyingGlass size={32} />
                      <TextInput
                        placeholder={'Filtre por Categoria...'}
                        editable={false}
                        selectTextOnFocus={false}
                      />
                    </Block>

                    <SearchableSelect
                      label='Categoria'
                      placeholder={placeholder}
                      items={categories}
                      onValueChange={(value) => {
                        setSelectCategoria(value)
                        setFieldValue('category_id', value)
                        handleChange('category_id', value)
                      }}
                      value={selectCategoria}
                      width='100%'
                      searchable={false}
                    />
                  </Block>

                  <Block card width={320} style={{ marginBottom: 10 }}>
                    <Block row>
                      <MagnifyingGlass size={32} />
                      <TextInput
                        placeholder={'Filtre por Estado'}
                        editable={false}
                        selectTextOnFocus={false}
                      />
                    </Block>

                    <SearchableSelect
                      label='Estado'
                      placeholder={placeholder}
                      items={states}
                      onValueChange={(value) => {
                        setSelectState(value)
                        setFieldValue('state_id', value)
                        handleStateSelect(value)
                      }}
                      value={selectState}
                      width='100%'
                      searchable={false}
                    />
                  </Block>

                  <Block card width={320} style={{ marginBottom: 10 }}>
                    <Block row>
                      <MagnifyingGlass size={32} />
                      <TextInput
                        placeholder={'Filtre cidade Cidade'}
                        editable={false}
                        selectTextOnFocus={false}
                      />
                    </Block>

                    <SearchableSelect
                      label='Cidade'
                      placeholder='Selecione a cidade'
                      items={cities}
                      onValueChange={(value) => {
                        setSelectCity(value)
                        setFieldValue('city_id', value)
                      }}
                      value={selectCity}
                      width='100%'
                    />
                  </Block>

                  <Block row>
                    <TouchableOpacity
                      style={StylesModal.buttonEdit}
                      onPress={handleSubmit}
                    >
                      <Text style={{ color: 'white', fontWeight: '500' }}>Aplicar Filtros</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={StylesModal.buttonEdit}
                      onPress={limpar}
                    >
                      <Text style={{ color: 'white', fontWeight: '500' }}>Limpar</Text>
                    </TouchableOpacity>
                  </Block>

                </Block>

              </Block>
              <Block >
                <TouchableOpacity
                  style={StylesModal.buttonClose}
                  onPress={onClose}
                >
                  <XCircle size={32} weight="fill" color={Theme.COLORS.AZUL_PRINCIPAL} />

                </TouchableOpacity>
              </Block>
            </>

          )}
        </Formik>

      </Block>
    </Modal>
  )
}

export default FilterModal
