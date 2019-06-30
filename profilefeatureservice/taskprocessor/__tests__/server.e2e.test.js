'use strict'

const ServerBuilder = require('../server')
const queueClient = require('../src/utils/queueClient')
const faker = require('faker')

/* global describe */
/* global expect */
/* global it */
/* global beforeAll */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 120000

describe('TaskProcessor Queues', () => {
  let server

  beforeAll(async () => {
    console.log('Initializing e2e test...')
    server = await ServerBuilder.build()
    queueClient.cleanAll(1000)
    return new Promise(resolve => {
      queueClient.subscribeAllQueues('global:cleaned', () => {
        resolve()
      })
    })
  })

  it('Debería publicar los features de un perro', async () => {
    const toSend = {
      imageUrl: 'https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
      profileId: 'test-' + faker.random.uuid(),
      profileType: 'lostpet'
    }

    await queueClient.publishFeature(toSend)

    const result = await new Promise((resolve, reject) => {
      // Agregar unsubscribe
      queueClient.subscribePublishingQueue('global:completed', (job, result) => {
        return resolve(result)
      })
      queueClient.subscribePublishingQueue('global:stalled', job => {
        return reject(new Error('Stalled Job.'))
      })
      queueClient.subscribePublishingQueue('global:error', err => {
        return reject(err)
      })
      queueClient.subscribePublishingQueue('global:failed', (job, err) => {
        return reject(err)
      })
      setTimeout(() => {
        return resolve(null)
      }, parseInt(jasmine.DEFAULT_TIMEOUT_INTERVAL / 2))
    })

    console.log('RESULT ---> ' + JSON.stringify(result || {}))
    expect(result).not.toBeNull()
  })

  afterAll(async () => {
    console.log('Closing test...')
    await server.stop()
    server = null
    console.log('Closed.')
  })
})
