'use strict'

const faker = require('faker')

function generateUserProfile (userUid) {
  return {
    id: faker.random.uuid(),
    name: faker.name.firstName() + ', ' + faker.name.lastName(),
    user_uid: userUid,
    address: faker.address.streetAddress(),
    phone: faker.phone.phoneNumber(),
    suspended: Boolean(faker.random.number() % 3),
    created_at: faker.date.past(),
    updated_at: faker.date.recent()
  }
}
function generateUserProfiles ({ total = 10 } = {}) {
  const users = []

  for (let idx = 0; idx < total; idx++) {
    users.push(generateUserProfile(faker.random.uuid()))
  }

  return users
}

const SAMPLE_USER_PROFILES = generateUserProfiles({ total: 50 })

module.exports = {
  SAMPLE_USER_PROFILES,
  generateUserProfiles,
  generateUserProfile
}
