import React from 'react'
import { StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import Theme from '../../constants/Themes'

const NormalButton = ({
  title,
  onPress,
  loading,
  marginBottom,
  width,
  backgroundColor = Theme.COLORS.AZUL_PRINCIPAL,
  textColor = Theme.COLORS.WHITE,
  style = {}
}) => {
  const handlePress = async () => {
    if (!loading) {
      onPress()
    }
  }
  const containerStyle = [
    styles.container,
    {
      marginBottom: marginBottom || 0,
      width: width || null,
      backgroundColor
    },
    style
  ]

  return (
      <TouchableOpacity onPress={handlePress} style={containerStyle}>
        {loading ? (
        <ActivityIndicator size='small' color="#ed9121" />
        ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        )}
      </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    elevation: 8,
    borderRadius: 5,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 5
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    alignSelf: 'center'
  }
})

export default NormalButton
