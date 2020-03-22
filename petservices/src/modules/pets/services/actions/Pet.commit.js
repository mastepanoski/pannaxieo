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
  id,
  name,
  desc,
  pet_type: petType,
  profile_type: profileType,
  lat,
  lon,
  notification_date: notificationDate,
  user_profile_id: userProfileId
}) => {
  return actionFactory(async () => {
    const userPage = await actionPromisify(userProvider.list)({
      user_profile_id: userProfileId
    })

    if (!userProfileId || !userPage || !userPage.total) {
      triggerValidationError('The user was not found')
    }

    const fPetPage = await petRepository.find({
      id,
      profile_type: profileType,
      user_profile_id: userProfileId
    })

    if (!fPetPage || !fPetPage.total) {
      triggerValidationError('The pet profile was not found')
    }

    const pet = fPetPage.collection[0]

    const savedPet = await petRepository.update({
      id,
      name,
      desc,
      pet_type: petType,
      pet_state: COMMITED_PET_STATE,
      coords: [lat, lon],
      notification_date: notificationDate
    })

    if (pet.pet_type !== petType) {
      let imageFile = null

      try {
        imageFile = await imageFileRepository.find({
          id: pet.image_file_id
        })
        petClassifierProvider.markToRetrain({
          pet_type: petType,
          image_url: imageFile.filename
        })
      } catch (err) {
        console.error(`Couldn't be send to retrain: { petType: ${petType}, image_url: ${imageFile ? imageFile.filename : ''} }`)
      }
    }

    return normalizePet(imageFileRepository)(savedPet)
  })
}
