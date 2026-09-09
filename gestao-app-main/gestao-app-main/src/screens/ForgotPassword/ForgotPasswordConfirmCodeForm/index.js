import { Block } from '../../../components/UI'
import { Text } from 'react-native'
import React from 'react'
import { Formik } from 'formik'
import * as Yup from 'yup'
import Input from '../../../components/Form/Input'
import NormalButton from '../../../components/NormalButton'
import Theme from '../../../constants/Themes'

const ForgotPasswordConfirmCodeForm = ({ onSubmit = () => {}, goBack = () => {} }) => {
  const schema = Yup.object().shape({
    password: Yup.string().required('Senha obrigatória'),
    password_confirmation: Yup.string().oneOf(
      [Yup.ref('password'), undefined],
      'As senhas não coicidem'
    ),
    token: Yup.string().required('Código obrigatório')
  })

  return (
    <>
      <Block style={{ marginVertical: 20, paddingHorizontal: 10 }}>
        <Text>Informe agora o código recebido no email e a sua nova senha.</Text>
      </Block>
      <Formik
        initialValues={{ password: '', password_confirmation: '', token: '' }}
        onSubmit={onSubmit}
        validationSchema={schema}
      >
        {(form) => (
          <Block>
            <Input
              value={form.values.token}
              onChangeText={form.handleChange('token')}
              onBlur={form.handleBlur('token')}
              label='Código'
              errors={form.errors.token}
              touched={form.touched.token}
            />

            <Input
              value={form.values.password}
              onChangeText={form.handleChange('password')}
              onBlur={form.handleBlur('password')}
              label='Nova Senha'
              secureTextEntry={true}
              errors={form.errors.password}
              touched={form.touched.password}
            />

            <Input
              value={form.values.password_confirmation}
              onChangeText={form.handleChange('password_confirmation')}
              onBlur={form.handleBlur('password_confirmation')}
              label='Confirme a nova senha'
              secureTextEntry={true}
              errors={form.errors.password_confirmation}
              touched={form.touched.password_confirmation}
            />

            <NormalButton
              marginBottom={12}
              onPress={form.handleSubmit}
              title="CONFIRMAR"
            />

            <NormalButton
              onPress={goBack}
              title="VOLTAR"
              backgroundColor={Theme.COLORS.WHITE}
              textColor={Theme.COLORS.AMARELO_PADRAO}
              style={{
                borderWidth: 2,
                borderColor: Theme.COLORS.AMARELO_PADRAO
              }}
            />
          </Block>
        )}
      </Formik>
    </>
  )
}

export default ForgotPasswordConfirmCodeForm
