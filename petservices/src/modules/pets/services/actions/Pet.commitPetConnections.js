'use strict'

/* const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError') */
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

/* const {
  CONNECTED_PET_STATE,
  CONNECTING_PET_STATE
} = require('../../infrastructure/constants') */

module.exports = ({
  petRepository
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
    return {
      result: true
    }
  })
}
