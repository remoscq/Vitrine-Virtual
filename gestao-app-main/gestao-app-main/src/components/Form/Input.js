import React from 'react'
import { Block } from 'galio-framework'
import * as FormStyles from './styles'
import Theme from '../../constants/Themes'
import { TouchableOpacity, TouchableWithoutFeedback } from 'react-native'
import PhosphorIcon from '../PhosphorIcon'
import PropTypes from 'react-proptypes'

const Input = React.forwardRef(
  (
    {
      label,
      icon: Icon,
      rightIcon: RightIcon,
      errors,
      info,
      touched,
      style,
      inputStyles,
      secureTextEntry = false,
      width,
      showError = true,
      editable = true,
      ...props
    },
    ref
  ) => {
    const [passwordVisible, setPasswordVisible] = React.useState(false)

    const values = React.useMemo(() => {
      return props.value !== undefined ? { value: String(props.value) } : {}
    }, [props.value])

    const focusInput = React.useCallback(() => {
      ref?.current?.focus()
    }, [ref])

    const handlePasswordToggle = React.useCallback(() => {
      focusInput()
      setPasswordVisible((visible) => !visible)
    }, [focusInput])

    return (
            <>
                <TouchableWithoutFeedback onPress={focusInput}>
                    <FormStyles.InputContainer
                        editable={editable}
                        style={{ width: width || Theme.CONTAINER.CONTENT_WIDTH, ...style }}>
                        {label && <FormStyles.Label>{label}</FormStyles.Label>}

                        <Block row center flex>
                            {Icon && (
                                <Icon
                                    size={24}
                                    color={Theme.COLORS.AZUL_PRINCIPAL}
                                    style={{ marginRight: 8 }}
                                />
                            )}

                                <FormStyles.SimpleTextInput
                                    ref={ref}
                                    style={{ ...localStyles.input, ...inputStyles }}
                                    caretHidden={false}
                                    secureTextEntry={secureTextEntry ? !passwordVisible : false}
                                    autoCapitalize={secureTextEntry ? 'none' : 'sentences'}
                                    placeholderTextColor={Theme.COLORS.MUTED}
                                    editable={editable}
                                    {...props}
                                    {...values}
                                />

                            {RightIcon && (
                                <RightIcon
                                    size={24}
                                    color={Theme.COLORS.PRIMARY}
                                    style={{ marginLeft: 8 }}
                                />
                            )}
                            {secureTextEntry && (
                                <TouchableOpacity
                                    onPress={handlePasswordToggle}
                                    style={{ padding: 10, marginRight: -10 }}>
                                    <PhosphorIcon
                                        color={Theme.COLORS.GRAY}
                                        name={passwordVisible ? 'eye-bold' : 'eye-closed-bold'}
                                        size={20}
                                    />
                                </TouchableOpacity>
                            )}
                        </Block>
                    </FormStyles.InputContainer>
                </TouchableWithoutFeedback>
              {showError &&
                <FormStyles.Error size={14} color={info ? Theme.COLORS.GRAY : Theme.COLORS.ERROR}>
                  {errors && touched ? 'ⓘ ' + errors : ' '}
                </FormStyles.Error>
              }
            </>
    )
  }
)

const localStyles = {
  input: {
    flex: 1,
    alignSelf: 'center',
    height: '100%',
    color: Theme.COLORS.TEXT,
    fontFamily: 'DM Sans'
  }
}

Input.displayName = 'Input'

Input.propTypes = {
  showError: PropTypes.bool,
  secureTextEntry: PropTypes.bool,
  label: PropTypes.string,
  editable: PropTypes.bool,
  style: PropTypes.object,
  width: PropTypes.any,
  icon: PropTypes.any,
  rightIcon: PropTypes.any,
  errors: PropTypes.any,
  info: PropTypes.bool,
  touched: PropTypes.any,
  inputStyles: PropTypes.any
}


export default Input