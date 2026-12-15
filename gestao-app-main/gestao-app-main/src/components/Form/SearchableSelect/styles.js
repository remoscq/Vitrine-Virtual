import styled from 'styled-components/native'
import Theme from '../../../constants/Themes'

export const ModalOverlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: flex-end;
`

export const ModalCard = styled.View`
  background-color: ${Theme.COLORS.FOREGROUND};
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 80%;
  min-height: 50%;
  padding: 16px;
`

export const ModalHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`

export const ModalTitle = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${Theme.COLORS.TITLE};
`

export const CloseButton = styled.TouchableOpacity`
  padding: 4px;
`

export const SearchContainer = styled.View`
  flex-direction: row;
  align-items: center;
  border-width: 1px;
  border-color: ${Theme.COLORS.BORDER_COLOR};
  border-radius: 10px;
  background-color: ${Theme.COLORS.BACKGROUND};
  padding: 0 12px;
  height: 46px;
  margin-bottom: 12px;
`

export const SearchInput = styled.TextInput`
  flex: 1;
  font-size: 14px;
  color: ${Theme.COLORS.TEXT};
  font-family: 'DM Sans';
  margin-left: 8px;
  padding: 0;
`

export const OptionItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 14px 8px;
  border-bottom-width: 1px;
  border-bottom-color: ${Theme.COLORS.BORDER_COLOR};
  background-color: ${(props) => (props.selected ? Theme.COLORS.AREIA : 'transparent')};
`

export const OptionText = styled.Text`
  flex: 1;
  font-size: 14px;
  font-family: 'DM Sans';
  color: ${(props) => (props.selected ? Theme.COLORS.AZUL_PRINCIPAL : Theme.COLORS.TEXT)};
  font-weight: ${(props) => (props.selected ? 'bold' : 'normal')};
`

export const EmptyContainer = styled.View`
  padding: 32px 16px;
  align-items: center;
  justify-content: center;
`

export const EmptyText = styled.Text`
  font-size: 14px;
  font-family: 'DM Sans';
  color: ${Theme.COLORS.MUTED};
  text-align: center;
`

export const ValueText = styled.Text`
  font-size: 14px;
  font-family: 'DM Sans';
  color: ${(props) => (props.isPlaceholder ? Theme.COLORS.MUTED : Theme.COLORS.TEXT)};
`
