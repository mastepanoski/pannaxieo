'use strict'

const defineListOrgProfile = require('./endpoints/listOrgProfile')

module.exports = {
  setup: ({
    context,
    defineEndpoint
  }) => {
    defineListOrgProfile({
      context,
      defineEndpoint
    })
  }
}
