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
  profile_type: profileType,
  offset = 0,
  page = null,
  limit = 10
}) => {
  return actionFactory(async () => {
    const connPage = await petConnRepository.find({
      [`${(profileType === LOSTPET_PROF_TYPE ? 'lost' : 'found')}_pet_id`]: id,
      useSpecialFilter: {
        filter: 'wasMatched'
      },
      offset,
      page,
      limit
    })

    if (!connPage || !connPage.total) {
      return {
        total: 0,
        offset,
        page: page || 1,
        limit,
        collection: []
      }
    }

    let petPage = await petRepository.find({
      ids: connPage.collection.map(pet => pet[`${(profileType === LOSTPET_PROF_TYPE ? 'found' : 'lost')}_pet_id`]),
      offset,
      page,
      limit
    })

    if (petPage.total) {
      petPage = {
        ...petPage,
        page: petPage.page || 1,
        collection: await Promise.all(petPage.collection.map(normalizeCandidatePet(imageFileRepository, connPage.collection)))
      }
    } else {
      petPage = {
        total: 0,
        offset: 0,
        page: 1,
        limit: 10,
        collection: []
      }
    }

    return petPage
  })
}
