import { Block, Text } from '../../components/UI'

import React from 'react'
import { ScrollView, StyleSheet, Image, Linking, TouchableOpacity, Alert } from 'react-native'
import WebView from 'react-native-webview'
import Header from '../../components/Header'
import { useAuth } from '../../hooks/auth'
import { api } from '../../services/api'
import { If } from '../../components/Conditional'
import Themes from '../../constants/Themes'
import { getYouTubeID } from '../../utils/general'
import FooterText from '../../components/FooterText'

const Home = () => {
  const { user } = useAuth()

  const [settings, setSettings] = React.useState({})
  const [publicities, setPublicities] = React.useState([])

  React.useEffect(() => {
    try {
      const requests = []
      requests.push(api.get('/settings')
        .then(({ data: response }) => {
          setSettings(response)
        }))

      requests.push(api.get('publicities?order=type,asc')
        .then(({ data: response }) => {
          setPublicities(response.data)
        }))
      Promise.all(requests)
    } catch (error) {
      console.error(error)
    }
  }, [])

  const handlePressPub = (pub) => {
    if (pub?.link) {
      Linking.openURL(pub?.link).catch(() => {
        console.log('não foi possível abrir o link')
      })
    }
  }

  const handleButtonPress = () => {
    // Exibe um alerta de confirmação
    Alert.alert(
      'Confirmação',
      'Você tem certeza de que deseja realizar esta ação?',
      [
        {
          text: 'Cancelar',
          onPress: () => {
            // Ação cancelada
          },
          style: 'cancel'
        },
        {
          text: 'Sim',
          onPress: () => {
            const url = `https://api.whatsapp.com/send?phone=+55${settings?.SUPPORT_WHATSAPP}&text=Oi, tenho interesse em anunciar!`
            Linking.openURL(url).catch(() => {
              console.log('erro ao abrir o link')
            })
          }
        }
      ],
      { cancelable: false }
    )
  }

  return (
    <>
      <Header
          showBackButton={false}
          title={`Olá, ${user?.name}`}
          showLogout
          style={{
            borderBottomLeftRadius: 200,
            
          }}
        />

      <ScrollView overScrollMode="never" style={styles.scroll}>

        <Block style={styles.container} >

          <Block style={styles.webview}>
            {
              settings?.HOMEPAGE_YOUTUBE_ID &&
              <WebView
                source={{
                  uri: `https://www.youtube.com/embed/${getYouTubeID(settings?.HOMEPAGE_YOUTUBE_ID)}`
                }}
              />
            }
          </Block>
          <Block style={styles.footer} >
           
              <Text style={styles.text}> Não perca as promoções abaixo!</Text>
           
          </Block>

          <If condition={publicities.length > 0}>
            <>
              { publicities?.map((item) => (<Image onPress={() => handlePressPub(item)} key={item.id} style={styles.publishSpace[item?.type]} source={{ uri: item?.img_url }} />)) }
            </>
          </If>

          <Block style={styles.publishSpace['2']} center card>
            <TouchableOpacity style={{ alignItems: 'center' }} onPress={handleButtonPress}>
              <Text>Anuncie aqui!</Text>
              <Text>Clique aqui e fale conosco</Text>
            </TouchableOpacity>

          </Block>

          <FooterText/>
        </Block>
      </ScrollView>
    </>

  )
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: '#dcdcdc'
  },
  container: {
    marginTop: 10,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
    borderRadius: 5,
    backgroundColor: '#dcdcdc',
    display: 'flex'
  },
  webview: {
    width: '100%',
    height: 250,
    borderRadius: 10,
    margin: 2

  },
  linha1: {
    flex: 1,
    fontSize: 50,
    color: 'white',
    backgroundColor: 'red',
    alignItems: 'center',
    textAlign: 'center',
    borderRadius: 5,
    borderBottomWidth: 10,
    borderColor: 'yellow'
  },
  linha2: {
    display: 'flex',
    flex: 3,
    fontSize: 20,
    backgroundColor: 'white',
    flexDirection: 'row'
  },
  nameFoto: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    color: 'white',
    padding: 2

  },
  publishSpace: {
    1: {
      width: '100%',
      height: 200,
      margin: 2,
      marginBottom: 4,
      justifyContent: 'center',
      alignItems: 'center',
      display: 'flex'
    },
    2: {
      width: '100%',
      height: 150,
      margin: 2,
      marginBottom: 4,
      justifyContent: 'center',
      alignItems: 'center'
    },
    0: {
      width: '100%',
      height: 300,
      margin: 2,
      marginBottom: 4,
      display: 'flex'
    }
  },
  footer: {
    width: '100%',
    backgroundColor: 'white', 
    padding: 10
  },
  text: {
    
    color: 'black', 
    fontWeight: 'bold', 
    
    borderRadius: 5,
    display: 'flex',
    alignSelf: 'center'
    
  }
})

export default Home
