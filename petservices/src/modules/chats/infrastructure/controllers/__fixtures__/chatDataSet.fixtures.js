'use strict'

const {
  generateUserProfiles
  // generateUserProfile
} = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/__fixtures__/userProfiles.fixtures')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/UserProfileRepository')

const {
  generatePets
} = require('@naxieo_pet_mods/pets/infrastructure/repositories/__fixtures__/pets.fixtures')
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')

const {
  SAMPLE_IMAGE_FILES
} = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

module.exports = function (context) {
  const userProfileRepository = UserProfileRepository.build(context)
  const petRepository = PetsRepository.build(context)

  const users = generateUserProfiles({
    total: 10
  })
  const savedUsers = []
  const savedPets = []

  async function setup () {
    let i = 0
    for (const user of users) {
      const savedUser = await userProfileRepository.create(user)
      savedUsers.push(savedUser)
      const pet = generatePets({
        imageFiles: [SAMPLE_IMAGE_FILES[i]],
        userProfiles: [savedUser]
      })
      i++
      savedPets.push(await petRepository.create(pet[0]))
    }

    return {
      savedUsers,
      savedPets
    }
  }

  async function tearDown () {
    /* for (const user of savedUsers) {
      await userProfileRepository.remove(user)
    } */
  }

  return Object.freeze({
    setup,
    tearDown
  })
}
