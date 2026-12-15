import React from 'react'
import PropTypes from 'react-proptypes'
import { Block } from 'galio-framework'
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  TouchableOpacity
} from 'react-native'
import Theme from '../../../constants/Themes'
import { SelectContainer } from '../Select/styles'
import { Error, Label } from '../styles'
import PhosporIcon from '../../../components/PhosphorIcon'
import {
  CloseButton,
  EmptyContainer,
  EmptyText,
  ModalCard,
  ModalHeader,
  ModalOverlay,
  ModalTitle,
  OptionItem,
  OptionText,
  SearchContainer,
  SearchInput,
  ValueText
} from './styles'

const normalizeText = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const SearchableSelect = ({
  label,
  modalTitle,
  errors,
  info,
  touched,
  icon: Icon,
  width,
  items = [],
  mapOptionLabel = 'label',
  mapOptionValue = 'value',
  value,
  onValueChange,
  placeholder = 'Selecione a cidade',
  searchPlaceholder = 'Buscar cidade...',
  emptyText,
  searchable = true,
  plainTrigger = false,
  disabled = false,
  contentContainerStyle = {}
}) => {
  const [modalVisible, setModalVisible] = React.useState(false)
  const [search, setSearch] = React.useState('')

  const options = React.useMemo(
    () =>
      (items || []).map((item) => {
        const optionLabel = item?.[mapOptionLabel] ?? ''
        const optionValue = item?.[mapOptionValue]
        return {
          label: String(optionLabel),
          value: optionValue,
          normalizedLabel: normalizeText(optionLabel)
        }
      }),
    [items, mapOptionLabel, mapOptionValue]
  )

  const filteredOptions = React.useMemo(() => {
    if (!searchable) {
      return options
    }
    const query = normalizeText(search)
    if (!query) {
      return options
    }
    return options.filter((option) => option.normalizedLabel.includes(query))
  }, [options, search, searchable])

  const resolvedEmptyText = emptyText || (searchable ? 'Nenhuma cidade encontrada' : 'Nenhuma opção encontrada')

  const selectedOption = React.useMemo(() => {
    if (value === '' || value === null || value === undefined) {
      return null
    }
    return options.find((option) => String(option.value) === String(value)) || null
  }, [options, value])

  const placeholderText = React.useMemo(() => {
    if (typeof placeholder === 'string' && placeholder.trim()) {
      return placeholder
    }
    if (placeholder && typeof placeholder === 'object' && placeholder.label) {
      return placeholder.label
    }
    return 'Selecione a cidade'
  }, [placeholder])

  const handleOpen = React.useCallback(() => {
    if (!disabled) {
      setModalVisible(true)
    }
  }, [disabled])

  const handleClose = React.useCallback(() => {
    setSearch('')
    setModalVisible(false)
  }, [])

  const handleSelect = React.useCallback(
    (selectedValue) => {
      if (typeof onValueChange === 'function') {
        onValueChange(selectedValue)
      }
      setSearch('')
      setModalVisible(false)
    },
    [onValueChange]
  )

  const keyExtractor = React.useCallback((item, index) => {
    if (item.value !== undefined && item.value !== null) {
      return String(item.value)
    }
    return String(index)
  }, [])

  const renderItem = React.useCallback(
    ({ item }) => {
      const isSelected =
        selectedOption !== null &&
        String(selectedOption.value) === String(item.value)

      return (
        <OptionItem
          selected={isSelected}
          onPress={() => handleSelect(item.value)}
        >
          <OptionText selected={isSelected} numberOfLines={1}>
            {item.label}
          </OptionText>
          {isSelected && (
            <PhosporIcon
              size={16}
              color={Theme.COLORS.AZUL_PRINCIPAL}
              name='check'
            />
          )}
        </OptionItem>
      )
    },
    [handleSelect, selectedOption]
  )

  return (
    <>
      {plainTrigger ? (
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={disabled}
          onPress={handleOpen}
          style={[
            styles.plainTrigger,
            {
              width: width || '85%',
              opacity: disabled ? 0.5 : 1,
              ...contentContainerStyle
            }
          ]}
        >
          <ValueText
            isPlaceholder={!selectedOption}
            numberOfLines={1}
            style={styles.plainValueText}
          >
            {selectedOption ? selectedOption.label : placeholderText}
          </ValueText>
          <PhosporIcon
            size={14}
            color={Theme.COLORS.MUTED}
            name='caret-down'
          />
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity
            activeOpacity={0.7}
            disabled={disabled}
            onPress={handleOpen}
          >
            <SelectContainer
              disabled={disabled}
              style={{
                width: width || Theme.CONTAINER.CONTENT_WIDTH,
                ...contentContainerStyle
              }}
            >
              <Label style={styles.label}>{label}</Label>
              <Block row center style={styles.valueRow}>
                {Icon && (
                  <Icon
                    size={24}
                    color={Theme.COLORS.GRAY}
                    style={{ marginRight: 8 }}
                  />
                )}

                <Block flex>
                  <ValueText
                    isPlaceholder={!selectedOption}
                    numberOfLines={1}
                  >
                    {selectedOption ? selectedOption.label : placeholderText}
                  </ValueText>
                </Block>

                <PhosporIcon
                  size={14}
                  color={Theme.COLORS.MUTED}
                  name='caret-down'
                />
              </Block>
            </SelectContainer>
          </TouchableOpacity>

          <Error size={14} color={info ? Theme.COLORS.GRAY : Theme.COLORS.ERROR}>
            {errors && touched ? 'ⓘ ' + errors : ' '}
          </Error>
        </>
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType='slide'
        onRequestClose={handleClose}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ModalOverlay>
            <ModalCard>
              <ModalHeader>
                <ModalTitle>{modalTitle || label || 'Selecionar'}</ModalTitle>
                <CloseButton
                  onPress={handleClose}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <PhosporIcon
                    size={20}
                    color={Theme.COLORS.GRAY}
                    name='x'
                  />
                </CloseButton>
              </ModalHeader>

              {searchable && (
                <SearchContainer>
                  <PhosporIcon
                    size={18}
                    color={Theme.COLORS.MUTED}
                    name='magnifying-glass'
                  />
                  <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder={searchPlaceholder}
                    placeholderTextColor={Theme.COLORS.MUTED}
                    autoCorrect={false}
                    returnKeyType='search'
                  />
                  {search.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setSearch('')}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <PhosporIcon
                        size={16}
                        color={Theme.COLORS.MUTED}
                        name='x'
                      />
                    </TouchableOpacity>
                  )}
                </SearchContainer>
              )}

              <FlatList
                data={filteredOptions}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                keyboardShouldPersistTaps='handled'
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={10}
                ListEmptyComponent={
                  <EmptyContainer>
                    <EmptyText>{resolvedEmptyText}</EmptyText>
                  </EmptyContainer>
                }
              />
            </ModalCard>
          </ModalOverlay>
        </KeyboardAvoidingView>
      </Modal>
    </>
  )
}

const styles = {
  label: {
    marginBottom: 4
  },
  valueRow: {
    alignItems: 'center'
  },
  plainTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 10,
    marginVertical: 5
  },
  plainValueText: {
    flex: 1,
    fontSize: 16,
    marginRight: 8
  }
}

SearchableSelect.propTypes = {
  label: PropTypes.string,
  modalTitle: PropTypes.string,
  errors: PropTypes.string,
  info: PropTypes.bool,
  touched: PropTypes.bool,
  icon: PropTypes.elementType,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  items: PropTypes.array,
  mapOptionLabel: PropTypes.string,
  mapOptionValue: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onValueChange: PropTypes.func,
  placeholder: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  searchPlaceholder: PropTypes.string,
  emptyText: PropTypes.string,
  searchable: PropTypes.bool,
  plainTrigger: PropTypes.bool,
  disabled: PropTypes.bool,
  contentContainerStyle: PropTypes.object
}

export default SearchableSelect
