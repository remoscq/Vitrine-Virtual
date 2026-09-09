import React from 'react'
import Header from '../../components/Header'
import Button from '../../components/Form/Button'
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'
import { Block } from '../../components/UI'
import prompt from 'react-native-prompt-android'
import LoadingOverlay from '../../components/LoadingOverlay'
import { api } from '../../services/api'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import ConfigModal from '../../components/ConfigModal'
import Theme from '../../constants/Themes'
import { margin, padding } from 'polished'

const Settings = ({ navigation }) => {
  const [loading, setLoading] = React.useState(false)
  const [settings, setSettings] = React.useState({})

  const [modalVisible, setModalVisible] = React.useState(false)
  const [screenName, setScreenName] = React.useState('')

  const handleModal = (screen) => {
    setScreenName(screen)
    setModalVisible(true)
  }

  const onClose = () => {
    setModalVisible(false)
  }

  const loadData = React.useCallback(() => {
    try {
      const requests = []
      setLoading(true)

      requests.push(api.get('/settings')
        .then(({ data: response }) => {
          setSettings(response)
        }))

      Promise.all(requests).finally(() => setLoading(false))
    } catch (error) {
      console.error(error)
    }
  }, [])

  React.useEffect(loadData, [loadData])

  const handleEditConfig = React.useCallback(({
    title,
    message,
    inputType = 'plain-text',
    defaultValue = '',
    keyboardType = 'default', // 'email-address', 'numeric', 'phone-pad', 'ascii-capable', 'numbers-and-punctuation', 'url', 'number-pad', 'name-phone-pad', 'decimal-pad', 'twitter' or 'web-search'
    placeholder = '',
    configValue
  }) => {
    prompt(
      title,
      message,
      [
        { text: 'Cancelar' },
        {
          text: 'Salvar',
          onPress: (inputValue) => {
            setLoading(true)
            api.put('/settings', {
              [configValue]: inputValue
            }).then(() => {
              Toast.show({
                type: 'success',
                text1: 'Sucesso!',
                text2: 'Dado atualizado!',
                position: 'bottom'
              })
              loadData()
            }).catch((error) => {
              Toast.show({
                type: 'error',
                text1: 'Algo deu errado!',
                text2: getResponseError(error),
                position: 'bottom'
              })
            }).finally(() => setLoading(false))
          }
        }
      ],
      {
        type: inputType,
        cancelable: false,
        defaultValue: defaultValue,
        placeholder: placeholder,
        keyboardType: keyboardType
      }
    )
  }, [loadData])

  const sendNotification = React.useCallback(() => {
    // abre uma modal com os dois campos: 'title' e 'message'
    // envia para a rota POST ==> /notifications
  }, [])

  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Header title={'Configurações'} />

        <LoadingOverlay visible={loading} />

        <Block style={{ flex: 1, marginTop: 10 }}>
          
          <TouchableOpacity onPress={() => handleEditConfig({
            title: 'Editar Número do WhatsApp de Suporte',
            message: 'Informe o novo número com DDD',
            defaultValue: settings?.SUPPORT_WHATSAPP || '',
            configValue: 'SUPPORT_WHATSAPP'
          })}
          style={Styles.btn}
          >
            <Text style={Styles.text}>Editar WhatsApp de Suporte</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleEditConfig({
            title: 'Editar Vídeo da Página Inicial',
            message: 'Informe o link do vídeo no Youtube.',
            defaultValue: settings?.HOMEPAGE_YOUTUBE_ID || '',
            configValue: 'HOMEPAGE_YOUTUBE_ID'
          })}
            style={Styles.btn}
          >
            <Text style={Styles.text}>Editar Vídeo da Página Inicial</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleModal('cadastros')}
            style={Styles.btn}
          >
            <Text style={Styles.text}>Gerenciar Cadastros</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleModal('alert')}
            style={Styles.btn}
          >
            <Text style={Styles.text}>Enviar Notificação</Text>
          </TouchableOpacity>

        </Block>

      </ScrollView>
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}

      >
        <ConfigModal
          onClose={onClose}
          screenName={screenName}
          navigation={navigation}
        />
      </Modal>
    </>

  )
}

const Styles  = StyleSheet.create({
  btn: {
    
  },
  text: {
    color: Theme.COLORS.AZUL_SECUNDARIO,
    padding: 10,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderColor: Theme.COLORS.AMARELO_SECUDARIO,
    marginHorizontal: 10
  }
})

export default Settings
