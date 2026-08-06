import React from 'react'
import PropTypes from 'prop-types'

import { Block, Text } from 'galio-framework'
import { StyleSheet, TouchableOpacity, Image } from 'react-native'
import { IconContainer } from './styles'
import { centsToBRL } from '../../utils/TextMask'
import { format as dateFormat, parseISO } from 'date-fns'

import Theme from '../../constants/Themes'
import { If } from '../Conditional'

const ListItem = ({
  title,
  value: text,
  status,
  money,
  date,
  description,
  iconImage,
  iconStyle,
  formatDate,
  titleOptions,
  customStyles,
  actions,
  ...props
}) => {
  const stylesHelper = {
    wfull: {
      width: '100%'
    },
    flex1: {
      flex: 1
    }
  }
  return (
    <TouchableOpacity
      activeOpacity={0.65}
      {...props}
      style={
        {
          backgroundColor: Theme.COLORS.WHITE,
          borderRadius: 5,
          margin: 2,
          marginBottom: 6,
          elevation: 8,
          shadowOffset: 8,
          width: '48%',
          height: 200

        }}
    >
      <Block row space={'between'} center>

        <Block space={'between'} style={{ flex: 1 }}>

          <IconContainer>
            {iconImage ? (
              <Image
                source={
                  { uri: iconImage }
                }
                style={{ width: '100%', height: '100%', borderRadius: 5, ...iconStyle }}
              />
            ) : (
                <Image
                  source={
                    require('../../../assets/product-service/sem-foto.jpg')
                  }
                  style={{ width: '100%', height: '100%', borderRadius: 5, ...iconStyle }}
                />
            )}
          </IconContainer>

          {/* nome do item */}
          <Block center style={stylesHelper.wfull}>
            <If condition={title}>
              <Text
                {...styles.text}
                {...titleOptions}
                color={Theme.COLORS.AZUL_PRINCIPAL}
                size={15}
              >
                {title}
              </Text>
            </If>

            <If condition={status && title}>
              <Text {...styles.text}>{' · '}</Text>
            </If>

            <If condition={status}>
              <Text {...styles.text} color={Theme.COLORS.AZUL_PRINCIPAL}>
                {status}
              </Text>
            </If>
          </Block>
          <Block row bottom space={'between'} style={stylesHelper.wfull}>
            <Block>
              <Block>
                <If condition={text}>
                  <Text
                    color={Theme.COLORS.AZUL_SECUNDARIO}
                    size={20}
                    type="bold"
                    style={StyleSheet.compose({ marginTop: 4 }, customStyles.heading)}>
                    {money ? centsToBRL(text) : text}
                  </Text>
                </If>
              </Block>
              <Block>
                <If condition={description}>
                  <Text {...styles.text} color={Theme.COLORS.AZUL_SECUNDARIO}>
                    {description}
                  </Text>
                </If>
              </Block>
            </Block>

            <If condition={date}>
              <Text {...styles.text} color={Theme.COLORS.WHITE}>
                {date && dateFormat(parseISO(date), formatDate)}
              </Text>
            </If>

            <If condition={actions}>
              {actions}
            </If>
          </Block>

        </Block>

      </Block>
    </TouchableOpacity>
  )
}

const styles = {
  text: {
    size: 12
  }

}

ListItem.defaultProps = {
  // eslint-disable-next-line react/display-name
  icon: 'currency-dollar',
  color: Theme.COLORS.AZUL_SECUNDARIO,
  formatDate: 'dd/MM HH:mm',
  description: null,
  money: true,
  date: null,
  customStyles: {},
  iconStyle: {},
  titleOptions: styles.text,
  value: 0,
  actions: <></>
}

ListItem.propTypes = {
  icon: PropTypes.elementType,
  iconImage: PropTypes.any,
  iconStyle: PropTypes.object,
  customStyles: PropTypes.object,
  title: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  money: PropTypes.bool,
  status: PropTypes.string,
  color: PropTypes.string,
  formatDate: PropTypes.string,
  date: PropTypes.string,
  description: PropTypes.string,
  titleOptions: PropTypes.any,
  actions: PropTypes.any
}

export default ListItem
