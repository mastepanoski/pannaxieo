'use strict'

const faker = require('faker')

function generateUserProfiles ({ total = 10 } = {}) {
  const users = []

  for (let idx = 0; idx <= total; idx++) {
    users.push({
      id: faker.random.uuid(),
      name: `TEST-USER-${idx}`,
      user_uid: `test-user-uid-${idx}`,
      address: faker.address.streetAddress(),
      phone: faker.phone.phoneNumber(),
      suspended: Boolean(faker.random.number() % 3),
      created_at: faker.date.past(),
      updated_at: faker.date.recent()
    })
  }

  return users
}

const SAMPLE_USER_PROFILES = generateUserProfiles({ total: 50 })

module.exports = {
  SAMPLE_USER_PROFILES,
  generateUserProfiles
}
