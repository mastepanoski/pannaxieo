'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  normalizeConn
} = require('../../normalizers')

const {
  MATCH_CONN,
  SENT_PET_CONN_STATE,
  RESOLVED_PET_CONN_STATE,
  CONFIRMING_MATCHING_STATE
} = require('../../constants')

module.exports = ({
  petRepository,
  petConnRepository
}) => (action, {
  lost_pet_id: lostPetId,
  found_pet_id: foundPetId
}) => {
  const handleMatch = async petConn => {
    if (petConn.c_state === SENT_PET_CONN_STATE) {
      await petConnRepository.updateState({
        lost_pet_id: lostPetId,
        found_pet_id: foundPetId,
        c_state: RESOLVED_PET_CONN_STATE
      })
      await petRepository.updateState({
        id: lostPetId,
        pet_state: CONFIRMING_MATCHING_STATE
      })
      await petRepository.updateState({
        id: foundPetId,
        pet_state: CONFIRMING_MATCHING_STATE
      })
    } else if (petConn.c_state !== RESOLVED_PET_CONN_STATE) {
      triggerValidationError(`The pet connection cannot be matched, because it has the state: ${petConn.c_state}`)
    }

    return normalizeConn(petConn)
  }

  return actionFactory(async () => {
    const connPage = await petConnRepository.find({
      lost_pet_id: lostPetId,
      found_pet_id: foundPetId
    })

    if (!connPage || !connPage.total) {
      triggerValidationError('The pet connection was not found')
    }

    switch (action.toLowerCase()) {
      case MATCH_CONN:
        return handleMatch(connPage.collection[0])
      default:
        return null
    }
  })
}
