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
const util = require('util')
const config = require('../../../../../infrastructure/apiserver/config')
const UserProfileRepository = require('../UserProfileRepository')
const paginator = require('../../../../../infrastructure/datasources/paginatorUtility')
const {
  SAMPLE_USER_PROFILES,
  generateUserProfiles
} = require('../__fixtures__/userProfiles.fixtures')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing UserProfileRepository', () => {
  let userProfileRepository = null
  let createdProfiles = []

  beforeAll(() => {
    userProfileRepository = UserProfileRepository.build({ config })
  })

  it('It should create 20 users and it should find them', async () => {
    for (let idx = 0; idx < 20; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...userProfile
      } = SAMPLE_USER_PROFILES[idx]

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: savedDate,
        updated_at: updatedDate,
        ...cProfile
      } = await userProfileRepository.create(userProfile)

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        ...curProfile
      } = SAMPLE_USER_PROFILES.find(item => item.id === cProfile.id)

      expect(cProfile).toEqual(curProfile)
      expect(savedDate).not.toBeNull()
      expect(updatedDate).not.toBeNull()

      createdProfiles.push({
        ...cProfile,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }

    for (const cProfile of createdProfiles) {
      const page = await userProfileRepository.find({
        id: cProfile.id,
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
        ...foundProfile
      } = page.collection[0]
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...onlyData
      } = cProfile
      expect(foundProfile).toEqual(onlyData)
    }
  })

  it('It should remove the 20 users created and it should not find them', async () => {
    for (const cProfile of createdProfiles) {
      const params = (faker.random.number() % 2) ? {
        id: cProfile.id
      } : {
        user_uid: cProfile.user_uid
      }
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        ...removedProfile
      } = await userProfileRepository.remove(params)
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...onlyData
      } = cProfile

      expect(removedProfile).toEqual(onlyData)

      const page = await userProfileRepository.find({
        ...params,
        limit: 1
      })

      expect(page).toHaveProperty('total', 0)
      expect(page).toHaveProperty('page', 1)
      expect(page).toHaveProperty('limit', 1)
      expect(page).toHaveProperty('collection', [])
    }

    createdProfiles = []
  })

  it('It should update one profile', async () => {
    for (let idx = 20; idx < 25; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...userProfile
      } = SAMPLE_USER_PROFILES[idx]

      const saved = await userProfileRepository.create(userProfile)
      createdProfiles.push(saved)
    }

    const {
      /* eslint no-unused-vars: off */
      /* eslint camelcase: off */
      created_at: sCDate,
      updated_at: sUDate,
      ...curProfile
    } = SAMPLE_USER_PROFILES[23]

    curProfile.name = 'mod-' + curProfile.name

    const {
      /* eslint no-unused-vars: off */
      /* eslint camelcase: off */
      created_at: modDate,
      updated_at: umodDate,
      ...modProfile
    } = await userProfileRepository.update(curProfile)

    expect(modProfile).toEqual(curProfile)

    const page = await userProfileRepository.find({
      id: modProfile.id,
      limit: 1
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('page', 1)
    expect(page).toHaveProperty('limit', 1)
    expect(page.collection[0]).toHaveProperty('id', modProfile.id)
  })

  it('It should paginate the results', async () => {
    for (let idx = 25; idx < 50; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...userProfile
      } = SAMPLE_USER_PROFILES[idx]

      const saved = await userProfileRepository.create(userProfile)
      createdProfiles.push(saved)
    }

    const currentLimit = 5

    const page1 = await userProfileRepository.find({
      page: 1,
      limit: currentLimit
    })

    const page2 = await userProfileRepository.find({
      page: 2,
      limit: currentLimit
    })

    expect(page1).toHaveProperty('total', createdProfiles.length)
    expect(page2).toHaveProperty('total', createdProfiles.length)
    expect(page1).toHaveProperty('limit', currentLimit)
    expect(page2).toHaveProperty('limit', currentLimit)
    expect(page1).toHaveProperty('page', 1)
    expect(page2).toHaveProperty('page', 2)

    for (let idx = 0; idx < page1.collection; idx++) {
      expect(page1.collection[idx].id).not.toEqual(page2.collection[idx].id)
    }

    expect(page1.collection.length).toEqual(currentLimit)
    expect(page2.collection.length).toEqual(currentLimit)

    const lastPagePlusOne = paginator.calculateTotalPages(createdProfiles.length, currentLimit) + 1

    const pageMoreThanLast = await userProfileRepository.find({
      page: lastPagePlusOne,
      limit: currentLimit
    })

    expect(pageMoreThanLast).toHaveProperty('total', createdProfiles.length)
    expect(pageMoreThanLast).toHaveProperty('limit', currentLimit)
    expect(pageMoreThanLast).toHaveProperty('page', lastPagePlusOne)
    expect(pageMoreThanLast).toHaveProperty('collection', [])
  })

  it('It should fail to save a profile without a required field', async () => {
    const aNewProfile = generateUserProfiles({ total: 1 })[0]
    delete aNewProfile.user_uid

    expect(userProfileRepository.create(aNewProfile)).rejects.toThrow()
  })

  afterAll(async () => {
    try {
      await Promise.all(createdProfiles.map(({ id }) => userProfileRepository.remove({ id })))
      createdProfiles = null
      userProfileRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
