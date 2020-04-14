'use strict'

const path = require('path')
const fs = require('fs-extra')

const config = require('@quickwire/apiserver/config')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/UserProfileRepository')
const ImageFileRepository = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/ImageFileRepository')
const PetsRepository = require('../../infrastructure/repositories/PetsRepository')

const {
  SAMPLE_USER_PROFILES,
  generatePets
} = require('../../infrastructure/repositories/__fixtures__/pets.fixtures')
const {
  SAMPLE_IMAGE_FILES
} = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

const {
  PROFILED_PET_STATE,
  CONNECTING_PET_STATE
} = require('../../infrastructure/constants')

const generatePetConnections = require('../generatePetConnections')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing generatePetConnections', () => {
  let petRepository = null
  let userProfileRepository = null
  let imageFileRepository = null
  let createdPets = []
  let createdProfiles = []
  let createdImgFiles = []

  beforeAll(async () => {
    userProfileRepository = UserProfileRepository.build({
      globalConfig: config
    })
    imageFileRepository = ImageFileRepository.build({
      globalConfig: config
    })
    petRepository = PetsRepository.build({
      globalConfig: config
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
      } = await petRepository.create({
        ...currentPet,
        pet_state: PROFILED_PET_STATE
      })

      createdPets.push({
        ...cPet,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }
  })

  it('It should send profiles to generate connections to the taskprocessor', async () => {
    const taskProcessor = {
      calculateFeatureGroupScore: ({
        main_profile_id: mainProfileId,
        links
      }) => {
        expect(mainProfileId).not.toBeNull()
        expect(links).not.toBeNull()
        expect(Array.isArray(links)).toBeTruthy()
        expect(links.length).toBeGreaterThan(0)
      }
    }

    const pageBefore = await petRepository.find({
      pet_state: PROFILED_PET_STATE,
      limit: 1,
      page: 1
    })

    expect(pageBefore.total).toBeGreaterThan(0)

    const mGPCTask = generatePetConnections({
      ...config,
      taskProcessor
    })

    expect(mGPCTask).toHaveProperty('label')
    expect(mGPCTask).toHaveProperty('cronTime')
    expect(mGPCTask).toHaveProperty('execute')

    const result = await mGPCTask.execute()

    expect(result).toEqual({
      result: true
    })

    const pageAfter = await petRepository.find({
      pet_state: PROFILED_PET_STATE,
      limit: 1,
      page: 1
    })

    const pageAfterC = await petRepository.find({
      pet_state: CONNECTING_PET_STATE,
      limit: 1,
      page: 1
    })

    // expect(pageAfter.total).toEqual(pageBefore.total >= 10 ? (pageBefore.total - 10) : 0)
    // expect(pageAfterC.total).toBeGreaterThanOrEqual(10)
  })

  afterAll(async () => {
    try {
      await Promise.all(createdPets.map(({
        id
      }) => petRepository.remove({
        id
      })))
      await Promise.all(createdImgFiles.map(({
        id
      }) => imageFileRepository.remove({
        id
      })))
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
