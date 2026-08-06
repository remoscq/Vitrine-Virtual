import React from 'react'
import { TextInput, StyleSheet, View } from 'react-native'
import { MagnifyingGlass } from 'phosphor-react-native'
import Theme from '../../constants/Themes'

const Search = (

) => {
  return (
    <>
      <View >
        <TextInput
          style={styles.textInputStyle}
          onChangeText={(text) => searchFilter(text)}
          value={search}
          underlineColorAndroid="transparent"
          placeholder="Procure Aqui"

        />
        
      </View>
      
    </>
    
  )
}

const styles = StyleSheet.create({
  
  textInputStyle: {

    height: 40,
    borderWidth: 1,
    paddingLeft: 20,
    marginTop: 10,
    marginLeft: 40,
    marginRight: 40,
    borderColor: '#0066CC',
    borderRadius: 5,
    backgroundColor: Theme.COLORS.WHITE
  }, 
  icon: {
    
  }
})

const search = ''

export default Search
