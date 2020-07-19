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

describe('Testing ChatsRestController Integration', () => {
  let requestServer = null
  let chatDS = null

  beforeAll(async () => {
    requestServer = await buildRequestServer()
    chatDS = await chatDataSet.setup()
  })

  it('It should create chat through the endpoint: /chats/{lost_pet_id}/{found_pet_id}/messages [POST]', async () => {
    const lostPet = chatDS.savedPets[0]
    const foundPet = chatDS.savedPets[1]

    const bodyChat1 = {
      from_user_id: foundPet.userProfile.id,
      to_user_id: lostPet.userProfile.id,
      body: faker.lorem.sentence()
    }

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
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages?limit=1`
    })

    expect(response1.result).toHaveProperty('total', 1)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)
    expect(response1.result.collection.length).toEqual(1)
  })

  it('It should delete a chat through the endpoint: /chats/{lost_pet_id}/{found_pet_id}/messages/{id} [DELETE]', async () => {
    const lostPet = chatDS.savedPets[0]
    const foundPet = chatDS.savedPets[1]

    const bodyChat1 = {
      from_user_id: foundPet.userProfile.id,
      to_user_id: lostPet.userProfile.id,
      body: faker.lorem.sentence()
    }

    const responseCreate = await requestServer.doPOST({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages`,
      body: bodyChat1
    })

    const { id: toDeleteId, ...restFromDeleted } = responseCreate.result

    const response1 = await requestServer.doGET({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages?limit=1&id=${toDeleteId}`
    })

    expect(response1.result).toHaveProperty('total', 1)
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('offset', 0)
    expect(response1.result).toHaveProperty('collection')
    expect(response1.result).toHaveProperty('limit', 1)
    expect(response1.result.collection.length).toEqual(1)

    const responseDelete = await requestServer.doDELETE({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages/${toDeleteId}`
    })

    expect(responseDelete.result).toHaveProperty('id', toDeleteId)
    expect(responseDelete.result).toHaveProperty('lost_pet_id', lostPet.id)
    expect(responseDelete.result).toHaveProperty('found_pet_id', foundPet.id)
    expect(responseDelete.result).toHaveProperty('from_user_id', restFromDeleted.from_user_id)
    expect(responseDelete.result).toHaveProperty('to_user_id', restFromDeleted.to_user_id)

    const response2 = await requestServer.doGET({
      endpoint: `/chats/${lostPet.id}/${foundPet.id}/messages?id=${toDeleteId}`
    })

    expect(response2.result).toHaveProperty('total', 0)
    expect(response2.result).toHaveProperty('page', 1)
    expect(response2.result).toHaveProperty('offset', 0)
    expect(response2.result).toHaveProperty('collection')
    expect(response2.result.collection.length).toEqual(0)
  })

  it('It should list chats messages between a pair lost,found through the endpoint: /chats/{lost_pet_id}/{found_pet_id}/messages [GET]', async () => {
    const pairs = [{
      lostPet: chatDS.savedPets[0],
      foundPet: chatDS.savedPets[1]
    }, {
      lostPet: chatDS.savedPets[2],
      foundPet: chatDS.savedPets[3]
    }]

    expect(pairs[0].foundPet.id).not.toEqual(pairs[1].foundPet.id)
    expect(pairs[0].lostPet.id).not.toEqual(pairs[1].lostPet.id)

    for (let i = 0; i < 50; i++) {
      const pair = pairs[i % 2]
      const bodyChat1 = {
        from_user_id: pair.foundPet.userProfile.id,
        to_user_id: pair.lostPet.userProfile.id,
        body: faker.lorem.sentence()
      }

      await requestServer.doPOST({
        endpoint: `/chats/${pair.lostPet.id}/${pair.foundPet.id}/messages`,
        body: bodyChat1
      })

      const bodyChat2 = {
        from_user_id: pair.lostPet.userProfile.id,
        to_user_id: pair.foundPet.userProfile.id,
        body: faker.lorem.sentence()
      }

      await requestServer.doPOST({
        endpoint: `/chats/${pair.lostPet.id}/${pair.foundPet.id}/messages`,
        body: bodyChat2
      })
    }

    const response1 = await requestServer.doGET({
      endpoint: `/chats/${pairs[1].lostPet.id}/${pairs[1].foundPet.id}/messages?limit=10`
    })

    expect(response1.result).toHaveProperty('total')
    expect(response1.result).toHaveProperty('page', 1)
    expect(response1.result).toHaveProperty('offset', 0)
    expect(response1.result).toHaveProperty('limit', 10)
    expect(response1.result).toHaveProperty('collection')

    for (const msg of response1.result.collection) {
      expect(msg).toHaveProperty('lost_pet_id', pairs[1].lostPet.id)
      expect(msg).toHaveProperty('found_pet_id', pairs[1].foundPet.id)
    }

    const response2 = await requestServer.doGET({
      endpoint: `/chats/${pairs[1].lostPet.id}/${pairs[1].foundPet.id}/messages?offset=10&limit=10`
    })

    expect(response2.result).toHaveProperty('total', response1.result.total)
    expect(response2.result).toHaveProperty('page', 2)
    expect(response2.result).toHaveProperty('offset', 10)
    expect(response2.result).toHaveProperty('limit', 10)
    expect(response2.result).toHaveProperty('collection')

    for (const msg of response2.result.collection) {
      expect(msg).toHaveProperty('lost_pet_id', pairs[1].lostPet.id)
      expect(msg).toHaveProperty('found_pet_id', pairs[1].foundPet.id)
      expect(response1.result.collection.findIndex((item) => item.id === msg.id)).toEqual(-1)
    }
  })

  it('It should list chats messages from a user through the endpoint: /userprofiles/{user_profile_id}/chats [GET]', async () => {
    const selectedUserProfile = chatDS.savedPets[0].userProfile

    const response1 = await requestServer.doGET({
      endpoint: `/userprofiles/${selectedUserProfile.id}/chats`
    })

    expect(response1.result).toHaveProperty('collection')

    for (const msg of response1.result.collection) {
      expect(msg).toHaveProperty('lost_pet_id')
      expect(msg).toHaveProperty('found_pet_id')
      expect(msg).toHaveProperty('to_user_id')
      expect(msg.to_user_id !== selectedUserProfile.id).toBeTruthy()
    }

    expect(response1.result.collection.length).toEqual(response1.result.collection.filter((item, idx) => response1.result.collection.findIndex(toSrch => {
      return JSON.stringify(item) === JSON.stringify(toSrch)
    }) === idx).length)
  })

  afterAll(async () => {
    await chatDS.tearDown()
  })
})
