import React from 'react';
import { Block } from 'galio-framework';
import { StyleSheet, Text } from 'react-native';

// import { Container } from './styles';

const FooterText = () => {
  return (
    <Block style={styles.footer}>
      <Text style={styles.text}>Criado e idealizado pela UNEB - (ADM CAPACITA) </Text>
      <Text style={[styles.text, { color: '#dcdcdc' }]}>@Desenvolvido por: Helder Paiva e Micael Magno</Text>
    </Block>
  );
}

const styles = StyleSheet.create({
  footer: {
    width: '100%',
    backgroundColor: 'white',
    padding: 10
  },
  text: {

    color: 'black',
    fontWeight: 'bold',

    borderRadius: 5,
    display: 'flex',
    alignSelf: 'center'

  }
})

export default FooterText;