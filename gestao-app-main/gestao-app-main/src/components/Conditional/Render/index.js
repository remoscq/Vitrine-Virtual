import React from 'react'
import PropTypes from 'prop-types'

const Render = ({ children, if: condition = false }) => (condition ? children() : <></>)

Render.propTypes = {
  if: PropTypes.any,
  children: PropTypes.func
}


export default Render
