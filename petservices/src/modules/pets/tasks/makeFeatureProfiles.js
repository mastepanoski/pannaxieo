'use strict'

const Package = require('@naxieo_petservices/package.json')
/* const moment = require('moment')
const util = require('util')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify') */

// Pet dependencies
// const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')

module.exports = config => ({
  label: 'The task takes the committed profiles and send them to the task processor so it can generate the features from the images.',
  cronTime: '0 */5 * * * *',
  execute: async function () {
    try {
      /* const context = {
        globalConfig: config
      }

      const petsRepository = PetsRepository.build(context) */

      console.warn('Implement makeFeatureProfiles')
    } catch (err) {
      console.error(`Error trying to send the pet profiles to the featuring service ${Package.name}: ${err}`)
    }
  }
})
