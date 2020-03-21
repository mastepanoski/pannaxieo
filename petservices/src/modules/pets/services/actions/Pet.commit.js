'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')
const {
  normalizePet
} = require('../normalizers')

const {
  COMMITED_PET_STATE
} = require('../../infrastructure/constants')

module.exports = ({
  petRepository,
  userProvider,
  petClassifierProvider,
  imageFileRepository
}) => ({
  /* eslint camelcase: off */
  id,
  name,
  desc,
  pet_type,
  lat,
  lon,
  notification_date,
  user_uid
}) => {
  return actionFactory(async () => {
    const userPage = await actionPromisify(userProvider.list)({
      user_uid
    })

    if (!userPage || !userPage.total) {
      triggerValidationError('The user was not found')
    }

    const fPetPage = await petRepository.find({
      id,
      user_profile_id: userPage.collection[0].id
    })

    if (!fPetPage || !fPetPage.total) {
      triggerValidationError('The pet profile was not found')
    }

    const pet = fPetPage.collection[0]

    const savedPet = await petRepository.update({
      id,
      name,
      desc,
      pet_type,
      pet_state: COMMITED_PET_STATE,
      coords: [lat, lon],
      notification_date
    })

    if (pet.pet_type !== pet_type) {
      let imageFile = null

      try {
        imageFile = await imageFileRepository.find({
          id: pet.image_file_id
        })
        petClassifierProvider.markToRetrain({
          pet_type,
          image_url: imageFile.filename
        })
      } catch (err) {
        console.error(`Couldn't be send to retrain: { petType: ${pet_type}, image_url: ${imageFile ? imageFile.filename : ''} }`)
      }
    }

    return normalizePet(imageFileRepository)(savedPet)
  })
}
