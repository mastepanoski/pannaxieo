'use strict'

'use strict'

const faker = require('faker')
const {
  DRAFTED_PET_STATE,
  VALID_PET_PROFILE_TYPES
} = require('../../constants')

function generateUserProfiles ({
  total = 3
} = {}) {
  const users = []

  for (let idx = 0; idx <= total; idx++) {
    users.push({
      id: faker.random.uuid(),
      name: `TEST-USR-PET-${idx}`,
      user_uid: `test-usr-pet-uid-${idx}`,
      address: faker.address.streetAddress(),
      phone: faker.phone.phoneNumber(),
      suspended: Boolean(faker.random.number() % 3),
      created_at: faker.date.past(),
      updated_at: faker.date.recent()
    })
  }

  return users
}

const SAMPLE_USER_PROFILES = generateUserProfiles()

function generatePets ({
  imageFiles,
  userProfiles
}) {
  const pets = []

  for (let idx = 0; idx < imageFiles.length; idx++) {
    pets.push({
      id: faker.random.uuid(),
      pet_type: imageFiles[idx].filename.toLowerCase().indexOf('dog') >= 0 ? 'dog' : 'cat',
      profile_type: VALID_PET_PROFILE_TYPES[faker.random.number({
        min: 0,
        max: VALID_PET_PROFILE_TYPES.length - 1
      })],
      name: faker.name.firstName(),
      desc: faker.lorem.paragraph(),
      coords: [parseFloat(faker.address.latitude()), parseFloat(faker.address.longitude())],
      pet_state: DRAFTED_PET_STATE,
      image_file_id: imageFiles[idx].id,
      user_profile_id: userProfiles[faker.random.number({
        min: 0,
        max: userProfiles.length - 1
      })].id,
      notification_date: faker.date.recent()
    })
  }

  return pets
}

module.exports = {
  SAMPLE_USER_PROFILES,
  generatePets
}
