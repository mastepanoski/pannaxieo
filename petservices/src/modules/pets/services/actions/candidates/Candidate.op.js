'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

/* const {
  LOSTPET_PROF_TYPE,
  FOUNDPET_PROF_TYPE
} = require('../../constants') */

module.exports = ({
  petRepository,
  petConnRepository,
  imageFileRepository
}) => (action, {
  lost_pet_id: lostPetId,
  found_pet_id: foundPetId
}) => {
  return actionFactory(async () => {
    const connPage = await petConnRepository.find({
      lost_pet_id: lostPetId,
      found_pet_id: foundPetId
    })

    if (!connPage || !connPage.total) {
      triggerValidationError('The pet connection was not found')
    }

    return null
  })
}
