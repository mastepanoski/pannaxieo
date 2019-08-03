'use strict'

/**
 * THIS TEST PERFORMES EACH TASK IN A TEST DB,
 * SO WE CAN BE SURE THAT EVERYTHING WILL WORK AS
 * EXPECTED AND THAT EACH TASK RETURNS IN A
 * REASONABLE TIME.
 *
 * SO AVOID TO MOCKUP ENTITIES HERE!
 */

const config = require('../../../../../infrastructure/apiserver/config')
const ClImgMistakeRepository = require('../ClImgMistakeRepository')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing ClImgMistakeRepository', () => {
  let clImgMistakeRepository = null
  let createdImgMistakes = []

  beforeAll(() => {
    clImgMistakeRepository = ClImgMistakeRepository.build({ config })
  })

  it('It should test something', async () => {
    expect(1).toEqual(1)
  })

  afterAll(async () => {
    try {
      await Promise.all(createdImgMistakes.map(({
        id
      }) => clImgMistakeRepository.remove({
        id
      })))
      createdImgMistakes = null
      clImgMistakeRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
