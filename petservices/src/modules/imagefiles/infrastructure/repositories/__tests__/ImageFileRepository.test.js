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
const faker = require('faker')

const config = require('../../../../../infrastructure/apiserver/config')
const ImageFileRepository = require('../ImageFileRepository')
const paginator = require('../../../../../infrastructure/datasources/paginatorUtility')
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
    for (const sampleFile of SAMPLE_IMAGE_FILES) {
      const dataStream = fs.createReadStream(path.resolve(sampleFile.filename))

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: savedDate,
        updated_at: updatedDate,
        ...savedImgFile
      } = await imageFileRepository.create({
        dataStream,
        filename: path.basename(sampleFile.filename)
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
      expect(fs.existsSync(path.join(config.uploadDir, path.basename(savedImgFile.filename)))).toBeTruthy()

      createdImageFiles.push(savedImgFile)
    }
  })

  it('It should remove and image file', async () => {
    const fileToRemove = createdImageFiles.pop()

    expect(fs.existsSync(path.join(config.uploadDir, path.basename(fileToRemove.filename)))).toBeTruthy()
    const removedImgFile = await imageFileRepository.remove({ id: fileToRemove.id })

    expect(removedImgFile).toHaveProperty('id', fileToRemove.id)
    expect(removedImgFile).toHaveProperty('filename', fileToRemove.filename)
    expect(fs.existsSync(path.join(config.uploadDir, path.basename(fileToRemove.filename)))).toBeFalsy()
  })

  it('It should paginate the image files', async () => {
    const currentLimit = 2

    const page1 = await imageFileRepository.find({
      page: 1,
      limit: currentLimit
    })

    const page2 = await imageFileRepository.find({
      page: 2,
      limit: currentLimit
    })

    expect(page1).toHaveProperty('total', createdImageFiles.length)
    expect(page2).toHaveProperty('total', createdImageFiles.length)
    expect(page1).toHaveProperty('limit', currentLimit)
    expect(page2).toHaveProperty('limit', currentLimit)
    expect(page1).toHaveProperty('page', 1)
    expect(page2).toHaveProperty('page', 2)

    for (let idx = 0; idx < page1.collection; idx++) {
      expect(page1.collection[idx].id).not.toEqual(page2.collection[idx].id)
    }

    expect(page1.collection.length).toEqual(currentLimit)
    expect(page2.collection.length).toEqual(currentLimit)

    const lastPagePlusOne = paginator.calculateTotalPages(createdImageFiles.length, currentLimit) + 1

    const pageMoreThanLast = await imageFileRepository.find({
      page: lastPagePlusOne,
      limit: currentLimit
    })

    expect(pageMoreThanLast).toHaveProperty('total', createdImageFiles.length)
    expect(pageMoreThanLast).toHaveProperty('limit', currentLimit)
    expect(pageMoreThanLast).toHaveProperty('page', lastPagePlusOne)
    expect(pageMoreThanLast).toHaveProperty('collection', [])
  })

  it('It should find a specific image file', async () => {
    const currentLimit = 20
    let selectedImgFile = createdImageFiles[faker.random.number({
      min: 0,
      max: createdImageFiles.length - 1
    })]

    let page = await imageFileRepository.find({
      filename: path.basename(selectedImgFile.filename),
      page: 1,
      limit: currentLimit
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('limit', currentLimit)
    expect(page).toHaveProperty('page', 1)
    expect(page.collection[0]).toHaveProperty('filename', selectedImgFile.filename)
    expect(page.collection.length).toEqual(1)

    selectedImgFile = createdImageFiles[faker.random.number({
      min: 0,
      max: createdImageFiles.length - 1
    })]

    page = await imageFileRepository.find({
      id: selectedImgFile.id,
      page: 1,
      limit: currentLimit
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('limit', currentLimit)
    expect(page).toHaveProperty('page', 1)
    expect(page.collection[0]).toHaveProperty('id', selectedImgFile.id)
    expect(page.collection.length).toEqual(1)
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
