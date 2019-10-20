'use strict'

const {
  generateUserProfiles
  // generateUserProfile
} = require('@naxieo_pet_mods/userprofiles/repositories/__fixtures__/userProfiles.fixtures')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/repositories/UserProfileRepository')

const {
  generatePets
} = require('@naxieo_pet_mods/pets/repositories/__fixtures__/pets.fixtures')
const PetsRepository = require('@naxieo_pet_mods/pets/repositories/PetsRepository')

module.exports = function (context) {
  const userProfileRepository = UserProfileRepository.build(context)
  const petRepository = PetsRepository.build(context)

  const users = generateUserProfiles({
    total: 10
  })
  const savedUsers = []
  const savedPets = []

  async function setup () {
    for (const user of users) {
      const savedUser = await userProfileRepository.create(user)
      savedUsers.push(savedUser)
      savedPets.push(await petRepository.create(generatePets(savedUser)))
    }

    return {
      savedUsers,
      savedPets
    }
  }

  async function tearDown () {
    for (const user of savedUsers) {
      await userProfileRepository.remove(user)
    }
  }

  return Object.freeze({
    setup,
    tearDown
  })
}
