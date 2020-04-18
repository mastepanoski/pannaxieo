'use strict'

const path = require('path')
const fs = require('fs-extra')
const faker = require('faker')

const config = require('@quickwire/apiserver/config')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/UserProfileRepository')
const ImageFileRepository = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/ImageFileRepository')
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
  CONNECTING_PET_STATE,
  LOSTPET_PROF_TYPE
} = require('../../infrastructure/constants')

const generatePetConnections = require('../generatePetConnections')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

const fakeNearCoordinate = ({
  lat,
  lon,
  maxDistance = 10000
}) => {
  const TH = Math.PI * 50 / 180 // Must convert Bearing in degrees to radians
  const EARTH_RADIUS = 6378 * 1000
  const distance = maxDistance - (10 * faker.random.number({ min: 0, max: 50 }))

  lat = parseFloat(lat)
  lon = parseFloat(lon)

  return [
    Math.asin(Math.sin(lat) * Math.cos(distance / EARTH_RADIUS) + Math.cos(lat) * Math.sin(distance / EARTH_RADIUS) * Math.cos(TH)),
    lon + Math.atan2(Math.sin(TH) * Math.sin(distance / EARTH_RADIUS) * Math.cos(lat), Math.cos(distance / EARTH_RADIUS) - Math.sin(lat) * Math.sin(lat))
  ]
}

describe('Testing generatePetConnections', () => {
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

    expect(pageAfter.total).toBeLessThan(pageBefore.total)
    expect(pageAfterC.total).toBeGreaterThan(0)
  })

  afterAll(async () => {
    try {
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
