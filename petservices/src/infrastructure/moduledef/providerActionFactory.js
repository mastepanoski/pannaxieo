'use strict'
const events = require('events')
const util = require('util')
const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  VALIDATION_ERROR
} = require('./constants')

module.exports = (doBusinessLogic) => {
  const emitter = new events.EventEmitter()

  const execute = async function () {
    try {
      const result = await doBusinessLogic()
      emitter.emit(SERVICE_SUCCESS, result)
    } catch (error) {
      if (error.message && error.message.indexOf(VALIDATION_ERROR) >= 0) {
        emitter.emit(SERVICE_VALIDATION_ERROR, error)
      } else {
        console.error('Error in action: ' + util.inspect(error))
        emitter.emit(SERVICE_ERROR, error)
      }
    }
  }

  execute()

  return emitter
}
