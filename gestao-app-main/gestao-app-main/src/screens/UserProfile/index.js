import React from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, Platform } from 'react-native'
import { Avatar } from 'react-native-elements'
import { useAuth } from '../../hooks/auth'
import Theme from '../../constants/Themes'
import FooterText from '../../components/FooterText'
import Header from '../../components/Header'

const UserProfileScreen = ({ navigation }) => {
  const { user } = useAuth()

  const windowHeight = Dimensions.get('window').height

  const smallRetangleHeight = Platform.OS === 'ios' ? windowHeight * 0.16 : windowHeight * 0.1
  const largeRetangleHeight = windowHeight * 0.80

  return (
    <View style={styles.container}>
      <View style={[styles.smallRetangle, { height: smallRetangleHeight }]}>
        <Header
        showBackButton={false}
        showLogout
        title={'PERFIL'}/>
      </View>

      <View style={[styles.largerRetangleContainer, { height: largeRetangleHeight }]}>

        <View style={styles.username}>
          <Text style={{ fontWeight: '600', color: Theme.COLORS.AZUL_SECUNDARIO }}>{user?.name}</Text>
          <Text style={{ fontWeight: '600', color: Theme.COLORS.AZUL_SECUNDARIO }}>{user?.email}</Text>
        </View>

        <View style={styles.btnContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate('RESET-PASSWORD')}
          >
            <Text style={styles.textBtn}>Alterar Senha</Text>
          </TouchableOpacity>

           <TouchableOpacity
            onPress={() => navigation.navigate('EDIT-ADDRESS')}
           >
            <Text style={styles.textBtn}>Alterar Endereço</Text>
           </TouchableOpacity>

          {/* <TouchableOpacity */}
          {/*  onPress={() => navigation.navigate('MINHA-LISTA')} */}
          {/* > */}
          {/*  <Text style={styles.textBtn}>Editar Whatsapp</Text> */}
          {/* </TouchableOpacity> */}

          {/* <TouchableOpacity */}
          {/*  onPress={() => navigation.navigate('MINHA-LISTA')} */}
          {/* > */}
          {/*  <Text style={styles.textBtn}>Editar Instagram</Text> */}
          {/* </TouchableOpacity> */}

          {/* <TouchableOpacity */}
          {/*  onPress={() => navigation.navigate('MINHA-LISTA')} */}
          {/* > */}
          {/*  <Text style={styles.textBtn}>Ultimos vistos</Text> */}
          {/* </TouchableOpacity> */}

          {/* Adicione mais opções conforme necessário */}
        </View>
        <Image
          style={{ width: 100, height: 100, alignSelf: 'center', opacity: 0.1, alignContent: 'center', alignItems: 'center' }}
          source={require('../../../assets/logo.png')}

        />
        <View>
          <FooterText/>
        </View>

      </View>
      <View style={[styles.headerContainer, { marginTop: smallRetangleHeight / 2 }]}>
        <View style={[styles.header, { marginTop: smallRetangleHeight / 2 }]}>
          <Avatar
            rounded
            size="large"
            source={require('../../../assets/users/profilePerfil.png')}
          />

        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flex: 1,
    backgroundColor: Theme.COLORS.AZUL_PRINCIPAL,
    alignItems: 'center'
  },
  smallRetangle: {
    flex: 2,
    width: '95%',
    backgroundColor: Theme.COLORS.AZUL_PRINCIPAL,
    marginBottom: '2.5%',
    borderRadius: 5

  },
  largerRetangleContainer: {
    flex: 8,
    display: 'flex',
    width: '95%',
    backgroundColor: 'white',
    borderRadius: 5,
    marginBottom: 10
  },
  headerContainer: {
    position: 'absolute',
    width: 125,
    height: 125,
    display: 'flex',
    borderRadius: 9999,
    top: -10,
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: Theme.COLORS.BLOCK
  },
  header: {
    position: 'absolute'

  },
  username: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    display: 'flex',
    color: Theme.COLORS.BLOCK
  },
  btnContainer: {
    display: 'flex',
    marginLeft: 10,
    marginTop: 20,
    flex: 1
  },
  btn: {
    margin: 5,
    width: '75%',
    borderTopEndRadius: 10,
    borderBottomEndRadius: 10,
    borderTopLeftRadius: 0,
    padding: 5,

    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: Theme.COLORS.AZUL_SECUNDARIO,
    backgroundColor: Theme.COLORS.AMARELO_IMPORTANTE
  },
  textBtn: {

    color: Theme.COLORS.AZUL_SECUNDARIO,
    padding: 10,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderColor: Theme.COLORS.AMARELO_SECUDARIO,
    marginHorizontal: 10

  }

})

export default UserProfileScreen
