'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const UserProfileRepository = require('./repositories/UserProfileRepository')
const UserProfileProvider = require('../services/UserProfileProvider')
const UserProfilesRestController = require('./controllers/UserProfilesRestController')

module.exports = moduleFactory({
  name: 'naxieo-pan-users',
  version: '1.0.0',
  setup: ({ context, defineEndpoint }) => {
    context.addDependency('UserProfileProvider', UserProfileProvider({
      userProfileRepository: UserProfileRepository.build(context)
    }))
    UserProfilesRestController.setup({
      context,
      defineEndpoint
    })
  }
})
