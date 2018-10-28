'use strict'

const ServerBuilder = require('./server')
const queueClient = require('./src/utils/queueClient')

/* global describe */
/* global it */
/* global beforeAll */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('TaskProcessor Queues', () => {
  let server

  beforeAll(async () => {
    server = ServerBuilder.build()
  })

  it('Debería publicar los features de un perro', async () => {
    queueClient.publishFeature({
      imageUrl: 'https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
      profileId: 'test-1234',
      profileType: 'lostpet'
    })
  })

  afterAll(async () => {
    await server.stop()
    server = null
  })
})
