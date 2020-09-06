'use strict'

const mockAxios = require('axios')
const faker = require('faker')

const config = require('@quickwire/apiserver/config')
const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')

const {
  generateUserProfile
} = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/__fixtures__/userProfiles.fixtures')

const makeFeatureProfiles = require('../../../tasks/makeFeatureProfiles')
const generatePetConnections = require('../../../tasks/generatePetConnections')
const notifyPossibleMatches = require('../../../tasks/notifyPossibleMatches')
const commitFeaturedProfiles = require('../../../taskprocs/commitFeaturedProfiles')
const commitPetConnections = require('../../../taskprocs/commitPetConnections')

const {
  DOG_PET_TYPE,
  LOSTPET_PROF_TYPE,
  FOUNDPET_PROF_TYPE,
  FEATURING_OK,
  MATCH_CONN,
  CONFIRM_MATCHING_CONN
} = require('../../constants')

const {
  SAMPLE_IMAGE_FILES
} = require('../__fixtures__/imageFiles.fixtures')

/* global beforeAll */
/* global describe */
/* global expect */
/* global it */
/* global jasmine */
/* global jest */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

jest.mock('axios')

const injectSomeTestUsers = async ({
  requestServer,
  total = 1
}) => {
  const someUsers = []

  for (let i = 0; i < total; i++) {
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

    someUsers.push(user)
  }

  return someUsers
}

const precommitAndCommitDifferentAndEqualDogs = async ({
  requestServer,
  users
}) => {
  const dogs = []

  for (let userIdx = 0; userIdx < users.length; userIdx++) {
    const body = {
      user_profile_id: users[userIdx].id
    }

    const file = SAMPLE_IMAGE_FILES[2 + (userIdx % 2)]

    const files = {
      file: file.filename
    }

    const petType = DOG_PET_TYPE

    mockAxios.mockImplementationOnce(() => Promise.resolve({
      data: {
        label: petType,
        score: 0.5
      }
    }))

    const responseNotifyPet = await requestServer.doPOST({
      endpoint: `/pets/${userIdx < 2 ? LOSTPET_PROF_TYPE : FOUNDPET_PROF_TYPE}`,
      body,
      files
    })

    const savedPetProfile = responseNotifyPet.result

    const committedBody = {
      coords: [-37.344248, -59.136406],
      pet_type: savedPetProfile.pet_type,
      name: faker.name.firstName(),
      desc: faker.lorem.sentence(),
      user_profile_id: users[userIdx].id,
      notification_date: faker.date.recent()
    }

    const responseCommit = await requestServer.doPUT({
      endpoint: `/pets/${savedPetProfile.profile_type}/${savedPetProfile.id}`,
      body: committedBody
    })

    dogs.push(responseCommit.result)
  }

  return dogs
}

const profileAndCommitPets = async ({ pets }) => {
  const taskProcessor = {
    publishFeature: ({
      image_url: imageUrl,
      profile_id: profileId,
      profile_type: profileType
    }) => {
      expect(imageUrl).not.toBeNull()
      expect(profileId).not.toBeNull()
      expect(profileType).not.toBeNull()
    }
  }
  const mFPTask = makeFeatureProfiles({
    ...config,
    taskProcessor
  })
  await mFPTask.execute()

  const cFPTask = commitFeaturedProfiles(config)

  for (const pet of pets) {
    await cFPTask.execute({
      profile_id: pet.id,
      op_status: FEATURING_OK
    })
  }
}

