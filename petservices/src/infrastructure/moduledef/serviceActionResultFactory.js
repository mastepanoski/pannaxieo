'use strict'

const {
  VALIDATION_ERROR
} = require('./constants')

module.exports = {
  defineValidationError: () => ({
    result: false,
    error: new Error(VALIDATION_ERROR)
  }),
  defineGenericError: reason => ({
    result: false,
    error: new Error(reason)
  }),
  defineSuccess: data => ({
    result: true,
    data
  })
}
