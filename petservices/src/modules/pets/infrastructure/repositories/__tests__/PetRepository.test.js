'use strict'

/**
 * THIS TEST PERFORMES EACH TASK IN A TEST DB,
 * SO WE CAN BE SURE THAT EVERYTHING WILL WORK AS
 * EXPECTED AND THAT EACH TASK RETURNS IN A
 * REASONABLE TIME.
 *
 * SO AVOID TO MOCKUP ENTITIES HERE!
 */

const faker = require('faker')
const path = require('path')
const fs = require('fs-extra')
const config = require('../../../../../infrastructure/apiserver/config')
const UserProfileRepository = require('../../../../userprofiles/infrastructure/repositories/UserProfileRepository')
const ImageFileRepository = require('../../../../imagefiles/infrastructure/repositories/ImageFileRepository')
const PetRepository = require('../PetRepository')
const paginator = require('../../../../../infrastructure/datasources/paginatorUtility')
const {
  SAMPLE_USER_PROFILES,
  generatePets
} = require('../__fixtures__/pets.fixtures')
const {
  SAMPLE_IMAGE_FILES
} = require('../../../../imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing PetsRepository', () => {
  let petRepository = null
  let userProfileRepository = null
  let imageFileRepository = null
  let createdPets = []
  let createdProfiles = []
  let createdImgFiles = []

  beforeAll(async () => {
    userProfileRepository = userProfileRepository.build({
      config
    })
    imageFileRepository = ImageFileRepository.build({
      config
    })
    petRepository = petRepository.build({
      config
    })

    await Promise.all(SAMPLE_USER_PROFILES.map(async userProfile => {
      const savedProfile = await userProfileRepository.create(userProfile)
      createdProfiles.push(savedProfile)
    }))
    await Promise.all(SAMPLE_IMAGE_FILES.map(async sampleFile => {
      const dataStream = fs.createReadStream(path.resolve(sampleFile.filename))

      const savedImgFile = await imageFileRepository.create({
        dataStream,
        filename: path.basename(sampleFile.filename)
      })

      createdImgFiles.push(savedImgFile)
    }))
  })

  it('It should create pets and it should find them', async () => {
    const pets = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })
    for (let idx = 0; idx < pets.length; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...currentPet
      } = pets[idx]

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: savedDate,
        updated_at: updatedDate,
        ...cPet
      } = await petRepository.create(currentPet)

      expect(cPet).toHavePropery('id', pets[idx])
      expect(cPet).toHavePropery('userProfile.id', pets[idx].user_profile_id)
      expect(cPet).toHaveProperty('image_file_id', pets[idx].image_file_id)
      expect(cPet).toHaveProperty('profile_type', pets[idx].profile_type)
      expect(savedDate).not.toBeNull()
      expect(updatedDate).not.toBeNull()

      createdPets.push({
        ...cPet,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }

    for (const cPet of createdPets) {
      const page = await petRepository.find({
        id: cPet.id,
        limit: 1
      })

      expect(page).toHaveProperty('total', 1)
      expect(page).toHaveProperty('page', 1)
      expect(page).toHaveProperty('limit', 1)

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        ...foundPet
      } = page.collection[0]
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...onlyData
      } = cPet
      expect(foundPet).toEqual(onlyData)
    }
  })

  afterAll(async () => {
    try {
      await Promise.all(createdProfiles.map(({
        id
      }) => userProfileRepository.remove({
        id
      })))
      createdPets = null
      createdImgFiles = null
      createdProfiles = null
      userProfileRepository = null
      imageFileRepository = null
      petRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
