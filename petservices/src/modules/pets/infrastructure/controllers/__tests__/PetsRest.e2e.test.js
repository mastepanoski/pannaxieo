'use strict'

const mockAxios = require('axios')
const faker = require('faker')
const moment = require('moment')
const path = require('path')
const fs = require('fs-extra')

const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')
const config = require('@quickwire/apiserver/config')
const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')

const {
  DRAFTED_PET_STATE,
  COMMITED_PET_STATE,
  VALID_PET_PROFILE_TYPES
} = require('../../constants')

const {
  SAMPLE_IMAGE_FILES
} = require('../__fixtures__/imageFiles.fixtures')

/* global beforeAll */
/* global describe */
/* global expect */
/* global it */
/* global jasmine */
/* global afterAll */
/* global jest */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

jest.mock('axios')

describe('Testing PetRestController End-to-End', () => {
  let requestServer = null
  const pets = []

  beforeAll(async () => {
    requestServer = await buildRequestServer()
  })

  it('It should precommit a pet profile through the endpoint: /pets/{profileType} [POST]', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const body = {
      user_profile_id: faker.random.uuid()
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf('cat') >= 0 ? 'cat' : 'dog'

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const response1 = await requestServer.doPOST({
      endpoint: `/pets/${profileType}`,
      body,
      files
    })

    const savedPetProfile = response1.result

    const expectedFields = {
      id: null,
      coords: null,
      pet_type: petType,
      profile_type: profileType,
      name: null,
      desc: null,
      pet_state: DRAFTED_PET_STATE,
      user_profile: {
        id: body.user_profile_id
      },
      image_file: null,
      notification_date: moment.utc().toDate(),
      created_at: null,
      updated_at: null
    }

    Object.keys(expectedFields).forEach(key => {
      expect(savedPetProfile).toHaveProperty(key)
    })

    expect(savedPetProfile).toHaveProperty('pet_type', expectedFields.pet_type)
    expect(savedPetProfile).toHaveProperty('profile_type', expectedFields.profile_type)
    expect(savedPetProfile).toHaveProperty('pet_state', expectedFields.pet_state)
    expect(savedPetProfile).toHaveProperty('name', expectedFields.name)
    expect(savedPetProfile).toHaveProperty('desc', expectedFields.desc)
    expect(fs.existsSync(path.join(config.uploadDir, path.basename(savedPetProfile.image_file)))).toBeTruthy()

    pets.push(savedPetProfile)
  })

  it('It should commit a pet profile through the endpoint: /pets/{profileType}/{id} [PUT]', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const body = {
      user_profile_id: faker.random.uuid()
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf('cat') >= 0 ? 'cat' : 'dog'

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const responsePrecommit = await requestServer.doPOST({
      endpoint: `/pets/${profileType}`,
      body,
      files
    })

    const savedPetProfile = responsePrecommit.result

    pets.push(savedPetProfile)

    const commitedBody = {
      coords: [faker.address.latitude(), faker.address.longitude()],
      pet_type: savedPetProfile.pet_type,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: savedPetProfile.user_profile.id,
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${profileType}/${savedPetProfile.id}`,
      body: commitedBody
    })

    const committedPetProfile = responseCommit.result

    expect(committedPetProfile).toHaveProperty('id', savedPetProfile.id)
    expect(committedPetProfile).toHaveProperty('pet_type', savedPetProfile.pet_type)
    expect(committedPetProfile).toHaveProperty('profile_type', savedPetProfile.profile_type)
    expect(committedPetProfile).toHaveProperty('pet_state', COMMITED_PET_STATE)
    expect(committedPetProfile).toHaveProperty('name', commitedBody.name)
    expect(committedPetProfile).toHaveProperty('desc', commitedBody.desc)
    expect(moment.utc(committedPetProfile.notification_date).diff(moment.utc(commitedBody.notification_date), 'minutes')).toEqual(0)
    expect(committedPetProfile).toHaveProperty('created_at')
    expect(committedPetProfile).toHaveProperty('updated_at')
    expect(fs.existsSync(path.join(config.uploadDir, path.basename(committedPetProfile.image_file)))).toBeTruthy()
  })

  afterAll(async () => {
    // Remove only added pets, because the database is restarted before each test round.
    try {
      const petsProvider = requestServer.getContext().getDependency('PetsProvider')

      for (const pet of pets) {
        await actionPromisify(petsProvider.remove)({
          id: pet.id
        })
      }
    } catch (err) {
      console.error(err)
    }
  })
})
