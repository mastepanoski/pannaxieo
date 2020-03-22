'use strict'

const moment = require('moment')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')
const { normalizePet } = require('../normalizers')

module.exports = ({
  petClassifierProvider,
  userProvider,
  petRepository,
  imageFileRepository
}) => ({
  profile_type: profileType,
  user_profile_id: userProfileId,
  stream,
  filename
}) => {
  return actionFactory(async () => {
    const userPage = await actionPromisify(userProvider.list)({
      id: userProfileId
    })

    if (!userProfileId || !userPage || !userPage.total) {
      triggerValidationError('The user was not found')
    }

    const savedImage = await imageFileRepository.create({
      dataStream: stream,
      filename
    })
    const petType = await actionPromisify(petClassifierProvider.classify)(savedImage.filename)

    const result = {
      pet_type: petType.label,
      notification_date: moment.utc().toDate(),
      profile_type: profileType,
      image_file_id: savedImage.id,
      user_profile_id: userPage.collection[0].id
    }

    let savedPet = await petRepository.create(result)
    savedPet = await normalizePet(imageFileRepository)(savedPet)

    return {
      ...savedPet,
      score: petType.score
    }
  })
}
