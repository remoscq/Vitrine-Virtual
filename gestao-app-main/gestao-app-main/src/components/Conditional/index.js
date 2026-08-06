import React from 'react'
import PropTypes from 'prop-types'

export const If = ({ condition, children }) => {
  const elses = Array.isArray(children) ? (
    children.filter((elm) => elm.type === Else)
  ) : (
    <></>
  )

  const content = Array.isArray(children)
    ? children.filter((element) => element.type !== Else)
    : children

  return condition ? content : elses
}

If.propTypes = {
  condition: PropTypes.any,
  children: PropTypes.any.isRequired
}
export class Else extends React.Component {
  render () {
    return this.props.condition ? this.props.children : <></>
  }
}

Else.defaultProps = {
  condition: true
}

Else.propTypes = {
  condition: PropTypes.any,
  children: PropTypes.any.isRequired
}
