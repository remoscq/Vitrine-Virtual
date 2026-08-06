import styled from 'styled-components/native'
import Theme from '../../constants/Themes'

export const HeaderButton = styled.TouchableOpacity`
  background: ${Theme.COLORS.FOREGROND};
  border-radius: 60px;
  width: 54px;
  height: 54px;
  align-items: center;
  justify-content: center;
`

export const SettingsButton = styled.TouchableOpacity`
  background-color: ${Theme.COLORS.INPUT};
  padding: 6px;
  border-radius: 6px;
`
