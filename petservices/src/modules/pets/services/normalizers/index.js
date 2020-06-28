'use strict'

const {
  LOSTPET_PROF_TYPE
} = require('../../infrastructure/constants')

const normalizeConn = ({
  /* eslint camelcase: off */
  lost_pet_id,
  found_pet_id,
  c_state,
  distance,
  created_at,
  updated_at
}) => ({
  lost_pet_id,
  found_pet_id,
  c_state,
  distance,
  created_at,
  updated_at
})

const normalizePet = imageFileRepository => async ({
  /* eslint camelcase: off */
  image_file_id,
  user_profile_id,
  userProfile,
  ...pet
}) => {
  let imageFile = null

  if (image_file_id) {
    const imageFilePage = await imageFileRepository.find({
      id: image_file_id
    })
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

module.exports = {
  normalizeConn,
  normalizePet,
  normalizeCandidatePet: (imageFileRepository, connections) => {
    const fnPet = normalizePet(imageFileRepository)

    return async pet => {
      const nPet = await fnPet(pet)
      const currentKey = `${nPet.profile_type === LOSTPET_PROF_TYPE ? 'lost' : 'found'}_pet_id`
      const otherKey = `${nPet.profile_type === LOSTPET_PROF_TYPE ? 'found' : 'lost'}_pet_id`

      const currentConn = connections.find(item => item[currentKey] === nPet.id)
      const res = normalizeConn(currentConn)
      delete res[otherKey]
      delete res[currentKey]

      return {
        pet: nPet,
        ...res
      }
    }
  }
}
