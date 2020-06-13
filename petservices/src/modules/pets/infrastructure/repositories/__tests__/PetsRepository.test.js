'use strict'

/**
 * THIS TEST PERFORMES EACH TASK IN A TEST DB,
 * SO WE CAN BE SURE THAT EVERYTHING WILL WORK AS
 * EXPECTED AND THAT EACH TASK RETURNS IN A
 * REASONABLE TIME.
 *
 * SO AVOID TO MOCKUP ENTITIES HERE!
 */

const faker = require('faker')
const path = require('path')
const fs = require('fs-extra')
const moment = require('moment')

const config = require('@quickwire/apiserver/config')
const UserProfileRepository = require('@naxieo_pet_mods/userprofiles/infrastructure/repositories/UserProfileRepository')
const ImageFileRepository = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/ImageFileRepository')
const PetsRepository = require('../PetsRepository')
const paginator = require('@quickwire/datasources/paginatorUtility')
const {
  SAMPLE_USER_PROFILES,
  generatePets
} = require('../__fixtures__/pets.fixtures')
const {
  SAMPLE_IMAGE_FILES
} = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/__fixtures__/imageFiles.fixtures')

/* global describe */
/* global beforeAll */
/* global afterAll */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing PetsRepository', () => {
  let petRepository = null
  let userProfileRepository = null
  let imageFileRepository = null
  let createdPets = []
  let createdProfiles = []
  let createdImgFiles = []

  beforeAll(async () => {
    userProfileRepository = UserProfileRepository.build({
      globalConfig: config
    })
    imageFileRepository = ImageFileRepository.build({
      globalConfig: config
    })
    petRepository = PetsRepository.build({
      globalConfig: config
    })

    await Promise.all(SAMPLE_USER_PROFILES.map(async userProfile => {
      const savedProfile = await userProfileRepository.create(userProfile)
      createdProfiles.push(savedProfile)
    }))
    await Promise.all(SAMPLE_IMAGE_FILES.map(async sampleFile => {
      const dataStream = fs.createReadStream(path.resolve(sampleFile.filename))

      const savedImgFile = await imageFileRepository.create({
        dataStream,
        filename: path.basename(sampleFile.filename)
      })

      createdImgFiles.push(savedImgFile)
    }))
  })

  it('It should create pets and it should find them', async () => {
    const pets = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })
    for (let idx = 0; idx < pets.length; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        ...currentPet
      } = pets[idx]
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: savedDate,
        updated_at: updatedDate,
        ...cPet
      } = await petRepository.create(currentPet)

      expect(cPet).toHaveProperty('id', pets[idx].id)
      expect(cPet).toHaveProperty('userProfile.id', pets[idx].user_profile_id)
      expect(cPet).toHaveProperty('image_file_id', pets[idx].image_file_id)
      expect(cPet).toHaveProperty('profile_type', pets[idx].profile_type)
      expect(savedDate).not.toBeNull()
      expect(updatedDate).not.toBeNull()

      createdPets.push({
        ...cPet,
        created_at: savedDate,
        updated_at: updatedDate
      })
    }

    for (const cPet of createdPets) {
      const page = await petRepository.find({
        id: cPet.id,
        limit: 1
      })

      expect(page).toHaveProperty('total', 1)
      expect(page).toHaveProperty('offset', 0)
      expect(page).toHaveProperty('limit', 1)

      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        notification_date: foundNDate,
        ...foundPet
      } = page.collection[0]
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        notification_date: onlyNDate,
        ...onlyData
      } = cPet

      expect(foundPet).toEqual(onlyData)
      expect(moment(foundNDate).format('YYYY-MM-DD')).toEqual(moment(onlyNDate).format('YYYY-MM-DD'))
    }
  })

  it('It should remove pets created and it should not find them', async () => {
    for (const cPet of createdPets) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at: sCDate,
        updated_at: sUDate,
        notification_date: removedNDate,
        ...removedProfile
      } = await petRepository.remove({ id: cPet.id })
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        notification_date: onlyNDate,
        ...onlyData
      } = cPet

      expect(removedProfile).toEqual(onlyData)
      expect(moment(removedNDate).format('YYYY-MM-DD')).toEqual(moment(onlyNDate).format('YYYY-MM-DD'))

      const page = await petRepository.find({
        id: cPet.id,
        limit: 1
      })

      expect(page).toHaveProperty('total', 0)
      expect(page).toHaveProperty('offset', 0)
      expect(page).toHaveProperty('limit', 1)
      expect(page).toHaveProperty('collection', [])
    }

    createdPets = []
  })

  it('It should update one pet', async () => {
    const pets = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })
    for (let idx = 0; idx < pets.length; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        last_suggestion,
        total_suggestions,
        ...currentPet
      } = pets[idx]

      const saved = await petRepository.create(currentPet)
      createdPets.push(saved)
    }

    const {
      /* eslint no-unused-vars: off */
      /* eslint camelcase: off */
      created_at: sCDate,
      updated_at: sUDate,
      last_suggestion: sULS,
      total_suggestions: sUTS,
      notification_date: onlyNDate,
      ...curPet
    } = pets[faker.random.number({
      min: 1,
      max: pets.length - 1
    })]

    curPet.name = 'mod-' + curPet.name

    const {
      /* eslint no-unused-vars: off */
      /* eslint camelcase: off */
      created_at: modDate,
      updated_at: umodDate,
      last_suggestion: modLS,
      total_suggestions: modTS,
      notification_date: notificationDate,
      userProfile,
      ...modPet
    } = await petRepository.update({
      ...curPet,
      notification_date: onlyNDate
    })

    expect(modPet).toEqual(curPet)
    expect(moment(notificationDate).format('YYYY-MM-DD')).toEqual(moment(onlyNDate).format('YYYY-MM-DD'))
    expect(userProfile).toHaveProperty('id', curPet.user_profile_id)

    const page = await petRepository.find({
      id: modPet.id,
      limit: 1
    })

    expect(page).toHaveProperty('total', 1)
    expect(page).toHaveProperty('offset', 0)
    expect(page).toHaveProperty('limit', 1)
    expect(page.collection[0]).toHaveProperty('id', modPet.id)
    expect(page.collection[0]).toHaveProperty('name', modPet.name)
  })

  it('It should paginate the results', async () => {
    const pets = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })
    for (let idx = 0; idx < pets.length; idx++) {
      const {
        /* eslint no-unused-vars: off */
        /* eslint camelcase: off */
        created_at,
        updated_at,
        last_suggestion,
        total_suggestions,
        ...currentPet
      } = pets[idx]

      const saved = await petRepository.create(currentPet)
      createdPets.push(saved)
    }

    const currentLimit = 5

    const page1 = await petRepository.find({
      offset: 0,
      limit: currentLimit
    })

    const page2 = await petRepository.find({
      offset: currentLimit,
      limit: currentLimit
    })

    expect(page1).toHaveProperty('total')
    expect(page2).toHaveProperty('total', page1.total)
    expect(page1).toHaveProperty('limit', currentLimit)
    expect(page2).toHaveProperty('limit', currentLimit)
    expect(page1).toHaveProperty('offset', 0)
    expect(page2).toHaveProperty('offset', currentLimit)

    for (let idx = 0; idx < page1.collection; idx++) {
      expect(page1.collection[idx].id).not.toEqual(page2.collection[idx].id)
    }

    expect(page1.collection.length).toEqual(currentLimit)
    expect(page2.collection.length).toEqual(currentLimit)

    const lastPagePlusOne = paginator.calculateTotalPages(page1.total, currentLimit) + 1
    const lastOffset = (lastPagePlusOne - 1) * currentLimit

    const pageMoreThanLast = await petRepository.find({
      offset: lastOffset,
      limit: currentLimit
    })

    expect(pageMoreThanLast).toHaveProperty('total', page1.total)
    expect(pageMoreThanLast).toHaveProperty('limit', currentLimit)
    expect(pageMoreThanLast).toHaveProperty('offset', lastOffset)
    expect(pageMoreThanLast).toHaveProperty('collection', [])
  })

  it('It should fail to save a pet without a required field', async () => {
    const pet = generatePets({
      imageFiles: createdImgFiles,
      userProfiles: createdProfiles
    })[0]
    delete pet.id
    delete pet.pet_type

    expect(petRepository.create(pet)).rejects.toThrow()
  })

  afterAll(async () => {
    try {
      await Promise.all(createdPets.map(({
        id
      }) => petRepository.remove({
        id
      })))
      await Promise.all(createdImgFiles.map(({
        id
      }) => imageFileRepository.remove({
        id
      })))
      await Promise.all(createdProfiles.map(({
        id
      }) => userProfileRepository.remove({
        id
      })))

      createdPets = null
      createdImgFiles = null
      createdProfiles = null
      userProfileRepository = null
      imageFileRepository = null
      petRepository = null
    } catch (err) {
      console.error(err)
    }
  })
})
