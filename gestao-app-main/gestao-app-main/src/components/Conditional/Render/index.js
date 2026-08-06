import React from 'react'
import PropTypes from 'prop-types'

const Render = ({ children, if: condition }) => (condition ? children() : <></>)

Render.propTypes = {
  if: PropTypes.any,
  children: PropTypes.func
}

Render.defaultProps = {
  if: false
}

export default Render
