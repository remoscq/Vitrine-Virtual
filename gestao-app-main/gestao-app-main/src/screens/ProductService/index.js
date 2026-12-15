import { Block } from 'galio-framework'
import React from 'react'
import { ScrollView, Modal, TouchableOpacity } from 'react-native'
import { Else, If } from '../../components/Conditional'
import ListItem from '../../components/ListItem'
import LoadingOverlay from '../../components/LoadingOverlay'
import Themes from '../../constants/Themes'
import { api } from '../../services/api'
import { nextPage, onEndReached } from '../../utils/Layout'
import { useFocusEffect } from '@react-navigation/native'
import Details from '../../components/Details'
import Header from '../../components/Header'
import { Funnel, MagnifyingGlass, X } from 'phosphor-react-native'
import Button from '../../components/Form/Button'
import Input from '../../components/Form/Input'
import { formatLaravelFilters } from '../../utils/Laravel'
import FilterModal from '../../components/FilterModal'

const ProductService = ({ navigation, route }) => {
  const [list, setList] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [pagination, setPagination] = React.useState({})
  const [modalVisible, setModalVisible] = React.useState(false)
  const [searchPressed, setSearchPressed] = React.useState(false)
  const [selectItem, setSelectItem] = React.useState({})
  const [search, setSearch] = React.useState('')
  const [filtros, setFiltros] = React.useState({})
  const requestIdRef = React.useRef(0)

  const getProducts = React.useCallback(async (params) => {
    const requestId = ++requestIdRef.current

    try {
      const { pagination, ...rest } = params
      const filters = { ...formatLaravelFilters(rest), ...pagination }

      setLoading(true)
      const url = route.params?.paramKey ? `/products-services?where[]=company_id,${route.params.paramKey}&order=id,desc` : '/products-services?order=id,desc'

      const { data: response } = await api.get(url, {
        params: filters,
        cache: false,
        threshold: -1
      })

      if (requestId !== requestIdRef.current) return

      setList((products) => pagination?.page === 1 ? [...response.data] : [...products, ...response.data])
      setPagination(
        {
          page: response.meta.current_page,
          last: response.meta.last_page
        })
    } catch (e) {
      console.error(e)
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [route])

  const loadingMore = React.useCallback(async () => {
    if (!loading) {
      if (searchPressed) {
        nextPage(pagination, getProducts, {
          ...filtros,
          ...(search ? { name: search } : {})
        })
      } else {
        nextPage(pagination, getProducts)
      }
    }
  }, [filtros, getProducts, loading, pagination, search, searchPressed])

  const loadData = React.useCallback(() => {
    setSearch('')
    setSearchPressed(false)
    setFiltros({})
    setList([])
    getProducts({ pagination: { page: 1 } })

    return () => {
      // Code to clean up when the screen loses focus (if necessary)
    }
  }, [getProducts])

  useFocusEffect(loadData)

  const onPressItem = async (item) => {
    const { data: product } = await api.get(`/products-services/${item.id}`, {
      cache: false,
      threshold: -1
    })
    setSelectItem(product)
    setModalVisible(true)
  }

  const onClose = (reload = false) => {
    if (reload) {
      loadData()
    }
    setSelectItem({})
    setModalVisible(false)
  }

  const handleSearch = React.useCallback(() => {
    setSearchPressed(true)
    getProducts({ pagination: { page: 1 }, name: search })
  }, [getProducts, search])

  const handleSearchChange = React.useCallback((value) => {
    setSearch(value)
    if (!value) setSearchPressed(false)
  }, [])

  const handleClearSearch = React.useCallback(() => {
    setFilterModalOpen(false)
    setSearchPressed(false)
    setSearch('')
    setFiltros({})
    getProducts({ pagination: { page: 1 } })
  }, [getProducts])

  const [filterModalOpen, setFilterModalOpen] = React.useState(false)

  const handleOpenFilterModal = () => {
    setFilterModalOpen(true)
  }

  const handleCloseFilterModal = () => {
    setFilterModalOpen(false)
  }

  const handleApplyFilter = (selectedOption) => {
    // Faça o processamento do filtro com a opção selecionada
    // Atualize a interface do usuário conforme necessário
    const filters = Object.fromEntries(Object.entries(selectedOption).filter(([_, v]) => v != null))

    setSearchPressed(Object.keys(filters).length > 0)

    setFiltros(filters)
    getProducts({ pagination: { page: 1 }, ...filters })
  }

  return (
    <>
      <LoadingOverlay visible={loading}/>

      <Header title={'Produtos/Serviços'}/>

      <Block
        style={{ marginHorizontal: Themes.CONTAINER.PADDING, marginBottom: 6 }}
        row
        center
      >
        <Input
          width={'80%'}
          showError={false}
          value={search}
          onChangeText={handleSearchChange}
          label={'Pesquisar'}
          placeholder={'Digite o nome de um produto...'}
        />

        <If condition={!searchPressed}>
          <Button
            width={'20%'}
            style={{ height: '100%' }}
            disabled={!search}
            onPress={handleSearch}
          >
            <MagnifyingGlass color={Themes.COLORS.WHITE}/>
          </Button>

          <Else>
            <Button
              width={'20%'}
              style={{ height: '100%', backgroundColor: Themes.COLORS.ERROR }}
              onPress={handleClearSearch}
            >
              <X color={Themes.COLORS.WHITE}/>
            </Button>
          </Else>

        </If>

        <TouchableOpacity onPress={handleOpenFilterModal}>
        <Funnel size={32} color={Themes.COLORS.AMARELO_PADRAO}/>
        </TouchableOpacity>

        <FilterModal
          visible={filterModalOpen}
          onClose={handleCloseFilterModal}
          onApplyFilter={handleApplyFilter}
          onClear={handleClearSearch}
          inicialValues={filtros}
        />
      </Block>

      <ScrollView onScroll={onEndReached(loadingMore)} contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: Themes.CONTAINER.PADDING,
          paddingTop: Themes.CONTAINER.PADDING / 2,
          paddingBottom: Themes.CONTAINER.PADDING,
          flexGrow: 1,
          flexDirection: 'row',
          flexWrap: 'wrap',
          backgroundColor: Themes.COLORS.WHITE
        }}>

        <Block flex fluid>
          <If condition={list?.length > 0}>
            <Block flex fluid row space='between' style={{ flexWrap: 'wrap', width: '100%' }}>
              {list.map((item) => (
                <ListItem
                  key={item?.id}
                  title={item?.name}
                  value={item?.value}
                  iconImage={item?.img_url}
                  onPress={() => onPressItem(item)}
              />
              ))}
            </Block>
          </If>
        </Block>
      </ScrollView>

      <Modal transparent={true} animationType='slide' visible={modalVisible} >
        <Details onClose={onClose} itemSelecionado={selectItem} navigation={navigation}/>
      </Modal>
    </>
  )
}

export default ProductService
