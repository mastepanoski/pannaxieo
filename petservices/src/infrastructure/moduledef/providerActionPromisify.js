'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR
} = require('./constants')

module.exports = providerAction => params => new Promise((resolve, reject) => {
  providerAction(params)
    .on(SERVICE_SUCCESS, resolve)
    .on(SERVICE_VALIDATION_ERROR, reject)
    .on(SERVICE_ERROR, reject)
})
