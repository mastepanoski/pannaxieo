'use strict'

const {
  generateUserProfiles,
  generateUserProfile
} = require('../../repositories/__fixtures__/userProfiles.fixtures')
const UserProfileRepository = require('../../repositories/UserProfileRepository')
const TOTAL_GENERATED = 100

module.exports = function (context) {
  const userProfileRepository = UserProfileRepository.build(context)
  const users = generateUserProfiles({
    total: TOTAL_GENERATED
  })

  async function setup () {
    for (const user of users) {
      await userProfileRepository.create(user)
    }

    return users
  }

  async function tearDown () {
    for (const user of users) {
      await userProfileRepository.remove(user)
    }
  }

  return Object.freeze({
    TOTAL_GENERATED,
    setup,
    tearDown,
    generateSampleUserProfile: generateUserProfile
  })
}
