import { StyleSheet } from 'react-native'
import Theme from '../../constants/Themes'


const Style = StyleSheet.create({
  container: {
    flexGrow: 1,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    display: 'flex'
    

  },
  blockButons: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  textName: {
    color: Theme.COLORS.AZUL_PRINCIPAL,
    fontWeight: '500',
    fontSize: 18,
    marginBottom: 20,
  },
  buttonClose: {
    marginBottom: 10
  },
  buttonEdit: {
    color: 'withe',
    width: 150,
    height: 50,
    borderWidth: 2,
    borderColor: Theme.COLORS.AMARELO_IMPORTANTE,
    backgroundColor: Theme.COLORS.AZUL_PRINCIPAL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  
})

export default Style
