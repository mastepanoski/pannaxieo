'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
/* const PetsRepository = require('./repositories/PetsRepository')
const PetsProvider = require('../services/PetsProvider')
const PetsRestController = require('./controllers/PetsRestController') */

module.exports = moduleFactory({
  name: '@naxieo.pan.srv.pets',
  version: '1.0.0',
  setup: setupCtx => {
    /* setupCtx.context.addDependency('PetsProvider', PetsProvider({
      petRepository: PetsRepository.build(setupCtx.context),
      imageFileRepository: setupCtx.context.getDependency('ImageFileRepository'),
      petClassifierProvider: null,
      userProvider: null
    }))
    PetsRestController.setup(setupCtx) */
  }
})
