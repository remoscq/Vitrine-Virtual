import { Text } from 'galio-framework'
import React, { useState } from 'react'
import { TouchableOpacity, View, TextInput } from 'react-native'
import Styles from './styles'
import { api } from '../../services/api'
import { CaretLeft } from 'phosphor-react-native'
import CompaniesList from '../CompaniesList'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'

const ConfigModal = ({ onClose, screenName }) => {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const data = {
    title: title,
    body: body
  }

  const handleEnviar = async () => {
    api.put('/notifications', data)
      .then(() => {
        Toast.show({
          type: 'success',
          text1: 'Notificação enviada!',
          position: 'bottom'
        })
      })
      .catch(error => {
        Toast.show({
          type: 'error',
          text1: 'Erro ao enviar',
          text2: getResponseError(error)
        })
      })
  }

  const handleBack = () => {
    onClose()
  }

  return (
   <>

     {screenName === 'alert' && (
       <View style={Styles.container}>
         <View style={Styles.header}>
           <TouchableOpacity style={Styles.botao} onPress={handleBack}>
             <CaretLeft size={32} color='white' />
           </TouchableOpacity>
           <Text style={Styles.titulo}>Enviar Notificação</Text>
         </View>

         <View style={Styles.formulario}>
           <TextInput
             style={Styles.input}
             placeholder="Título da notificação"
             value={title}
             onChangeText={text => setTitle(text)}
           />
           <TextInput
             style={Styles.input}
             placeholder="conteúdo da notificação"
             value={body}
             onChangeText={text => setBody(text)}
           />
           <TouchableOpacity style={Styles.botao} onPress={handleEnviar}>
             <Text style={Styles.textoBotao}>Enviar</Text>
           </TouchableOpacity>
           <TouchableOpacity style={Styles.botao} onPress={handleBack}>
             <Text style={Styles.textoBotao}>Voltar</Text>
           </TouchableOpacity>
         </View>
       </View>
     )}

     {screenName === 'cadastros' && (
       <CompaniesList handleBack={handleBack} />
     )}
   </>

  )
}

export default ConfigModal
