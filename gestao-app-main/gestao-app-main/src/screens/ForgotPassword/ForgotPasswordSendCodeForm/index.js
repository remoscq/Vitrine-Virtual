import { Block } from '../../../components/UI'
import { Text } from 'react-native'
import { Formik } from 'formik'
import Input from '../../../components/Form/Input'
import NormalButton from '../../../components/NormalButton'
import React from 'react'
import * as Yup from 'yup'
import Theme from '../../../constants/Themes'

const ForgotPasswordSendCodeForm = ({ onSubmit = () => {}, goBack = () => {} }) => {
  const schema = Yup.object().shape({
    email: Yup.string().required('Email obrigatório').email('Digite um e-mail válido')
  })

  return (
    <>
      <Block style={{ marginTop: 20 }}>
        <Text>Informe o email da conta. Será enviado um código de confirmação.</Text>
      </Block>
      <Formik
        initialValues={{ email: '' }}
        onSubmit={onSubmit}
        validationSchema={schema}
      >
        {(form) => (
          <Block>
            <Input
              value={form.values.email}
              onChangeText={form.handleChange('email')}
              onBlur={form.handleBlur('email')}
              label='Email'
              errors={form.errors.email}
              touched={form.touched?.email}
              style={{ marginTop: 20 }}
            />

            <NormalButton
              marginBottom={12}
              onPress={form.handleSubmit}
              title="CONTINUAR"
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

export default ForgotPasswordSendCodeForm
