import React from 'react'
import BackButton from '@/components/BackButton'
import Theme from '@/constants/Themes'

import { StyleSheet, Platform, TouchableOpacity } from 'react-native'
import { Block, Text } from 'galio-framework'
import Render from '../Conditional/Render'
import PhosporIcon from '../PhosphorIcon'
import { spacing } from '../../utils/styling'
import themes from '../../constants/Themes'
import { useAuth } from '../../hooks/auth'
import { color } from 'react-native-reanimated'

const HEADER_HEIGHT = Theme.SCREEN.HEIGHT * 0.1

const Header = ({
  title = '',
  showLogout = false,
  right = null,
  left = <></>,
  showBackButton = true,
  goBackTo,
  ...props
}) => {
  const { signOut } = useAuth()

  const truncatedTitle = React.useMemo(
    () => (title.length > 18 ? title.substring(0, 16) + '...' : title),
    [title]
  )

  const rightButton = (<></>)

  return (
    <Block>
      <Block style={styles.headerSpacement} />
      <Block row style={{ ...styles.header, ...props.style }}>
        <Block row space={'between'} style={{ flex: 1 }}>
          <Block row center>
            {left}
            {(showBackButton || goBackTo) && (
              <BackButton
                size={24}
                style={styles.backButton}
                goBackTo={goBackTo}
              />
            )}
              <Text type={'bold'} size={24} style={styles.title}>
                {truncatedTitle}
            </Text>

          </Block>

          <Block>{right || rightButton}</Block>

          <Render if={showLogout && !right}>
            {() => (
              <TouchableOpacity
                style={[spacing.pl(2), spacing.py(1)]}
                onPress={signOut}>
                <PhosporIcon name={'power'} size={30} color={themes.COLORS.AMARELO_PADRAO} weight={'fill'}/>
              </TouchableOpacity>
            )}
          </Render>
        </Block>
      </Block>
    </Block>
  )
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    alignItems: 'center',
    paddingHorizontal: Theme.CONTAINER.PADDING,
    width: '100%',
    marginTop: Platform.select({ ios: 40, default: 0 }),
    minHeight: 64,
    height: HEADER_HEIGHT,
    backgroundColor: Theme.COLORS.AZUL_PRINCIPAL,
    zIndex: 10,
    
   
  },

  headerSpacement: {
    marginTop: Platform.select({ ios: 40, default: 0 }),
    marginBottom: 5,
    minHeight: 64,
    height: HEADER_HEIGHT
  },

  title: {
    lineHeight: 34,
    color: Theme.COLORS.WHITE,
  },

  backButton: {
    marginRight: 16,
    marginLeft: -8,
    color: Theme.COLORS.WHITE
  },

  rightButton: {
    marginLeft: 16
  }
})

export default Header
