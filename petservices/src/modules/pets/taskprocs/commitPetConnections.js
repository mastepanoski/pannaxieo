'use strict'

const Package = require('@naxieo_petservices/package.json')
const moment = require('moment')
const util = require('util')

const taskProcFactory = require('@quickwire/moduledef/taskProcFactory')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

/* Pet dependencies */
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')
const PetConnsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetConnsRepository')
const commitPetConnections = require('@naxieo_pet_mods/pets/services/actions/Pet.commitPetConnections')

const {
  COMMIT_COMPARED_PROFILES_EVENT
} = require('@quickwire/constants')

module.exports = taskProcFactory(
  config => async ({
    main_profile_id: mainProfileId,
    linkScores
  }) => {
    try {
      const context = {
        globalConfig: config
      }

      const petRepository = PetsRepository.build(context)
      const petConnRepository = PetConnsRepository.build(context)

      const result = await actionPromisify(commitPetConnections({
        petRepository,
        petConnRepository
      }))({
        main_profile_id: mainProfileId,
        scores: linkScores
      })

      return result
    } catch (err) {
      console.error(`[${moment().format()}] - ${Package.name}: ${util.inspect(err)}`)
    }
  },
  COMMIT_COMPARED_PROFILES_EVENT
)
