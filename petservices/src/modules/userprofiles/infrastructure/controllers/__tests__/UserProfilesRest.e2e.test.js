'use strict'

const faker = require('faker')
const config = require('@quickwire/apiserver/config')
const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')
const userDataSet = require('../__fixtures__/userDataSet.fixtures')({
  globalConfig: config
})
const PAGESIZE = 10

/* global beforeAll */
/* global describe */
/* global expect */
/* global it */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing UserProfilesRestController End-to-End', () => {
  let requestServer = null
  let users = null
  const extraUsers = []

  beforeAll(async () => {
    requestServer = await buildRequestServer()
    users = await userDataSet.setup()
  })

  it('It should return a list of user profiles (paginated) through the endpoint: /userprofiles [GET]', async () => {
    const response1 = await requestServer.doGET({
      endpoint: '/userprofiles'
    })

    expect(response1.result).toHaveProperty('total', userDataSet.TOTAL_GENERATED)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', PAGESIZE)

    for (const user of response1.result.collection) {
      expect(user).toHaveProperty('id')
      expect(user).toHaveProperty('user_uid')
    }

    const page2 = 2

    const response2 = await requestServer.doGET({
      endpoint: `/userprofiles?page=${page2}`
    })

    expect(response2.result).toHaveProperty('total', userDataSet.TOTAL_GENERATED)
    expect(response2.result).toHaveProperty('page', page2)
    expect(response2.result).toHaveProperty('collection')
    expect(response2.result).toHaveProperty('limit', PAGESIZE)

    for (const idx in response2.result.collection) {
      expect(response2.result.collection[idx]).toHaveProperty('id')
      expect(response2.result.collection[idx]).toHaveProperty('user_uid')
      expect(response2.result.collection[idx].id).not.toEqual(response1.result.collection[idx].id)
    }
  })

  it('It should return a specific user profile through the endpoint: /userprofiles [GET]', async () => {
    const toFind = users[faker.random.number({
      min: 0,
      max: users.length - 1
    })]
    const response1 = await requestServer.doGET({
      endpoint: `/userprofiles?limit=1&id=${toFind.id}`
    })

    expect(response1.result).toHaveProperty('total', 1)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)

    for (const user of response1.result.collection) {
      expect(user).toHaveProperty('id', toFind.id)
      expect(user).toHaveProperty('user_uid', toFind.user_uid)
    }

    const toFind2 = users[faker.random.number({
      min: 0,
      max: users.length - 1
    })]
    const response2 = await requestServer.doGET({
      endpoint: `/userprofiles/all?limit=1&user_uid=${toFind2.user_uid}`
    })

    expect(response2.result).toHaveProperty('total', 1)
    expect(response2.result).toHaveProperty('page', 1)
    expect(response2.result).toHaveProperty('collection')
    expect(response2.result).toHaveProperty('limit', 1)

    for (const user of response2.result.collection) {
      expect(user).toHaveProperty('id', toFind2.id)
      expect(user).toHaveProperty('user_uid', toFind2.user_uid)
    }
  })

  it('It should not return an user profile if it does not exist through the endpoint: /userprofiles [GET]', async () => {
    const response1 = await requestServer.doGET({
      endpoint: `/userprofiles?limit=1&id=${faker.random.uuid()}`
    })

    expect(response1.result).toHaveProperty('total', 0)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)
    expect(response1.result.collection.length).toEqual(0)
  })

  it('It should create an user profile through the endpoint: /userprofiles [POST]', async () => {
    const {
      /* eslint camelcase: off */
      id,
      created_at,
      updated_at,
      suspended,
      ...body
    } = userDataSet.generateSampleUserProfile(faker.random.uuid())

    const responseCreate = await requestServer.doPOST({
      endpoint: '/userprofiles',
      body
    })

    const user = responseCreate.result
    extraUsers.push(user)

    expect(user).toHaveProperty('id')

    Object.keys(body).forEach(key => {
      expect(`${user[key]}`.toLowerCase()).toEqual(`${body[key]}`.toLowerCase())
    })

    const response1 = await requestServer.doGET({
      endpoint: `/userprofiles?limit=1&id=${user.id}`
    })

    expect(response1.result).toHaveProperty('total', 1)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)
    expect(response1.result.collection.length).toEqual(1)
  })

  it('It should update an user profile through the endpoint: /userprofiles/{id} [PUT]', async () => {
    const {
      /* eslint camelcase: off */
      id,
      created_at,
      updated_at,
      user_uid,
      suspended,
      ...body
    } = userDataSet.generateSampleUserProfile(faker.random.uuid())

    const responseUpdate = await requestServer.doPUT({
      endpoint: `/userprofiles/${extraUsers[0].id}`,
      body
    })

    const user = responseUpdate.result

    expect(user).toHaveProperty('id', extraUsers[0].id)

    Object.keys(body).forEach(key => {
      expect(`${user[key]}`.toLowerCase()).toEqual(`${body[key]}`.toLowerCase())
    })
  })

  it('It should delete an user profile through the endpoint: /userprofiles/{id} [DELETE]', async () => {
    for (const user of extraUsers) {
      const response = await requestServer.doDELETE({
        endpoint: `/userprofiles/${user.id}`
      })

      const deletedUser = response.result

      expect(deletedUser).toHaveProperty('id', user.id)

      const response1 = await requestServer.doGET({
        endpoint: `/userprofiles?limit=1&id=${user.id}`
      })

      expect(response1.result).toHaveProperty('total', 0)
      expect(response1.result).toHaveProperty('page', 1)
      expect(response1.result).toHaveProperty('collection')
      expect(response1.result).toHaveProperty('limit', 1)
      expect(response1.result.collection.length).toEqual(0)
    }
  })

  afterAll(async () => {
    await userDataSet.tearDown()
    users = null
  })
})
