import Theme from '../../constants/Themes'
import styled from 'styled-components/native/dist/styled-components.native.esm'
import { Text } from 'react-native'

export const InputContainer = styled.View`
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  height: 64px;
  padding: 0 16px;
  border: 2px;
  border-color: ${Theme.COLORS.AZUL_PRINCIPAL};
  background-color: ${(props) => (props.editable ? Theme.COLORS.FOREGROUND : '#f5f5f5')};
  opacity: ${(props) => (props.editable ? 1 : 0.5)};
`

export const SimpleTextInput = styled.TextInput`
  font-family: 'Poppins-Medium';
`

export const Label = styled(Text)`
  font-size: 12px;
  align-self: flex-start;
  margin-bottom: -6px;
  color: ${Theme.COLORS.GRAY};
`

export const Error = styled(Text)`
  margin-bottom: 8px;
  align-self: stretch;
`

export const Info = styled(Text)`
  position: absolute;
  bottom: -36px;
  left: 16px;
`
