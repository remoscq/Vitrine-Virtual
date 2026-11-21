import { Block, Text } from 'galio-framework'

import React from 'react'
import { ScrollView, StyleSheet, Image, Linking, TouchableOpacity, Alert } from 'react-native'
import Header from '../../components/Header'
import { useAuth } from '../../hooks/auth'
import { api } from '../../services/api'
import { If } from '../../components/Conditional'
import YoutubePlayer from '../../components/YoutubePlayer'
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
        if (__DEV__) console.warn('[Home] Não foi possível abrir o link da publicidade.')
      })
    }
  }

  const handleButtonPress = () => {
    Alert.alert(
      'Confirmação',
      'Você tem certeza de que deseja realizar esta ação?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Sim',
          onPress: () => {
            const url = `https://api.whatsapp.com/send?phone=+55${settings?.SUPPORT_WHATSAPP}&text=Oi, tenho interesse em anunciar!`
            Linking.openURL(url).catch(() => {
              if (__DEV__) console.warn('[Home] Erro ao abrir o link do WhatsApp.')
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
        style={{ borderBottomLeftRadius: 200 }}
      />

      <ScrollView overScrollMode="never" style={styles.scroll}>
        <Block style={styles.container}>

          {/*
            YoutubePlayer recebe a URL/ID bruta de settings.
            Internamente valida, extrai o ID e gerencia os estados de:
              - carregamento (spinner)
              - erro do player (incluindo erro 153 / embed bloqueado)
              - fallback com botões "Abrir no YouTube" e "Tentar novamente"
          */}
          <YoutubePlayer
            url={settings?.HOMEPAGE_YOUTUBE_ID}
            height={220}
            style={styles.playerWrapper}
          />

          <Block style={styles.footer}>
            <Text style={styles.text}> Não perca as promoções abaixo!</Text>
          </Block>

          <If condition={publicities.length > 0}>
            <>
              {publicities?.map((item) => (
                <Image
                  key={item.id}
                  onPress={() => handlePressPub(item)}
                  style={styles.publishSpace[item?.type]}
                  source={{ uri: item?.img_url }}
                />
              ))}
            </>
          </If>

          <Block style={styles.publishSpace['2']} center card>
            <TouchableOpacity style={{ alignItems: 'center' }} onPress={handleButtonPress}>
              <Text>Anuncie aqui!</Text>
              <Text>Clique aqui e fale conosco</Text>
            </TouchableOpacity>
          </Block>

          <FooterText />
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
  // Wrapper que envolve o YoutubePlayer — controla o espaçamento externo.
  // Altura e estética internos são gerenciados pelo próprio componente.
  playerWrapper: {
    marginVertical: 2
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
