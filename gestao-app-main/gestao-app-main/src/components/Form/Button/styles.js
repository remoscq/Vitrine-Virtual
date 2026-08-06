
import styled from 'styled-components/native/dist/styled-components.native.esm'
import Theme from '../../../constants/Themes'

import { TouchableOpacity } from 'react-native'
import { Text } from 'galio-framework'

export const SimpleButton = styled(TouchableOpacity)`
  
  margin: 3px;
  height: 50px;
  border-radius: 7px;
  padding: 10px;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background-color: ${props => props.color || Theme.COLORS.AZUL_PRINCIPAL};
  opacity: ${props => props.disabled ? 0.5 : 1};
`

export const SimpleText = styled(Text)`
  color: ${Theme.COLORS.WHITE};
  font-weight: normal;
  font-size: ${Theme.pixels(16)}px;
  margin: 0 8px;
`
