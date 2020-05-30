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
  generateUserProfile
} = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/__fixtures__/userProfiles.fixtures')

const {
  DOG_PET_TYPE,
  CAT_PET_TYPE,
  DRAFTED_PET_STATE,
  COMMITTED_PET_STATE,
  VALID_PET_PROFILE_TYPES,
  LOSTPET_PROF_TYPE,
  FOUNDPET_PROF_TYPE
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
  const extraUsers = []

  beforeAll(async () => {
    requestServer = await buildRequestServer()

    for (let i = 0; i <= 4; i++) {
      const {
        /* eslint camelcase: off */
        id,
        created_at,
        updated_at,
        suspended,
        ...body
      } = generateUserProfile(faker.random.uuid())

      const responseCreate = await requestServer.doPOST({
        endpoint: '/userprofiles',
        body
      })

      const user = responseCreate.result

      extraUsers.push(user)
    }
  })

  it('It should precommit a pet profile through the endpoint: /pets/{profileType}/users/{userProfileId} [POST]', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const body = {
      user_profile_id: extraUsers[faker.random.number({
        min: 0,
        max: extraUsers.length - 1
      })].id
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const response1 = await requestServer.doPOST({
      endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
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
      user_profile_id: extraUsers[faker.random.number({
        min: 0,
        max: extraUsers.length - 1
      })].id
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const responsePrecommit = await requestServer.doPOST({
      endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
      files
    })

    const savedPetProfile = responsePrecommit.result

    pets.push(savedPetProfile)

    const committedBody = {
      coords: [faker.address.latitude(), faker.address.longitude()],
      pet_type: savedPetProfile.pet_type,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: savedPetProfile.user_profile.id,
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${profileType}/${savedPetProfile.id}`,
      body: committedBody
    })

    const committedPetProfile = responseCommit.result

    expect(committedPetProfile).toHaveProperty('id', savedPetProfile.id)
    expect(committedPetProfile).toHaveProperty('pet_type', savedPetProfile.pet_type)
    expect(committedPetProfile).toHaveProperty('profile_type', savedPetProfile.profile_type)
    expect(committedPetProfile).toHaveProperty('pet_state', COMMITTED_PET_STATE)
    expect(committedPetProfile).toHaveProperty('name', committedBody.name)
    expect(committedPetProfile).toHaveProperty('desc', committedBody.desc)
    expect(moment.utc(committedPetProfile.notification_date).diff(moment.utc(committedBody.notification_date), 'minutes')).toEqual(0)
    expect(committedPetProfile).toHaveProperty('created_at')
    expect(committedPetProfile).toHaveProperty('updated_at')
    expect(fs.existsSync(path.join(config.uploadDir, path.basename(committedPetProfile.image_file)))).toBeTruthy()
  })

  it('It should get a list of pet profile through the endpoint: /pets [GET]', async () => {
    for (let i = 0; i <= 30; i++) {
      const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
        min: 0,
        max: VALID_PET_PROFILE_TYPES.length - 1
      })]

      const body = {
        user_profile_id: extraUsers[faker.random.number({
          min: 0,
          max: extraUsers.length - 1
        })].id
      }

      const file = SAMPLE_IMAGE_FILES[faker.random.number({
        min: 0,
        max: SAMPLE_IMAGE_FILES.length - 1
      })]

      const files = {
        file: file.filename
      }

      const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

      mockAxios.mockImplementationOnce(() => Promise.resolve({
        data: {
          label: petType,
          score: 0.5
        }
      }))

      const responsePrecommit = await requestServer.doPOST({
        endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
        files
      })

      const savedPetProfile = responsePrecommit.result

      pets.push(savedPetProfile)
    }

    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const responsePage1 = await requestServer.doGET({
      endpoint: `/pets/${profileType}?page=1&limit=2`
    })

    const page1 = responsePage1.result

    expect(page1).toHaveProperty('total')
    expect(page1).toHaveProperty('collection')
    expect(page1).toHaveProperty('page', 1)
    expect(page1).toHaveProperty('limit', 2)
    expect(page1.collection.length).toEqual(2)

    for (const item of page1.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type')
      expect(item).toHaveProperty('profile_type', profileType)
      expect(item).toHaveProperty('pet_state')
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
    }

    const responsePage2 = await requestServer.doGET({
      endpoint: `/pets/${profileType}?page=2&limit=2`
    })

    const page2 = responsePage2.result

    expect(page2).toHaveProperty('total', page1.total)
    expect(page2).toHaveProperty('collection')
    expect(page2).toHaveProperty('page', 2)
    expect(page2).toHaveProperty('limit', 2)
    expect(page2.collection.length).toEqual(2)

    for (const item of page2.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type')
      expect(item).toHaveProperty('profile_type', profileType)
      expect(item).toHaveProperty('pet_state')
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
      expect(page1.collection.findIndex(({ id }) => id === item.id)).toBeLessThan(0)
    }
  })

  it('It should get a list of pet profile by pet_type', async () => {
    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${LOSTPET_PROF_TYPE}?page=1&limit=20&pet_type=${DOG_PET_TYPE}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total')
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)

    for (const item of page.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type', DOG_PET_TYPE)
      expect(item).toHaveProperty('profile_type', LOSTPET_PROF_TYPE)
      expect(item).toHaveProperty('pet_state')
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
    }
  })

  it('It should get a list of pet profile by pet_state', async () => {
    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${LOSTPET_PROF_TYPE}?page=1&limit=20&pet_type=${DOG_PET_TYPE}&pet_state=${DRAFTED_PET_STATE}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total')
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)

    for (const item of page.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type', DOG_PET_TYPE)
      expect(item).toHaveProperty('profile_type', LOSTPET_PROF_TYPE)
      expect(item).toHaveProperty('pet_state', DRAFTED_PET_STATE)
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
    }
  })

  it('It should get a list of pet profile by user_profile_id', async () => {
    const selectedPet = pets[pets.length - 1]

    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${selectedPet.profile_type}?page=1&limit=20&user_profile_id=${selectedPet.user_profile.id}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total')
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)

    for (const item of page.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type')
      expect(item).toHaveProperty('profile_type', selectedPet.profile_type)
      expect(item).toHaveProperty('pet_state')
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item.user_profile).toHaveProperty('id', selectedPet.user_profile.id)
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
    }
  })

  it('It should get a list of pet profile by user_uid', async () => {
    const selectedPet = pets[pets.length - 1]

    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${selectedPet.profile_type}?page=1&limit=20&user_uid=${selectedPet.user_profile.user_uid}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total')
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)

    for (const item of page.collection) {
      expect(item).toHaveProperty('id')
      expect(item).toHaveProperty('pet_type')
      expect(item).toHaveProperty('profile_type', selectedPet.profile_type)
      expect(item).toHaveProperty('pet_state')
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('desc')
      expect(item).toHaveProperty('notification_date')
      expect(item.user_profile).toHaveProperty('user_uid', selectedPet.user_profile.user_uid)
      expect(item).toHaveProperty('created_at')
      expect(item).toHaveProperty('updated_at')
    }
  })

  it('It should get a list of pet profile by id', async () => {
    const selectedPet = pets[pets.length - 1]

    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${selectedPet.profile_type}?page=1&limit=20&id=${selectedPet.id}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)

    for (const item of page.collection) {
      expect(item).toHaveProperty('id', selectedPet.id)
    }
  })

  it('It should get an empty list of pet profile by a not valid user_profile_id', async () => {
    const responsePage = await requestServer.doGET({
      endpoint: `/pets/${LOSTPET_PROF_TYPE}?page=1&limit=20&user_profile_id=${faker.random.uuid()}`
    })

    const page = responsePage.result

    expect(page).toHaveProperty('total', 0)
    expect(page).toHaveProperty('collection')
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 20)
    expect(page.collection.length).toEqual(0)
  })

  it('It should not precommit a pet profile without a valid user profile ID', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const body = {
      user_profile_id: 'fail-' + faker.random.uuid()
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const response = await requestServer.doPOST({
      endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
      files
    })

    expect(JSON.stringify(response.result)).toMatch('The user was not found')
    expect(response).toHaveProperty('statusCode', 406)
  })

  it('It should not commit a pet profile without a valid user profile ID', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const body = {
      user_profile_id: extraUsers[faker.random.number({
        min: 0,
        max: extraUsers.length - 1
      })].id
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const responsePrecommit = await requestServer.doPOST({
      endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
      files
    })

    const savedPetProfile = responsePrecommit.result

    pets.push(savedPetProfile)

    const committedBody = {
      coords: [faker.address.latitude(), faker.address.longitude()],
      pet_type: savedPetProfile.pet_type,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: faker.random.uuid(),
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${profileType}/${savedPetProfile.id}`,
      body: committedBody
    })

    expect(JSON.stringify(responseCommit.result)).toMatch('The user was not found')
    expect(responseCommit).toHaveProperty('statusCode', 406)
  })

  it('It should not commit a pet profile without the same profile type', async () => {
    const profileType = LOSTPET_PROF_TYPE

    const body = {
      user_profile_id: extraUsers[faker.random.number({
        min: 0,
        max: extraUsers.length - 1
      })].id
    }

    const file = SAMPLE_IMAGE_FILES[faker.random.number({
      min: 0,
      max: SAMPLE_IMAGE_FILES.length - 1
    })]

    const files = {
      file: file.filename
    }

    const petType = files.file[0].indexOf(CAT_PET_TYPE) >= 0 ? CAT_PET_TYPE : DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const responsePrecommit = await requestServer.doPOST({
      endpoint: `/pets/${profileType}/users/${body.user_profile_id}`,
      files
    })

    const savedPetProfile = responsePrecommit.result

    pets.push(savedPetProfile)

    const committedBody = {
      coords: [faker.address.latitude(), faker.address.longitude()],
      pet_type: savedPetProfile.pet_type,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: savedPetProfile.user_profile.id,
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${FOUNDPET_PROF_TYPE}/${savedPetProfile.id}`,
      body: committedBody
    })

    expect(JSON.stringify(responseCommit.result)).toMatch('The pet profile was not found')
    expect(responseCommit).toHaveProperty('statusCode', 406)
  })

  it('It should not commit a pet profile without a valid pet profile ID', async () => {
    const profileType = VALID_PET_PROFILE_TYPES[faker.random.number({
      min: 0,
      max: VALID_PET_PROFILE_TYPES.length - 1
    })]

    const committedBody = {
      coords: [faker.address.latitude(), faker.address.longitude()],
      pet_type: DOG_PET_TYPE,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: pets[0].user_profile.id,
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${profileType}/${faker.random.uuid()}`,
      body: committedBody
    })

    expect(JSON.stringify(responseCommit.result)).toMatch('The pet profile was not found')
    expect(responseCommit).toHaveProperty('statusCode', 406)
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

      for (const user of extraUsers) {
        await requestServer.doDELETE({
          endpoint: `/userprofiles/${user.id}`
        })
      }
    } catch (err) {
      console.error(err)
    }
  })
})
