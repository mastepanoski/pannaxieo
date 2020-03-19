'use strict'

const mockAxios = require('axios')
const faker = require('faker')
const {
  DRAFTED_PET_STATE,
  VALID_PET_PROFILE_TYPES
} = require('../../constants')

// const config = require('@quickwire/apiserver/config')
const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')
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
  // const pets = []

  beforeAll(async () => {
    requestServer = await buildRequestServer()
  })

  it('It should precommit a pet profile through the endpoint: /pets/{petType} [POST]', async () => {
    console.warn('Implementar tests de PetsServices!!!!')
    expect(true).toEqual(true)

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

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: 'cat',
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
      pet_type: files.file[0].indexOf('cat') >= 0 ? 'cat' : 'dog',
      profile_type: profileType,
      name: null,
      desc: null,
      pet_state: DRAFTED_PET_STATE,
      user_profile: {
        id: body.user_profile_id
      },
      image_file: null,
      notification_date: null,
      created_at: null,
      updated_at: null
    }

    Object.keys(expectedFields).forEach(key => {
      expect(savedPetProfile).toHaveProperty(key)
    })

    /* const body = {

    }

    const response1 = await requestServer.doPOST({
      endpoint: '/userprofiles/adminusers',
      body
    })

    expect(response1.result).toHaveProperty('id')
    expect(response1.result).toHaveProperty('global_user_id')

    Object.keys(body).forEach(key => {
      expect(response1.result).toHaveProperty(key, body[key])
    }) */
  })

  afterAll(async () => {

  })
})
