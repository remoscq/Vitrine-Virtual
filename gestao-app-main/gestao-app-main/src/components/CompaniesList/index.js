import { FlatList, TouchableOpacity, View } from 'react-native'
import Styles from '../ConfigModal/styles'
import { ArrowCounterClockwise, CaretLeft, Prohibit } from 'phosphor-react-native'
import { Text } from 'galio-framework'
import LoadingOverlay from '../LoadingOverlay'
import React, { useEffect, useState } from 'react'
import { api } from '../../services/api'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import { useAlert } from '../../hooks/alert'
import Themes from '../../constants/Themes'

const CompaniesList = ({ handleBack }) => {
  const [cadastros, setCadastros] = useState([])
  const [loading, setLoading] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const alert = useAlert()

  const loadCompanies = React.useCallback(() => {
    setLoading(true)
    api.get('/companies/all')
      .then(({ data: response }) => {
        setCadastros(response.data)
      })
      .catch((error) => {
        Toast.show({
          type: 'error',
          text1: 'Erro ao carregar cadastros!',
          text2: getResponseError(error),
          position: 'bottom'
        })
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(loadCompanies, [loadCompanies])

  const restaurarCadastro = React.useCallback((id) => {
    alert.open({
      title: 'Inativar',
      message: 'Deseja realmente restaurar o cadastro?',
      cancelText: 'Cancelar',
      confirmText: 'Sim, RESTAURAR',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonColor: Themes.COLORS.AZUL_SECUNDARIO,
      onConfirmPressed: () => {
        setIsLoading(true)
        api.patch(`/companies/${id}/restore`)
          .then(() => {
            Toast.show({
              type: 'success',
              text1: 'Sucesso!',
              text2: 'Empresa restaurada!',
              position: 'top'
            })
            loadCompanies()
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
            setIsLoading(false)
          })
      }
    })
  }, [alert, loadCompanies])

  const inativarCadastro = React.useCallback((id) => {
    alert.open({
      title: 'Inativar',
      message: 'Deseja realmente inativar o cadastro?',
      cancelText: 'Cancelar',
      confirmText: 'Sim, INATIVAR',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonColor: Themes.COLORS.VERMELHO,
      onConfirmPressed: () => {
        setIsLoading(true)
        api.delete(`/companies/${id}`)
          .then(() => {
            Toast.show({
              type: 'success',
              text1: 'Sucesso!',
              text2: 'Empresa desativada!',
              position: 'top'
            })
            loadCompanies()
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
            setIsLoading(false)
          })
      }
    })
  }, [alert, loadCompanies])

  return (
    <>
      <LoadingOverlay visible={isLoading} />

      <View>
        <View style={Styles.header}>
          <TouchableOpacity style={Styles.botao} onPress={handleBack}>
            <CaretLeft size={32} color='white' />
          </TouchableOpacity>
          <Text style={Styles.titulo}>Lista de Cadastros</Text>
        </View>
        <View>
          <LoadingOverlay visible={loading}/>
          <FlatList
            data={cadastros}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={Styles.cadastroItem}>
                <LoadingOverlay visible={loading} />
                <Text style={Styles.cadastroNome}>{item.name}</Text>
                <Text
                  style={
                  item?.deleted_at
                    ? Styles.cadastroInativo
                    : Styles.cadastroAtivo}
                >
                  Ativo: {item?.deleted_at ? 'Não' : 'Sim'}
                </Text>
                <View style={Styles.buttonContainer}>
                  {!item?.deleted_at &&
                    <TouchableOpacity
                      style={Styles.buttonInativar}
                      onPress={() => inativarCadastro(item.id)}
                    >
                      <Prohibit size={20} color="white" style={{ marginRight: 2 }} />
                      <Text style={{ color: 'white' }}>Inativar</Text>
                    </TouchableOpacity>}

                  {item?.deleted_at &&
                    <TouchableOpacity
                      style={Styles.buttonRestaurar}
                      onPress={() => restaurarCadastro(item.id)}
                    >
                      <ArrowCounterClockwise size={20} color="white" style={{ marginRight: 2 }} />
                      <Text style={{ color: 'white' }}>Restaurar</Text>
                    </TouchableOpacity>}
                </View>
              </View>
            )}
          />
        </View>

        <TouchableOpacity style={Styles.botao} onPress={handleBack}>
          <Text style={Styles.textoBotao}>Voltar</Text>
        </TouchableOpacity>
      </View>
    </>
  )
}

export default CompaniesList
