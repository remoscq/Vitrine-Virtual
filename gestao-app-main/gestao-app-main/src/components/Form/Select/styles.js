import styled from 'styled-components/native'
import { Block } from 'galio-framework'
import Theme from '../../../constants/Themes'

export const SelectContainer = styled(Block)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 10px;
  background-color: ${Theme.COLORS.FOREGROUND};
  height: 64px;
  padding: 4px 16px;
  background-color: ${(props) => (props.disabled ? '#f5f5f5' : Theme.COLORS.FOREGROUND)};
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
`
