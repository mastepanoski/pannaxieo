'use strict'

const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const checkDependencies = require('@quickwire/moduledef/checkDependency')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

const {
  COMMITED_PET_STATE
} = require('../infrastructure/constants')

const normalizePet = imageFileRepository => async ({
  /* eslint camelcase: off */
  image_file_id,
  user_profile_id,
  userProfile,
  ...pet
}) => {
  let imageFile = null

  if (image_file_id) {
    const imageFilePage = await imageFileRepository.find({ id: image_file_id })
    imageFile = imageFilePage.total ? imageFilePage.collection[0].filename : null
  }

  return {
    ...pet,
    user_profile: userProfile ? {
      id: userProfile.id,
      name: userProfile.name,
      phone: userProfile.phone,
      user_uid: userProfile.user_uid,
      address: userProfile.address
    } : null,
    image_file: imageFile
  }
}

const precommit = ({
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
    const userPage = await actionPromisify(userProvider.list)({ id: userProfileId })

    if (!userPage || !userPage.total) {
      triggerValidationError('The user was not found')
    }

    const savedImage = await imageFileRepository.create({
      dataStream: stream,
      filename
    })
    const petType = await actionPromisify(petClassifierProvider.classify)(savedImage.filename)

    const result = {
      pet_type: petType.label,
      profile_type: profileType,
      image_file_id: savedImage.id,
      user_profile_id: userPage.collection[0].id
    }

    let savedPet = await petRepository.create(result)
    savedPet = await normalizePet(imageFileRepository)(savedPet)

    console.log('out ' + JSON.stringify({
      ...savedPet,
      score: petType.score
    }))
    return {
      ...savedPet,
      score: petType.score
    }
  })
}

const commit = ({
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

const list = ({
  petRepository,
  userProvider,
  imageFileRepository
}) => ({
  id = null,
  pet_type = null,
  profile_type = null,
  pet_state = null,
  user_uid = null,
  user_profile_id = null,
  page = 1,
  limit = 10
}) => {
  return actionFactory(async () => {
    if (user_uid && !user_profile_id) {
      const userPage = await actionPromisify(userProvider.list)({
        user_uid
      })

      if (!userPage || !userPage.total) {
        return {
          total: 0,
          page,
          limit,
          collection: []
        }
      }

      user_profile_id = userPage.collection[0].id
    }

    let petPage = await petRepository.find({
      id,
      pet_type,
      profile_type,
      pet_state,
      user_profile_id,
      page,
      limit
    })

    if (petPage.total) {
      petPage = {
        ...petPage,
        collection: await Promise.all(petPage.collection.map(normalizePet(imageFileRepository)))
      }
    }

    return petPage
  })
}

module.exports = function ({
  petRepository,
  imageFileRepository,
  petClassifierProvider,
  userProvider
}) {
  checkDependencies({
    userProvider,
    petClassifierProvider,
    petRepository,
    imageFileRepository
  })

  return {
    precommit: precommit({
      userProvider,
      petRepository,
      petClassifierProvider,
      imageFileRepository
    }),
    commit: commit({
      petClassifierProvider,
      petRepository,
      userProvider,
      imageFileRepository
    }),
    list: list({
      petRepository,
      userProvider,
      imageFileRepository
    })
  }
}
