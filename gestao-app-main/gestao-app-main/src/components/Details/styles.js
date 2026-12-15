import { StyleSheet } from 'react-native'
import Theme from '../../constants/Themes'

const Style = StyleSheet.create({
  container: {
    flexGrow: 1,
    marginBottom: 20,
    marginLeft: 10,
    marginRight: 10,
    backgroundColor: Theme.COLORS.WHITE,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: 5

  },
  image: {
    width: 350,
    height: 300,
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,
    marginTop: 10,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: Theme.COLORS.AMARELO_SECUDARIO,
    resizeMode: 'contain'

  },
  blockButons: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  buttonChat: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
    marginTop: 5,
    marginRight: 10,
    flex: 1

  },
  buttonClose: {
    marginBottom: 10

  },
  buttonEdit: {
    color: 'withe',
    width: '48%',
    height: 50,
    borderWidth: 2,
    borderColor: Theme.COLORS.AMARELO_IMPORTANTE,
    backgroundColor: Theme.COLORS.AZUL_PRINCIPAL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginTop: 20
  },
  buttonDelete: {
    color: 'withe',
    width: '48%',
    height: 50,
    borderWidth: 2,
    borderColor: Theme.COLORS.VERMELHO,
    backgroundColor: Theme.COLORS.VERMELHO,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginTop: 20
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
    color: Theme.COLORS.AZUL_PRINCIPAL,
    margin: 5

  },
  description: {
    margin: 10,
    width: 350,
    borderTopWidth: 1,
    borderColor: Theme.COLORS.AZUL_SECUNDARIO

  },
  rating: {
    flexDirection: 'row',
    marginLeft: 10,
    marginBottom: -6

  },
  ratingText: {
    marginTop: 10
  },
  subtitles: {
    marginTop: 6,
    fontWeight: '700',
    color: Theme.COLORS.AZUL_PRINCIPAL

  },
  textButton: {
    color: Theme.COLORS.AZUL_PRINCIPAL
  }
})

export default Style
