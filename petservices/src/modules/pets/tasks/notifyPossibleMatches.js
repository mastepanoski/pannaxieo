'use strict'

const Package = require('@naxieo_petservices/package.json')
const moment = require('moment')
const util = require('util')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

// Pet dependencies
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')
const PetConnsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetConnsRepository')
const notifyPossibleMatches = require('@naxieo_pet_mods/pets/services/actions/Pet.notifyPossibleMatches')

module.exports = config => ({
  label: 'The task takes the connected pets and send them the best candidates to the users.',
  cronTime: '0 */15 * * * *',
  execute: async function () {
    try {
      const context = {
        globalConfig: config
      }

      const petRepository = PetsRepository.build(context)
      const petConnRepository = PetConnsRepository.build(context)

      const result = await actionPromisify(notifyPossibleMatches({
        petRepository,
        petConnRepository
      }))()

      return result
    } catch (err) {
      console.error(`[${moment().format()}] - Error trying to process the possible matching pets ${Package.name}: ${util.inspect(err)}`)
    }
  }
})
