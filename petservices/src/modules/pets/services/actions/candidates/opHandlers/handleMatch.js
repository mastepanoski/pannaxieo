'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')

const {
  normalizeCandidatePet
} = require('../../../normalizers')

const {
  CONNECTING_PET_STATE,
  CONNECTED_PET_STATE,
  SENT_PET_CONN_STATE,
  RESOLVED_PET_CONN_STATE,
  CONFIRMING_MATCHING_STATE
} = require('../../../../infrastructure/constants')

module.exports = ({
  petRepository,
  petConnRepository,
  imageFileRepository
}) => async petConn => {
  // Check that only a pet connection with a 'SENT' state can be matched.
  if (petConn.c_state === SENT_PET_CONN_STATE) {
    // START CHECK: If both profiles are in a 'connected state'...
    const pets = await petRepository.find({
      ids: [petConn.lost_pet_id, petConn.found_pet_id]
    })

    if (!pets || pets.length < 2) {
      triggerValidationError(`The pet connection cannot be matched, because at least one of the pet profiles does not exist: ${petConn.c_state}`)
    } else {
      let foundPet, lostPet

      if (pets.collection[0].id === petConn.lost_pet_id) {
        foundPet = pets.collection[1]
        lostPet = pets.collection[0]
      } else {
        foundPet = pets.collection[0]
        lostPet = pets.collection[1]
      }

      const validStates = [CONNECTED_PET_STATE, CONNECTING_PET_STATE]

      if (
        validStates.indexOf(lostPet.pet_state.toLowerCase()) < 0 ||
        validStates.indexOf(foundPet.pet_state.toLowerCase()) < 0
      ) {
        triggerValidationError(`The pet connection cannot be matched, because at least one of the pet profiles is not ready to be matched: ${petConn.c_state}`)
      }
    }
    // END CHECK.

    // SO UPDATE STATE...
    await petConnRepository.updateState({
      lost_pet_id: petConn.lost_pet_id,
      found_pet_id: petConn.found_pet_id,
      c_state: RESOLVED_PET_CONN_STATE
    })
    await petRepository.updateState({
      id: petConn.lost_pet_id,
      pet_state: CONFIRMING_MATCHING_STATE
    })
    await petRepository.updateState({
      id: petConn.found_pet_id,
      pet_state: CONFIRMING_MATCHING_STATE
    })
    // END UPDATE STATES
  } else if (petConn.c_state !== RESOLVED_PET_CONN_STATE) {
    triggerValidationError(`The pet connection cannot be matched, because it has the state: ${petConn.c_state}`)
  }

  const petPage = await petRepository.find({
    id: petConn.lost_pet_id
  })
  return normalizeCandidatePet(imageFileRepository, [petConn])(petPage.collection[0])
}
