'use strict'

const EventEmitter = require('events')
const fs = require('fs')
const path = require('path')
const ServerBuilder = require('../server')
const eventBus = require('../src/utils/eventBus')()
const faker = require('faker')

/* global describe */
/* global expect */
/* global it */
/* global beforeAll */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 320000

const FEATURE_PROCESSED = 'feature_processed'
const COMPARING_PROCESSED = 'comparing_processed'
const FEATURED_STATUS = 'FEATURED'

describe('TaskProcessor Queues', () => {
  let server
  let featuringQueue = new EventEmitter()
  let comparingQueue = new EventEmitter()
  let FOUNDDOG_PROF_ID = ''
  let LOSTDOG_PROF_ID = ''

  beforeAll(async () => {
    console.log('Initializing e2e test...')
    server = await ServerBuilder.build()
    await eventBus.cleanAll()

    eventBus.subscribeFeaturedResult(data => {
      featuringQueue.emit(FEATURE_PROCESSED, data)
    })
    eventBus.subscribeComparedResult(data => {
      comparingQueue.emit(COMPARING_PROCESSED, data)
    })

    FOUNDDOG_PROF_ID = 'test-f-' + faker.random.uuid()
    LOSTDOG_PROF_ID = 'test-l-' + faker.random.uuid()
  })

  it('Debería publicar los features de un perro perdido', async () => {
    const toSend = {
      imageUrl: 'https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
      profileId: LOSTDOG_PROF_ID,
      profileType: 'lostpet'
    }

    await eventBus.publishFeature(toSend)

    const result = await new Promise(resolve => {
      const timer = setTimeout(() => {
        resolve(null)
      }, jasmine.DEFAULT_TIMEOUT_INTERVAL - 2000)

      const test = data => {
        clearTimeout(timer)
        featuringQueue.off(FEATURE_PROCESSED, test)
        resolve(data)
      }

      featuringQueue.on(FEATURE_PROCESSED, test)
    })

    expect(result).toHaveProperty('profile_id', LOSTDOG_PROF_ID)
    expect(result).toHaveProperty('op_status', FEATURED_STATUS)
  })

  it('Debería publicar los features de un perro encontrado', async () => {
    const toSend = {
      imageUrl: 'https://images.dog.ceo/breeds/puggle/IMG_075427.jpg',
      profileId: FOUNDDOG_PROF_ID,
      profileType: 'foundpet'
    }

    await eventBus.publishFeature(toSend)

    const result = await new Promise(resolve => {
      const timer = setTimeout(() => {
        resolve(null)
      }, jasmine.DEFAULT_TIMEOUT_INTERVAL - 2000)

      const test = data => {
        clearTimeout(timer)
        featuringQueue.off(FEATURE_PROCESSED, test)
        resolve(data)
      }

      featuringQueue.on(FEATURE_PROCESSED, test)
    })

    expect(result).toHaveProperty('profile_id', FOUNDDOG_PROF_ID)
    expect(result).toHaveProperty('op_status', FEATURED_STATUS)
  })

  it('Debería comparar los features de dos perros', async () => {
    const toCmp = {
      mainProfileId: LOSTDOG_PROF_ID,
      mainProfileType: 'lostpet',
      links: [FOUNDDOG_PROF_ID]
    }

    await eventBus.calculateFeatureGroupScore(toCmp)

    const result = await new Promise(resolve => {
      const timer = setTimeout(() => {
        resolve(null)
      }, jasmine.DEFAULT_TIMEOUT_INTERVAL - 2000)

      const test = data => {
        clearTimeout(timer)
        comparingQueue.off(COMPARING_PROCESSED, test)
        resolve(data)
      }

      comparingQueue.on(COMPARING_PROCESSED, test)
    })

    expect(result).not.toBeNull()

    expect(result).toHaveProperty('linkScores')
    expect(result).toHaveProperty('main_profile_id', toCmp.mainProfileId)
    expect(result.linkScores.findIndex(item => item.profile_id === toCmp.links[0])).toEqual(0)
    expect(result.linkScores[0]).toHaveProperty('score')
  })

  afterAll(async () => {
    console.log('Closing test...')

    featuringQueue.removeAllListeners(FEATURE_PROCESSED)
    featuringQueue = null
    comparingQueue.removeAllListeners(COMPARING_PROCESSED)
    comparingQueue = null

    fs.unlinkSync(path.resolve(`../featuregenerator/published_features/foundpet/${FOUNDDOG_PROF_ID}.npf.npz`))
    fs.unlinkSync(path.resolve(`../featuregenerator/published_features/lostpet/${LOSTDOG_PROF_ID}.npf.npz`))

    await server.stop()
    await eventBus.stopAll()

    server = null

    console.log('Closed.')
  })
})
