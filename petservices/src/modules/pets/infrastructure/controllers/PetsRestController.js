'use strict'

const defineListPets = require('./endpoints/listPets')
const defineCreatePet = require('./endpoints/createPet')
const defineCommitPet = require('./endpoints/commitPet')

module.exports = {
  setup: ({
    context,
    defineEndpoint
  }) => {
    defineListPets({
      context,
      defineEndpoint
    })
    defineCreatePet({
      context,
      defineEndpoint
    })
    defineCommitPet({
      context,
      defineEndpoint
    })
  }
}
