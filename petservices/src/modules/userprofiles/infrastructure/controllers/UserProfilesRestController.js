'use strict'

const defineListUserProfiles = require('./endpoints/listUserProfiles')
const defineCreateUserProfile = require('./endpoints/createUserProfile')
const defineUpdateUserProfile = require('./endpoints/updateUserProfile')
const defineDeleteUserProfile = require('./endpoints/deleteUserProfile')

module.exports = {
  setup: ({
    context,
    defineEndpoint
  }) => {
    defineListUserProfiles({
      context,
      defineEndpoint
    })
    defineCreateUserProfile({
      context,
      defineEndpoint
    })
    defineUpdateUserProfile({
      context,
      defineEndpoint
    })
    defineDeleteUserProfile({
      context,
      defineEndpoint
    })
  }
}
