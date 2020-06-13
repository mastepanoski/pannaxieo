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
  PROFILING_PET_STATE,
  PROFILED_PET_STATE,
  FEATURING_OK
} = require('../../infrastructure/constants')

const {
  COMMIT_FEATURED_PROFILE_EVENT
} = require('@quickwire/constants')

const commitFeaturedProfiles = require('../commitFeaturedProfiles')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing makeFeatureProfile', () => {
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
        pet_state: PROFILING_PET_STATE
      })

      createdPets.push({
        ...cPet,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }
  })

  it('It should register a profiled pet', async () => {
    const pageBefore = await petRepository.find({
      pet_state: PROFILING_PET_STATE,
      limit: 1,
      offset: 0
    })

    expect(pageBefore.total).toBeGreaterThan(0)

    const cFPTask = commitFeaturedProfiles(config)

    expect(cFPTask).toHaveProperty('taskType', COMMIT_FEATURED_PROFILE_EVENT)
    expect(cFPTask).toHaveProperty('execute')

    const result = await cFPTask.execute({
      profile_id: pageBefore.collection[0].id,
      op_status: FEATURING_OK
    })

    expect(result).toEqual({ result: true })

    const pageAfter = await petRepository.find({
      pet_state: PROFILED_PET_STATE,
      id: pageBefore.collection[0].id,
      limit: 1,
      offset: 0
    })

    const pageAfterC = await petRepository.find({
      pet_state: PROFILING_PET_STATE,
      limit: 1,
      offset: 0
    })

    expect(pageAfter.total).toEqual(1)
    expect(pageAfterC).toHaveProperty('total', pageBefore.total - 1)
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
