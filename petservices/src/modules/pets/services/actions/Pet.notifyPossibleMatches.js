'use strict'

const moment = require('moment')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  SENT_PET_CONN_STATE
} = require('../../infrastructure/constants')

const DEFAULT_TIME_ELAPSED = 5
const MAX_OLD_SUGGESTION_DAYS = 3
const TOTAL_CONNECTED_PETS = 500
const MAX_CONNS_TO_SUGGEST_BY_PET = 10
const MAX_RESUGGEST_DAYS = 7

const hasBeenActiveForLessThan = (startTime, minutes = DEFAULT_TIME_ELAPSED) => {
  const elapsedTime = moment().diff(moment(startTime), 'minutes')
  return elapsedTime < minutes
}

module.exports = ({
  petRepository,
  petConnRepository
  // taskProcessor
}) => () => {
  /**
   * Algorithm:
   *
   * 1. totalProcessed = 0
   * 2. do =>
   * 2.     petId <- get first lost pets with pet_state equal to 'connected' and (
   *                    total_suggestions is 0 or elapsed from last_suggestion >= MAX_OLD_SUGGESTION_DAYS days
   *        )
   * 3.     if petId is empty end algorithm
   * 4.     connections <- get MAX_CONNS_TO_SUGGEST_BY_PET from petconns where lost_pet_id === petId and c_state is 'built' or (
   *                      c_state is 'discarded' and elapsed from updated_at >= MAX_RESUGGEST_DAYS days
   *        )
   * 5.     put all connections en c_state equal to 'sent'
   * 6.     update petId total_suggestions and last_suggestion
   * 7.     notify to the user all the found pets in connections
   * 8.     increase totalProcessed in one
   * 9. until total processed pets is equal to TOTAL_CONNECTED_PETS or the task exceed DEFAULT_TIME_ELAPSED minutes
   */
  return actionFactory(async () => {
    const startTime = Date.now()
    let totalProcessed = 0

    do {
      const currentPetPage = await petRepository.find({
        useSpecialFilter: {
          filter: 'canBeSuggested',
          params: {
            elapsedTimeToResuggest: MAX_OLD_SUGGESTION_DAYS
          }
        },
        offset: 0,
        limit: 1
      })

      if (!currentPetPage || !currentPetPage.total) {
        break // END
      }

      const currentPetConnPage = await petConnRepository.find({
        useSpecialFilter: {
          filter: 'canConnBeSuggested',
          params: {
            lostPetId: currentPetPage.collection[0].id,
            elapsedTimeToResuggest: MAX_RESUGGEST_DAYS
          }
        },
        offset: 0,
        limit: MAX_CONNS_TO_SUGGEST_BY_PET
      })

      if (!currentPetConnPage || !currentPetConnPage.total) {
        break // END
      }

      for (const pConn of currentPetConnPage.collection) {
        await petConnRepository.updateState({
          lost_pet_id: pConn.lost_pet_id,
          found_pet_id: pConn.found_pet_id,
          c_state: SENT_PET_CONN_STATE
        })
      }

      await petRepository.increaseSuggestions(currentPetPage.collection[0].id)

      // TO DO: Add user notifications here

      ++totalProcessed
    } while (totalProcessed < TOTAL_CONNECTED_PETS && hasBeenActiveForLessThan(startTime))

    return {
      result: true
    }
  })
}
