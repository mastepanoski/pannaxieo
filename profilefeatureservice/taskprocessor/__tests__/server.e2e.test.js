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

jasmine.DEFAULT_TIMEOUT_INTERVAL = 320000

describe('TaskProcessor Queues', () => {
  let server

  beforeAll(async () => {
    console.log('Initializing e2e test...')
    server = await ServerBuilder.build()
    queueClient.cleanAll(1000)
  })

  it('Debería publicar los features de un perro', async () => {
    const toSend = {
      imageUrl: 'https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
      profileId: 'test-' + faker.random.uuid(),
      profileType: 'lostpet'
    }

    await queueClient.publishFeature(toSend)

    const result = await new Promise(resolve => {
      const timer = setTimeout(() => {
        resolve(null)
      }, jasmine.DEFAULT_TIMEOUT_INTERVAL - 2000)

      queueClient.getFeaturingResultQueue().process(function (job, done) {
        clearTimeout(timer)
        resolve(job.data)
        done()
      })
    })

    console.log('RESULT ---> ' + JSON.stringify(result || {}))
    expect(result).not.toBeNull()
  })

  afterAll(async () => {
    console.log('Closing test...')
    await server.stop()
    await queueClient.stopAll()
    server = null
    console.log('Closed.')
  })
})
