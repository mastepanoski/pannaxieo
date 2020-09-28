'use strict'

const path = require('path')
const fs = require('fs-extra')
const faker = require('faker')

const config = require('@quickwire/apiserver/config')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/UserProfileRepository')
const ImageFileRepository = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/ImageFileRepository')
const {
  fakeNearCoordinate
} = require('@naxieo_petservices/src/lib/utils/extraFakers')

const PetsRepository = require('../../infrastructure/repositories/PetsRepository')
const PetConnsRepository = require('../../infrastructure/repositories/PetConnsRepository')

const {
  SAMPLE_USER_PROFILES,
  generatePets
} = require('../../infrastructure/repositories/__fixtures__/pets.fixtures')
const {
  SAMPLE_IMAGE_FILES
} = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

const {
  PROFILED_PET_STATE,
  BUILT_PET_CONN_STATE,
  CONNECTING_PET_STATE,
  CONNECTED_PET_STATE,
  LOSTPET_PROF_TYPE,
  DRAFTED_PET_CONN_STATE
} = require('../../infrastructure/constants')

const {
  COMMIT_COMPARED_PROFILES_EVENT
} = require('@quickwire/constants')

const generatePetConnections = require('../../tasks/generatePetConnections')
const commitPetConnections = require('../commitPetConnections')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing commitPetConnection', () => {
  let petRepository = null
  let petConnRepository = null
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
    petConnRepository = PetConnsRepository.build({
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

    const startCoords = [
      faker.address.latitude(),
      faker.address.longitude()
    ]

    const pets = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })

    for (let idx = 0; idx < pets.length; idx++) {
      const alteredData = {
        pet_state: PROFILED_PET_STATE,
        coords: fakeNearCoordinate({
          lat: startCoords[0],
          lon: startCoords[1]
        })
      }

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
        ...alteredData
      })

      createdPets.push({
        ...cPet,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }
  })

  it('It should commit the pets in a connecting state', async () => {
    const taskProcessor = {
      calculateFeatureGroupScore: async ({
        main_profile_id: mainProfileId,
        main_profile_type: mainProfileType,
        links
      }) => {
        expect(mainProfileId).not.toBeNull()
        expect(mainProfileType).not.toBeNull()
        expect(links).not.toBeNull()
        expect(Array.isArray(links)).toBeTruthy()
        expect(links.length).toBeGreaterThan(0)
      }
    }

    await petRepository.find({
      pet_state: PROFILED_PET_STATE,
      limit: 1,
      offset: 0
    })

    const mGPCTask = generatePetConnections({
      ...config,
      taskProcessor
    })

    await mGPCTask.execute()

    const pageBefore = await petRepository.find({
      pet_state: CONNECTING_PET_STATE,
      limit: 1,
      offset: 0
    })

    expect(pageBefore.total).toBeGreaterThan(0)

    const cPCTask = commitPetConnections(config)

    expect(cPCTask).toHaveProperty('taskType', COMMIT_COMPARED_PROFILES_EVENT)
    expect(cPCTask).toHaveProperty('execute')

    const currentPet = pageBefore.collection[0]
    const currentIdAttr = (currentPet.profile_type === LOSTPET_PROF_TYPE ? 'lost' : 'found') + '_pet_id'
    const relatedIdAttr = (currentPet.profile_type === LOSTPET_PROF_TYPE ? 'found' : 'lost') + '_pet_id'

    const pageRelatedConn = await petConnRepository.find({
      [currentIdAttr]: currentPet.id,
      c_state: DRAFTED_PET_CONN_STATE,
      limit: 1000,
      offset: 0
    })

    const result = await cPCTask.execute({
      main_profile_id: currentPet.id,
      linkScores: pageRelatedConn.collection.map(conn => ({
        profile_id: conn[relatedIdAttr],
        score: faker.random.number({
          min: 0,
          max: 70
        }) / 100
      }))
    })

    expect(result).toEqual({
      result: true
    })

    const pageAfter = await petRepository.find({
      pet_state: CONNECTED_PET_STATE,
      id: currentPet.id,
      limit: 1,
      offset: 0
    })

    const pageRelatedConnAfter = await petConnRepository.find({
      [currentIdAttr]: currentPet.id,
      limit: 1000,
      offset: 0
    })

    expect(pageAfter.total).toEqual(1)
    expect(pageRelatedConnAfter.total).toBeGreaterThanOrEqual(0)

    for (const item of pageRelatedConnAfter.collection) {
      expect(item).toHaveProperty('c_state', BUILT_PET_CONN_STATE)
    }
  })

  afterAll(async () => {
    try {
      // Wait to avoid deadlocks
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Now start to remove
      await Promise.all(createdPets.map(async ({
        id,
        profile_type: profileType
      }) => {
        await petConnRepository.remove({
          [(profileType === LOSTPET_PROF_TYPE ? 'lost' : 'found') + '_pet_id']: id
        })
        await petRepository.remove({ id })
      }))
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
