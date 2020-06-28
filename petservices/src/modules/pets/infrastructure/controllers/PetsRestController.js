'use strict'

const defineListPets = require('./endpoints/listPets')
const defineCreatePet = require('./endpoints/createPet')
const defineCommitPet = require('./endpoints/commitPet')
const defineListCandidates = require('./endpoints/candidates')
const defineCandidateOp = require('./endpoints/candidateOp')
const defineMatchedPets = require('./endpoints/matchedPets')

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
    defineListCandidates({
      context,
      defineEndpoint
    })
    defineCandidateOp({
      context,
      defineEndpoint
    })
    defineMatchedPets({
      context,
      defineEndpoint
    })
  }
}