const generateAndCommitConnections = async ({ pets }) => {
  const taskProcessor = {
    calculateFeatureGroupScore: ({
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

  const mGPCTask = generatePetConnections({
    ...config,
    taskProcessor
  })

  await mGPCTask.execute()

  const cPCTask = commitPetConnections(config)

  await cPCTask.execute({
    main_profile_id: pets[0].id,
    linkScores: [{
      profile_id: pets[2].id,
      score: 0.2
    }, {
      profile_id: pets[3].id,
      score: 0.8
    }]
  })

  await cPCTask.execute({
    main_profile_id: pets[1].id,
    linkScores: [{
      profile_id: pets[2].id,
      score: 0.7
    }, {
      profile_id: pets[3].id,
      score: 0.1
    }]
  })
}

describe('Testing CandidatesRestController Integration', () => {
  let requestServer = null
  let extraUsers = null
  let dogs = null

  beforeAll(async () => {
    requestServer = await buildRequestServer()

    extraUsers = await injectSomeTestUsers({
      requestServer,
      total: 4
    })

    dogs = await precommitAndCommitDifferentAndEqualDogs({
      requestServer,
      users: extraUsers
    })

    await profileAndCommitPets({
      pets: dogs
    })

    await generateAndCommitConnections({
      pets: dogs
    })
  })

  it('It should get an empty list of candidate pets: /candidates/{lostPetId} [GET]', async () => {
    const response = await requestServer.doGET({
      endpoint: `/candidates/${dogs[0].id}`
    })

    expect(response.result).toHaveProperty('collection', [])
    expect(response.result).toHaveProperty('total', 0)
    expect(response.result).toHaveProperty('page', 1)
    expect(response.result).toHaveProperty('limit')
    expect(response.result).toHaveProperty('offset', 0)
    expect(response.result.collection.length).toEqual(0)
  })

  it('It should get an empty list of matched pets: /matchedpets/{profileType}/{id} [GET]', async () => {
    const response = await requestServer.doGET({
      endpoint: `/matchedpets/${dogs[0].profile_type}/${dogs[0].id}`
    })

    expect(response.result).toHaveProperty('collection', [])
    expect(response.result).toHaveProperty('total', 0)
    expect(response.result).toHaveProperty('page', 1)
    expect(response.result).toHaveProperty('limit')
    expect(response.result).toHaveProperty('offset', 0)
    expect(response.result.collection.length).toEqual(0)
  })

  it('It should get a list of candidates through the endpoint: /candidates/{lostPetId} [GET]', async () => {
    const nTask = notifyPossibleMatches(config)

    await nTask.execute()

    const results = dogs.filter(dog => dog.profile_type === LOSTPET_PROF_TYPE).map(async (dog, idx) => {
      const response1 = await requestServer.doGET({
        endpoint: `/candidates/${dog.id}`
      })

      expect(response1.result).toHaveProperty('collection')
      expect(response1.result.collection.length).toBeGreaterThan(0)
      expect(response1.result.collection[0].pet.id).toEqual(dogs[idx === 0 ? 2 : 3].id)
      expect(response1.result.collection[0]).toHaveProperty('c_state')
      expect(response1.result.collection[0]).toHaveProperty('distance')
      expect(response1.result.collection[0]).toHaveProperty('updated_at')
      expect(response1.result.collection[0]).toHaveProperty('created_at')
    })

    await Promise.all(results)
  })

  it('It should match two candidates through the endpoint: /candidates/{lostPetId} [PUT]', async () => {
    const response1 = await requestServer.doPUT({
      endpoint: `/candidates/${dogs[0].id}`,
      body: {
        action: MATCH_CONN,
        candidate_id: dogs[2].id
      }
    })

    expect(response1.result).toHaveProperty('pet')
    expect(response1.result).toHaveProperty('c_state')
    expect(response1.result).toHaveProperty('distance')
    expect(response1.result).toHaveProperty('updated_at')
    expect(response1.result).toHaveProperty('created_at')
  })

  it('It should confirm a matching between two candidates through the endpoint: /candidates/{lostPetId} [PUT]', async () => {
    const response1 = await requestServer.doPUT({
      endpoint: `/candidates/${dogs[0].id}`,
      body: {
        action: CONFIRM_MATCHING_CONN,
        candidate_id: dogs[2].id
      }
    })

    expect(response1.result).toHaveProperty('pet')
    expect(response1.result).toHaveProperty('c_state')
    expect(response1.result).toHaveProperty('distance')
    expect(response1.result).toHaveProperty('updated_at')
    expect(response1.result).toHaveProperty('created_at')

    const response2 = await requestServer.doGET({
      endpoint: `/matchedpets/${dogs[0].profile_type}/${dogs[0].id}`
    })

    expect(response2.result).toHaveProperty('collection')
    expect(response2.result.collection.length).toBeGreaterThan(0)
    expect(response2.result.collection[0].pet.id).toEqual(dogs[2].id)
    expect(response2.result.collection[0]).toHaveProperty('c_state')
    expect(response2.result.collection[0]).toHaveProperty('distance')
    expect(response2.result.collection[0]).toHaveProperty('updated_at')
    expect(response2.result.collection[0]).toHaveProperty('created_at')
  })
})
