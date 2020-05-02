'use strict'

const Package = require('@naxieo_petservices/package.json')
const moment = require('moment')
const util = require('util')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

// Pet dependencies
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')
const PetConnsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetConnsRepository')
const generatePetConnections = require('@naxieo_pet_mods/pets/services/actions/Pet.generatePetConnections')

module.exports = config => ({
  label: 'The task takes the profiled pets and send them to the task processor so it can generate the connections between profiles.',
  cronTime: '0 */12 * * * *',
  execute: async function () {
    try {
      const context = {
        globalConfig: config
      }

      const petRepository = PetsRepository.build(context)
      const petConnRepository = PetConnsRepository.build(context)

      const result = await actionPromisify(generatePetConnections({
        petRepository,
        petConnRepository,
        taskProcessor: context.globalConfig.taskProcessor
      }))()

      return result
    } catch (err) {
      console.error(`[${moment().format()}] - Error trying to send the pet profiles to the comparing service ${Package.name}: ${util.inspect(err)}`)
    }
  }
})
