'use strict'

const moduleFactory = require('../../../infrastructure/moduledef/moduleFactory')
const PetsRepository = require('./repositories/PetsRepository')
const PetsRestController = require('./controllers/PetsRestController')

module.exports = moduleFactory({
  name: '@naxieo.pan.srv.pets',
  version: '1.0.0',
  setup: setupCtx => {
    setupCtx.context.addDependency('PetsRepository', PetsRepository.build(setupCtx.context))
    PetsRestController.setup(setupCtx)
  }
})
