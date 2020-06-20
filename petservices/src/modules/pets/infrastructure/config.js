'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const PetsRepository = require('./repositories/PetsRepository')
const PetConnsRepository = require('./repositories/PetConnsRepository')
const PetsProvider = require('../services/PetsProvider')
const PetsRestController = require('./controllers/PetsRestController')

module.exports = moduleFactory({
  name: 'naxieo-pan-pets',
  dependencies: [
    'naxieo-pan-users',
    'naxieo-pan-learner',
    'naxieo-pan-images'
  ],
  version: '1.0.0',
  setup: setupCtx => {
    const petClassifierProvider = setupCtx.context.getDependency('PetClassifierProvider')
    const userProvider = setupCtx.context.getDependency('UserProfileProvider')
    const imageFileRepository = setupCtx.context.getDependency('ImageFileRepository')

    setupCtx.context.addDependency('PetsProvider', PetsProvider({
      petRepository: PetsRepository.build(setupCtx.context),
      petConnRepository: PetConnsRepository.build(setupCtx.context),
      imageFileRepository,
      petClassifierProvider,
      userProvider
    }))

    PetsRestController.setup(setupCtx)
  }
})
