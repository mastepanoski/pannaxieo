'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  normalizeCandidatePet
} = require('../../normalizers')

const {
  LOSTPET_PROF_TYPE
} = require('../../../infrastructure/constants')

module.exports = ({
  petRepository,
  petConnRepository,
  imageFileRepository
}) => ({
  id,
  profile_type: profileType
}) => {
  return actionFactory(async () => {
    const connPage = await petConnRepository.find({
      useSpecialFilter: {
        filter: 'wasMatched',
        params: {
          [`${(profileType === LOSTPET_PROF_TYPE ? 'lost' : 'found')}_pet_id`]: id
        }
      },
      offset: 0,
      page: 1,
      limit: 100
    })

    if (!connPage || !connPage.total) {
      return {
        collection: []
      }
    }

    let petPage = await petRepository.find({
      ids: connPage.collection.map(pet => pet[`${(profileType === LOSTPET_PROF_TYPE ? 'found' : 'lost')}_pet_id`]),
      offset: 0,
      page: 1,
      limit: 100
    })

    if (petPage.total) {
      petPage = {
        collection: await Promise.all(petPage.collection.map(normalizeCandidatePet(imageFileRepository, connPage.collection)))
      }
    } else {
      petPage = {
        collection: []
      }
    }

    return petPage
  })
}
