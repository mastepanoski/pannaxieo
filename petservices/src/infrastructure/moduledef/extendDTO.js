'use strict'

const {
  validate
} = require('./commonDTOValidation')

module.exports = (base, extend) => {
  const schema = {
    ...base,
    ...extend
  }

  return {
    schema,
    validate: data => validate(data, schema)
  }
}
