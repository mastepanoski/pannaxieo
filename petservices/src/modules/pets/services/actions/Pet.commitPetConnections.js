'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  LOSTPET_PROF_TYPE,
  DRAFTED_PET_CONN_STATE,
  BUILT_PET_CONN_STATE,
  CONNECTED_PET_STATE,
  CONNECTING_PET_STATE
} = require('../../infrastructure/constants')

const DISCARD_SCORE = 0.31

module.exports = ({
  petRepository,
  petConnRepository
}) => ({
  main_profile_id: mainProfileId,
  scores
}) => {
  /**
   * Algorithm:
   *
   * 1. pet <- search pet by main profile ID and pet state equal to CONNECTING
   * 2. if pet does not exist => do nothing
   * 3. else =>
   * 4.   for each score pair in scores do =>
   * 5.      if exist a drafted connection between main profile ID and pair(i) =>
   * 6.        if score between pair(i) and main profile ID <= DISCARD_SCORE =>
   * 7.          update connection between par(i) and main profile ID adding the score and switching the state to BUILT
   * 8.        else =>
   * 9.          remove drafted connection between pair(i) and main profile ID
   * 10.     else => do nothing
   * 11.   end for
   * 12.   update main profile state to CONNECTED
   * 13. end if
   */
  return actionFactory(async () => {
    const petPage = await petRepository.find({
      id: mainProfileId,
      pet_state: CONNECTING_PET_STATE,
      offset: 0,
      limit: 1
    })

    if (petPage && petPage.total) {
      const currentPet = petPage.collection[0]

      for (const scoreItem of scores) {
        const connId = {
          lost_pet_id: currentPet.profile_type === LOSTPET_PROF_TYPE ? currentPet.id : scoreItem.profile_id,
          found_pet_id: currentPet.profile_type !== LOSTPET_PROF_TYPE ? currentPet.id : scoreItem.profile_id
        }

        const curConnPage = await petConnRepository.find({
          ...connId,
          c_state: DRAFTED_PET_CONN_STATE
        })

        if (curConnPage && curConnPage.total) {
          const sScore = parseFloat(scoreItem.score)

          if (sScore <= DISCARD_SCORE) {
            console.log('updateConn ' + JSON.stringify({
              ...connId,
              s_score: sScore,
              c_state: BUILT_PET_CONN_STATE
            }))
            await petConnRepository.update({
              ...connId,
              s_score: sScore,
              c_state: BUILT_PET_CONN_STATE
            })
          } else {
            await petConnRepository.remove({
              ...connId
            })
          }
        }
      }

      await petRepository.updateState({
        id: currentPet.id,
        pet_state: CONNECTED_PET_STATE
      })
    }

    return {
      result: true
    }
  })
}
