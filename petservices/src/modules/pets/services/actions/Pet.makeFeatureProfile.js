'use strict'

const moment = require('moment')
/* const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError') */
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  PROFILING_PET_STATE
} = require('../../infrastructure/constants')

const DEFAULT_TIME_ELAPSED = 5

const hasBeenActiveForLessThan = (startTime, minutes = DEFAULT_TIME_ELAPSED) => {
  const elapsedTime = moment().diff(moment(startTime), 'minutes')
  return elapsedTime < minutes
}

module.exports = ({
  petRepository,
  taskProcessor
}) => () => {
  /**
   * Algorithm:
   *
   * 1. pets <- get pet with pet_state equal to 'drafted' or ('profiling' and updated_at more than 5 minutes ago), limit to 10 by batch
   * 2. do until each pet is profile or the task exceed 5 minutes =>
   * 3.     send current pet in the cycle to the task processor publishing task
   * 4.     switch the current pet state to 'profiling'
   * 5. end do
   */
  return actionFactory(async () => {
    const startTime = Date.now()

    const currentPetPage = await petRepository.find({
      /* drafted or profiling and update_at >= moment.utc().add(DEFAULT_TIME_ELAPSED, 'minutes') */
      page: 1,
      limit: 10
    })
    console.warn('Implement makeFeatureProfile')

    if (!currentPetPage || !currentPetPage.total) {
      return {
        result: true
      }
    }

    let petIdx = 0
    let currentPet = null

    do {
      currentPet = currentPetPage.collection[petIdx]

      if (!currentPet) {
        break // END
      }

      await taskProcessor.publishFeature({
        image_url: currentPet.image_file,
        profile_id: currentPet.id,
        profile_type: currentPet.profile_type
      })

      await petRepository.updateState({
        id: currentPet.id,
        pet_state: PROFILING_PET_STATE
      })

      petIdx++
    } while (hasBeenActiveForLessThan(startTime))

    return {
      result: true
    }
  })
}
