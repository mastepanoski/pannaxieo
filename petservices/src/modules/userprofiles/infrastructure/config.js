'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const UserProfileRepository = require('./repositories/UserProfileRepository')
const UserProfileProvider = require('../services/UserProfileProvider')
const UserProfilesRestController = require('./controllers/UserProfilesRestController')

module.exports = moduleFactory({
  name: '@naxieo.pan.srv.users',
  version: '1.0.0',
  setup: setupCtx => {
    setupCtx.context.addDependency('UserProfileProvider', UserProfileProvider({
      userProfileRepository: UserProfileRepository.build(setupCtx.context)
    }))
    UserProfilesRestController.setup(setupCtx)
  }
})
