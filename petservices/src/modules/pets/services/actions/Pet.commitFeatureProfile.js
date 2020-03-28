'use strict'

const moment = require('moment')
/* const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError') */
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  PROFILED_PET_STATE,
  PROFILING_PET_STATE,
  FEATURING_OK
} = require('../../infrastructure/constants')

module.exports = ({
  petRepository
}) => ({
  profile_id: profileId,
  op_status: opStatus
}) => {
  /**
   * Algorithm:
   *
   * 1. pet <- searchPet by profile ID and pet_state equal to PROFILING
   * 2. if pet does not exist => do nothing
   * 3. else if opStatus equal to FEATURED =>
   * 4.    switch pet state to PROFILED
   * 5. else log FAILED
   * 6. end
   */
  return actionFactory(async () => {
    const currentPetPage = await petRepository.find({
      id: profileId,
      pet_state: PROFILING_PET_STATE,
      page: 1,
      limit: 1
    })

    if (currentPetPage && currentPetPage.total) {
      if (opStatus.toUpperCase() === FEATURING_OK) {
        await petRepository.updateState({
          id: currentPetPage.collection[0].id,
          pet_state: PROFILED_PET_STATE
        })
      } else {
        console.error(`[${moment().format()}] - Error featuring profile with ID: ${profileId} - [${opStatus}]`)
      }
    }

    return {
      result: true
    }
  })
}
