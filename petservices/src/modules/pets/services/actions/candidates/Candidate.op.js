'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  MATCH_CONN,
  DISCARD_CONN,
  UNDO_MATCH_CONN,
  CONFIRM_MATCHING_CONN,
  CONFIRM_DISCARD_CONN
} = require('../../../infrastructure/constants')

module.exports = ({
  petRepository,
  petConnRepository,
  imageFileRepository
}) => (action, {
  lost_pet_id: lostPetId,
  found_pet_id: foundPetId
}) => {
  const handleMatch = require('./opHandlers/handleMatch')({
    petRepository,
    petConnRepository,
    imageFileRepository
  })

  const handleDiscard = require('./opHandlers/handleDiscard')({
    petRepository,
    petConnRepository,
    imageFileRepository
  })

  const handleUndoMatch = require('./opHandlers/handleUndoMatch')({
    petRepository,
    petConnRepository,
    imageFileRepository
  })

  const handleConfirmMatching = require('./opHandlers/handleConfirmingMatching')({
    petRepository,
    petConnRepository,
    imageFileRepository
  })

  const handleConfirmDiscard = require('./opHandlers/handleConfirmDiscard')({
    petRepository,
    petConnRepository,
    imageFileRepository
  })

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
      case DISCARD_CONN:
        return handleDiscard(connPage.collection[0])
      case UNDO_MATCH_CONN:
        return handleUndoMatch(connPage.collection[0])
      case CONFIRM_MATCHING_CONN:
        return handleConfirmMatching(connPage.collection[0])
      case CONFIRM_DISCARD_CONN:
        return handleConfirmDiscard(connPage.collection[0])
      default:
        return null
    }
  })
}
