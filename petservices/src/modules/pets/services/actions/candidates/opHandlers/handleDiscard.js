'use strict'

/* const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError') */

const {
  normalizeConn
} = require('../../../normalizers')

/* const {
  SENT_PET_CONN_STATE,
  RESOLVED_PET_CONN_STATE,
  CONFIRMING_MATCHING_STATE
} = require('../../../../infrastructure/constants') */

module.exports = ({
  petRepository,
  petConnRepository
}) => async petConn => {
  /* if (petConn.c_state === SENT_PET_CONN_STATE) {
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
  } else if (petConn.c_state !== RESOLVED_PET_CONN_STATE) {
    triggerValidationError(`The pet connection cannot be matched, because it has the state: ${petConn.c_state}`)
  } */

  return normalizeConn(petConn)
}
