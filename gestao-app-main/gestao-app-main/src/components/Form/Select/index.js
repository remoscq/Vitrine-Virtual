import React from 'react'
import Theme from '../../../constants/Themes'
import Picker from 'react-native-picker-select'

import { Block } from 'galio-framework'
import { Platform } from 'react-native'
import { SelectContainer } from './styles'
import { Error, Label } from '../styles'
import PhosporIcon from '../../../components/PhosphorIcon'

const Select = ({
  label,
  errors,
  info,
  touched,
  icon: Icon,
  width,
  items = [],
  mapOptionLabel = 'label',
  mapOptionValue = 'value',
  contentContainerStyle = {},
  ...props
}) => {
  const options = React.useMemo(
    () =>
      items.map((item) => {
        return {
          label: item[mapOptionLabel],
          value: item[mapOptionValue]
        }
      }),
    [items, mapOptionLabel, mapOptionValue]
  )

  return (
    <>
      <SelectContainer
        disabled={props.disabled}
        style={{
          width: width || Theme.CONTAINER.CONTENT_WIDTH,
          ...contentContainerStyle
        }}>
        <Label style={styles.label}>{label}</Label>
        <Block row center>
          {Icon && (
            <Icon
              size={24}
              color={Theme.COLORS.GRAY}
              style={{ marginRight: 8 }}
            />
          )}

          <Block flex>
              <Picker
                style={styles.pickerSelectStyles}
                useNativeAndroidPickerStyle={false}
                doneText={'Selecionar'}
                {...props}
                placeholder={props.placeholder}
                items={options}
              />

          </Block>
          <PhosporIcon
            size={14}
            color={Theme.COLORS.MUTED}
            name={'caret-down'}
          />
        </Block>
      </SelectContainer>
      <Error size={14} color={info ? Theme.COLORS.GRAY : Theme.COLORS.ERROR}>
        {errors && touched ? 'ⓘ ' + errors : ' '}
      </Error>
    </>
  )
}

const styles = {
  label: {},
  pickerSelectStyles: {
    inputIOS: {
      fontSize: 14,
      paddingVertical: 12,
      color: Theme.COLORS.TEXT,
      fontFamily: 'DM Sans',
     
    },

    inputAndroid: {
      fontSize: 14,
      color: Theme.COLORS.TEXT,
      fontFamily: 'DM Sans'
    },

    viewContainer:
      Platform.OS === 'ios'
        ? {
            justifyContent: 'center'
          }
        : {
            marginHorizontal: -24,
            paddingHorizontal: 8,
            maxHeight: '100%',
            height: '80%',
            justifyContent: 'center'
          }
  }
}

export default Select
