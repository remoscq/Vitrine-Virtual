import React from 'react'
import Header from '../../components/Header'
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native'
import Theme from '../../constants/Themes'
import { Block } from '../../components/UI'
import { If } from '../../components/Conditional'
import ForgotPasswordSendCodeForm from './ForgotPasswordSendCodeForm'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import { api } from '../../services/api'
import LoadingOverlay from '../../components/LoadingOverlay'
import ForgotPasswordConfirmCodeForm from './ForgotPasswordConfirmCodeForm'

const ForgotPassword = ({ navigation }) => {
  const steps = React.useMemo(() => {
    return {
      sendCode: 0,
      confirmCodeAndPassword: 1
    }
  }, [])

  const [isLoading, setIsLoading] = React.useState(false)
  const [currentStep, setCurrentStep] = React.useState(steps.sendCode)

  const handleSendCode = React.useCallback(async (formData) => {
    try {
      setIsLoading(true)
      await api.post('/auth/recover_password', formData)
      Toast.show({
        type: 'success',
        text1: 'Código Enviado',
        text2: 'Um código de recuperação de senha foi enviado para o email. Verifique a caixa de entrada e siga as instruções para redefinir sua senha'
      })

      setCurrentStep(steps.confirmCodeAndPassword)
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Erros',
        text2: getResponseError(error)
      })
    } finally {
      setIsLoading(false)
    }
  }, [steps])

  const handleResetPassword = React.useCallback(async (formData) => {
    try {
      setIsLoading(true)
      await api.post('/auth/reset_password', formData)
      Toast.show({
        type: 'success',
        text1: 'Senha redefinida!',
        text2: 'Agora é só fazer login com a nova senha.'
      })
      navigation.goBack()
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Erros',
        text2: getResponseError(error)
      })
    } finally {
      setIsLoading(false)
    }
  }, [navigation])

  return (
    <>
      <Header
        showBackButton={true}
        title={'Recuperar Senha'}
        style={{
          borderBottomLeftRadius: 200,
          marginBotton: 30
        }}
      />

      <LoadingOverlay visible={isLoading} />

      <KeyboardAvoidingView
        enabled
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={10}
        style={{ flex: 1, alignItems: 'center' }}>

        <Image style={{ width: 100, height: 100, marginTop: 12 }} source={require('../../../assets/logo.png')} />
        <Text style={{ color: Theme.COLORS.AMARELO_PADRAO }}>Vitrine Virtual</Text>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Block style={{ flex: 1, alignItems: 'center' }}>
            <If condition={currentStep === steps.sendCode}>
              <ForgotPasswordSendCodeForm
                onSubmit={handleSendCode}
                goBack={() => navigation.goBack()}
              />
            </If>

            <If condition={currentStep === steps.confirmCodeAndPassword}>
              <ForgotPasswordConfirmCodeForm
                onSubmit={handleResetPassword}
                goBack={() => setCurrentStep(steps.sendCode)}
              />
            </If>
          </Block>
        </ScrollView>
      </KeyboardAvoidingView>

    </>
  )
}

export default ForgotPassword
