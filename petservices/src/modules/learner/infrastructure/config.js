'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const PetClassifierProvider = require('../services/PetClassifierProvider')

module.exports = moduleFactory({
  name: 'naxieo-pan-learner',
  version: '1.0.0',
  setup: setupCtx => {
    setupCtx.context.addDependency('PetClassifierProvider', PetClassifierProvider({ globalConfig: setupCtx.context.globalConfig }))
  }
})
