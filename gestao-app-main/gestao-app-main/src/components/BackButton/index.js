import React from 'react'
import PhosphorIcon from '../PhosphorIcon'
import { TouchableOpacity } from 'react-native'
import { Block } from 'galio-framework'
import { useNavigation } from '@react-navigation/native'
import Themes from '../../constants/Themes'

const BackButton = ({ size = 32, goBackTo, ...props }) => {
  const navigation = useNavigation()

  const goBack = React.useCallback(
    () => {
      goBackTo
        ? navigation.navigate(goBackTo)
        : navigation.goBack(null)
    }, [navigation, goBackTo]
  )

  return (
    <TouchableOpacity onPress={goBack} {...props}>
      <Block flex center middle>
        <PhosphorIcon
          name={'caret-left'}
          size={size}
          color={Themes.COLORS.WHITE}
        />
      </Block>
    </TouchableOpacity>
  )
}

export default BackButton
