'use strict'

/**
 * THIS TEST PERFORMES EACH TASK IN A TEST DB,
 * SO WE CAN BE SURE THAT EVERYTHING WILL WORK AS
 * EXPECTED AND THAT EACH TASK RETURNS IN A
 * REASONABLE TIME.
 *
 * SO AVOID TO MOCKUP ENTITIES HERE!
 */

const fs = require('fs-extra')
const path = require('path')

const config = require('../../../../../infrastructure/apiserver/config')
const ImageFileRepository = require('../ImageFileRepository')
const {
  SAMPLE_IMAGE_FILES
} = require('../__fixtures__/imageFiles.fixtures')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing ImageFileRepository', () => {
  let imageFileRepository = null
  let createdImageFiles = []

  beforeAll(() => {
    imageFileRepository = ImageFileRepository.build({ config })
  })

  it('It should create 5 image files and it should find them', async () => {
    for (const filename of SAMPLE_IMAGE_FILES) {
      const dataStream = fs.createReadStream(path.resolve(filename))

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: savedDate,
        updated_at: updatedDate,
        ...savedImgFile
      } = await imageFileRepository.create({
        dataStream,
        filename: path.basename(filename)
      })

      const page = await imageFileRepository.find({
        id: savedImgFile.id,
        limit: 1
      })
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        ...curImgFile
      } = page.collection[0]

      expect(savedImgFile).toEqual(curImgFile)
      expect(savedDate).not.toBeNull()
      expect(updatedDate).not.toBeNull()
      expect(page).toHaveProperty('total', 1)
      expect(page).toHaveProperty('page', 1)
      expect(page).toHaveProperty('limit', 1)
      expect(fs.statSync(path.join(config.uploadDir, savedImgFile.filename)).isFile()).toBeTruthy()

      createdImageFiles.push(savedImgFile)
    }
  })

  afterAll(async () => {
    try {
      await Promise.all(createdImageFiles.map(({
        id
      }) => imageFileRepository.remove({
        id
      })))

      createdImageFiles = null
      imageFileRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
