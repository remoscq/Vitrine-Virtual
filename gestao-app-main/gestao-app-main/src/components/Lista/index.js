import { Block } from 'galio-framework'
import React from 'react'
import { ScrollView, Modal } from 'react-native'
import { If } from '../../components/Conditional'
import ListItem from '../../components/ListItem'
import LoadingOverlay from '../../components/LoadingOverlay'
import Themes from '../../constants/Themes'
import { api } from '../../services/api'
import { nextPage, onEndReached } from '../../utils/Layout'
import Search from '../../components/Search'
import { useFocusEffect } from '@react-navigation/native'
import Details from '../../components/Details'

const ProductService = ({ navigation }) => {
  const [list, setList] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [pagination, setPagination] = React.useState({})
  const [modalVisible, setModalVisible] = React.useState(false)
  const [selectItem, setSelectItem] = React.useState({})

  const getProducts = React.useCallback(async ({ pagination }) => {
    try {
      setLoading(true)
      const { data: response } = await api.get('/products-services?order=id,desc', { params: pagination })

      setList((products) => pagination?.page == 1 ? [...response.data] : [...products, ...response.data])
      setPagination(
        {
          page: response.meta.current_page,
          last: response.meta.last_page
        })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadingMore = React.useCallback(async () => {
    if (!loading) {
      nextPage(pagination, getProducts)
    }
  }, [getProducts, loading, pagination])

  useFocusEffect(
    React.useCallback(() => {
      setList([])
      getProducts({ pagination: { page: 1 } })

      return () => {
        // Code to clean up when the screen loses focus (if necessary)
      }
    }, [getProducts])
  )
  React.useEffect(() => {
    setList([])
    getProducts({ pagination: { page: 1 } })
  }, [getProducts])

  const onPress = async (item) => {
    const { data: response } = await api.get(`/products-services/${item.id}`)
    setSelectItem(response)
    setModalVisible(true)
    console.log('ITEM SELECIONADO', response)
  }

  const onClose = () => {
    setSelectItem({})
    setModalVisible(false)
  }

  return (
    <>
      <LoadingOverlay visible={loading} />
      <Search />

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
              {list.map((item, index) => (

                <ListItem
                  key={item?.id}
                  title={item?.name}
                  value={item?.value}
                  iconImage={require('../../../assets/product-service/tomato.jpeg')}
                  onPress={() => onPress(item)}

                />
              ))}
            </Block>

          </If>
        </Block>

      </ScrollView>
      <Modal transparent={false} animationType='slide' visible={modalVisible} >
        <Details onClose={onClose} itemSelecionado={selectItem} />
      </Modal>

    </>
  )
}

export default ProductService
