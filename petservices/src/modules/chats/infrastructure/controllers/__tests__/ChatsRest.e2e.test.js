'use strict'

const faker = require('faker')
const config = require('@quickwire/apiserver/config')
const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')
const chatDataSet = require('../__fixtures__/chatDataSet.fixtures')({
  globalConfig: config
})

/* global beforeAll */
/* global describe */
/* global expect */
/* global it */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing ChatsRestController End-to-End', () => {
  let requestServer = null
  let chatDS = null

  beforeAll(async () => {
    requestServer = await buildRequestServer()
    chatDS = await chatDataSet.setup()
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

  afterAll(async () => {
    await userDataSet.tearDown()
    users = null
  })
})
