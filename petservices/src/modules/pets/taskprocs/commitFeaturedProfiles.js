'use strict'

const Package = require('@naxieo_petservices/package.json')
const moment = require('moment')
const util = require('util')

const taskProcFactory = require('@quickwire/moduledef/taskProcFactory')
const actionPromisify = require('@quickwire/moduledef/providerActionPromisify')

/* Pet dependencies */
const PetsRepository = require('@naxieo_pet_mods/pets/infrastructure/repositories/PetsRepository')
const commitFeatureProfile = require('@naxieo_pet_mods/pets/services/actions/Pet.commitFeatureProfile')

const {
  COMMIT_FEATURED_PROFILE_EVENT
} = require('@quickwire/constants')

module.exports = taskProcFactory(
  config => async ({
    profile_id: profileId,
    op_status: opStatus
  }) => {
    try {
      const context = {
        globalConfig: config
      }

      const petRepository = PetsRepository.build(context)
      const result = await actionPromisify(commitFeatureProfile({ petRepository }))({
        profile_id: profileId,
        op_status: opStatus
      })

      return result
    } catch (err) {
      console.error(`[${moment().format()}] - ${Package.name}: ${util.inspect(err)}`)
    }
  },
  COMMIT_FEATURED_PROFILE_EVENT
)
