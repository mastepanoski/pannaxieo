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
const ClImgMistakeRepository = require('../ClImgMistakeRepository')
const ImageFileRepository = require('../../../../imagefiles/infrastructure/repositories/ImageFileRepository')
const paginator = require('../../../../../infrastructure/datasources/paginatorUtility')
const {
  SAMPLE_IMAGE_FILES
} = require('../../../../imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing ClImgMistakeRepository', () => {
  let clImgMistakeRepository = null
  let imageFileRepository = null
  let createdClImgMistakes = []
  let createdImageFiles = []

  beforeAll(() => {
    clImgMistakeRepository = ClImgMistakeRepository.build({
      config
    })
    imageFileRepository = ImageFileRepository.build({
      config
    })
  })

  it('It should create image mistake files', async () => {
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

      createdImageFiles.push(savedImgFile)
    }

    let selectedImageFile = null
    let savedMistake = null
    let petType = null

    for (let idx = 0; idx < 4; idx++) {
      selectedImageFile = createdImageFiles[idx]
      petType = selectedImageFile.filename.toLowerCase().indexOf('dog') >= 0 ? 'dog' : 'cat'

      savedMistake = await clImgMistakeRepository.create({
        image_file_id: selectedImageFile.id,
        pet_type: petType
      })

      createdClImgMistakes.push(savedMistake)

      expect(savedMistake).toHaveProperty('id')
      expect(savedMistake).toHaveProperty('image_file_id', selectedImageFile.id)
      expect(savedMistake).toHaveProperty('pet_type', petType)
    }
  })

  it('It should remove an image mistake', async () => {
    const mistakeToRemove = createdClImgMistakes.pop()

    const removedMistake = await clImgMistakeRepository.remove({ id: mistakeToRemove.id })

    expect(removedMistake).toHaveProperty('id', mistakeToRemove.id)
    expect(removedMistake).toHaveProperty('image_file_id', mistakeToRemove.image_file_id)
  })

  it('It should paginate the image mistakes', async () => {
    const currentLimit = 2

    const page1 = await clImgMistakeRepository.find({
      page: 1,
      limit: currentLimit
    })

    const page2 = await clImgMistakeRepository.find({
      page: 2,
      limit: currentLimit
    })

    expect(page1).toHaveProperty('total', createdClImgMistakes.length)
    expect(page2).toHaveProperty('total', createdClImgMistakes.length)
    expect(page1).toHaveProperty('limit', currentLimit)
    expect(page2).toHaveProperty('limit', currentLimit)
    expect(page1).toHaveProperty('page', 1)
    expect(page2).toHaveProperty('page', 2)

    for (let idx = 0; idx < page1.collection; idx++) {
      expect(page1.collection[idx].id).not.toEqual(page2.collection[idx].id)
    }

    expect(page1.collection.length).toEqual(currentLimit)
    expect(page2.collection.length).toBeLessThanOrEqual(currentLimit)

    const lastPagePlusOne = paginator.calculateTotalPages(createdClImgMistakes.length, currentLimit) + 1

    const pageMoreThanLast = await clImgMistakeRepository.find({
      page: lastPagePlusOne,
      limit: currentLimit
    })

    expect(pageMoreThanLast).toHaveProperty('total', createdClImgMistakes.length)
    expect(pageMoreThanLast).toHaveProperty('limit', currentLimit)
    expect(pageMoreThanLast).toHaveProperty('page', lastPagePlusOne)
    expect(pageMoreThanLast).toHaveProperty('collection', [])
  })

  it('It should find a specific image mistake', async () => {
    const currentLimit = 20
    let selectedMistake = createdClImgMistakes[faker.random.number({
      min: 0,
      max: createdClImgMistakes.length - 1
    })]

    let page = await clImgMistakeRepository.find({
      image_file_id: path.basename(selectedMistake.image_file_id),
      page: 1,
      limit: currentLimit
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('limit', currentLimit)
    expect(page).toHaveProperty('page', 1)
    expect(page.collection[0]).toHaveProperty('image_file_id', selectedMistake.image_file_id)
    expect(page.collection.length).toEqual(1)

    selectedMistake = createdClImgMistakes[faker.random.number({
      min: 0,
      max: createdClImgMistakes.length - 1
    })]

    page = await clImgMistakeRepository.find({
      id: selectedMistake.id,
      page: 1,
      limit: currentLimit
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('limit', currentLimit)
    expect(page).toHaveProperty('page', 1)
    expect(page.collection[0]).toHaveProperty('id', selectedMistake.id)
    expect(page.collection.length).toEqual(1)
  })

  afterAll(async () => {
    try {
      await Promise.all(createdClImgMistakes.map(({
        id
      }) => clImgMistakeRepository.remove({ id })))
      await Promise.all(createdImageFiles.map(({
        id
      }) => imageFileRepository.remove({
        id
      })))

      createdClImgMistakes = null
      createdImageFiles = null
      clImgMistakeRepository = null
      imageFileRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
