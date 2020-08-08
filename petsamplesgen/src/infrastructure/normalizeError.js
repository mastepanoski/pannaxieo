'use strict'

module.exports = {
  triggerValidationError: message => {
    throw Error(`[ValidationError]: ${message}`)
  }
}
