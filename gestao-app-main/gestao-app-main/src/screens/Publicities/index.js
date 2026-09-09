import React from 'react'
import { api } from '../../services/api'
import { nextPage, onEndReached } from '../../utils/Layout'
import { useFocusEffect } from '@react-navigation/native'
import Themes from '../../constants/Themes'
import { Alert, Modal, ScrollView, TouchableOpacity } from 'react-native'
import { Block } from '../../components/UI'
import { If } from '../../components/Conditional'
import ListItem from '../../components/ListItem'
import Button from '../../components/Form/Button'
import { TYPES } from './types'
import { Trash } from 'phosphor-react-native'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import LoadingOverlay from '../../components/LoadingOverlay'
import Header from '../../components/Header'
import PublicitiesForm from './PublicitiesForm'

const Publicities = () => {
  const [loading, setLoading] = React.useState(false)
  const [formModalOpen, setFormModalOpen] = React.useState(false)
  const [pagination, setPagination] = React.useState({})
  // const [selectedPublicity, setSelectedPublicity] = React.useState({})
  const [list, setList] = React.useState([])

  const getPublicities = React.useCallback(async ({ pagination }) => {
    try {
      setLoading(true)
      const { data: response } = await api.get('/publicities?order=id,desc', { params: pagination })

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
      nextPage(pagination, getPublicities)
    }
  }, [getPublicities, loading, pagination])

  const loadData = React.useCallback(() => {
    setList([])
    getPublicities({ pagination: { page: 1 } })
  }, [getPublicities])

  useFocusEffect(
    React.useCallback(() => {
      setList([])
      getPublicities({ pagination: { page: 1 } })
    }, [getPublicities])
  )
  React.useEffect(() => {
    setList([])
    getPublicities({ pagination: { page: 1 } })
  }, [getPublicities])

  const handleDelete = React.useCallback((item) => {
    Alert.alert('Excluir Propaganda', 'Deseja realmente excluir a propaganda?', [
      { text: 'Voltar', onPress: () => {} },
      {
        text: 'Sim, excluir',
        onPress: () => {
          setLoading(true)

          api
            .delete(`/publicities/${item?.id}`)
            .then(() => {
              Toast.show({
                type: 'success',
                text1: 'Propaganda Excluída!',
                position: 'bottom'
              })
              loadData()
            })
            .catch((error) => {
              Toast.show({
                type: 'error',
                text1: 'Algo deu errado!',
                text2: getResponseError(error),
                position: 'bottom'
              })
            })
            .finally(() => {
              setLoading(false)
            })
        }
      }
    ])
  }, [loadData])

  return (
    <>
      <Header title={'Propagandas'}/>

      <LoadingOverlay visible={loading}/>

      <Block
        style={{ marginHorizontal: Themes.CONTAINER.PADDING, marginBottom: 6 }}
        row
        center
      >
        <Button onPress={() => setFormModalOpen(true)}>
          Nova Propaganda
        </Button>
      </Block>

      <Modal transparent={false} animationType='slide' visible={formModalOpen} >
        <PublicitiesForm
          onCancel={() => setFormModalOpen(false)}
          onSave={() => {
            setFormModalOpen(false)
            loadData()
          }}
        />
      </Modal>

      <ScrollView
        onScroll={onEndReached(loadingMore)}
        contentInsetAdjustmentBehavior="automatic"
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
                  title={`Tipo: ${TYPES[item?.type]}`}
                  iconImage={item?.img_url}
                  actions={<Block row flex center style={{ marginTop: 8, justifyContent: 'center' }}>
                    <TouchableOpacity
                      onPress={() => handleDelete(item)}
                    >
                      <Trash
                        size={28}
                        color={Themes.COLORS.VERMELHO}
                      />
                    </TouchableOpacity>
                  </Block>}
                />
              ))}
            </Block>
          </If>
        </Block>
      </ScrollView>
    </>
  )
}

export default Publicities
