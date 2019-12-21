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

  it('It should create chat through the endpoint: /chats/{lost_pet_id}/{found_pet_id}/messages [POST]', async () => {
    const lostPet = chatDS.savedPets[0]
    const foundPet = chatDS.savedPets[1]

    console.log('foundPet ' + JSON.stringify(foundPet))
    const bodyChat1 = {
      from_user_id: foundPet.user_uid,
      to_user_id: lostPet.user_uid,
      body: faker.lorem.sentence()
    }

    console.log('body chat 1 ' + JSON.stringify(bodyChat1))

    const responseCreate = await requestServer.doPOST({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages`,
      body: bodyChat1
    })

    const chat = responseCreate.result

    expect(chat).toHaveProperty('id')
    expect(chat).toHaveProperty('lost_pet_id', lostPet.id)
    expect(chat).toHaveProperty('found_pet_id', foundPet.id)
    expect(chat).toHaveProperty('from_user_id', bodyChat1.from_user_id)
    expect(chat).toHaveProperty('to_user_id', bodyChat1.to_user_id)
    expect(chat).toHaveProperty('body', bodyChat1.body)

    const response1 = await requestServer.doGET({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages`
    })

    expect(response1.result).toHaveProperty('total', 1)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)
    expect(response1.result.collection.length).toEqual(1)
  })

  afterAll(async () => {
    await chatDS.tearDown()
  })
})
