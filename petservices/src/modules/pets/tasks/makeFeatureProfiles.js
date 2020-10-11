'use strict'

const Package = require('@naxieo_petservices/package.json')
const moment = require('moment')
const util = require('util')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

// Pet dependencies
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')
const ImageFileRepository = require('@naxieo_pet_mods/imagefiles/infrastructure/repositories/ImageFileRepository')
const makeFeatureProfiles = require('@naxieo_pet_mods/pets/services/actions/Pet.makeFeatureProfile')

module.exports = config => ({
  label: 'The task takes the committed profiles and send them to the task processor so it can generate the features from the images.',
  cronTime: '0 15,45 * * * *',
  execute: async function () {
    try {
      const context = {
        globalConfig: config
      }

      const petRepository = PetsRepository.build(context)
      const imageFileRepository = ImageFileRepository.build(context)

      const result = await actionPromisify(makeFeatureProfiles({
        petRepository,
        imageFileRepository,
        taskProcessor: context.globalConfig.taskProcessor
      }))()

      return result
    } catch (err) {
      console.error(`[${moment().format()}] - Error trying to send the pet profiles to the featuring service ${Package.name}: ${util.inspect(err)}`)
    }
  }
})
