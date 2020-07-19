'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  normalizeCandidatePet
} = require('../../normalizers')

const {
  SENT_PET_CONN_STATE
} = require('../../../infrastructure/constants')

module.exports = ({
  petRepository,
  petConnRepository,
  imageFileRepository
}) => ({
  lost_pet_id: lostPetId,
  offset = 0,
  page = null,
  limit = 10
}) => {
  return actionFactory(async () => {
    const connPage = await petConnRepository.find({
      lost_pet_id: lostPetId,
      c_state: SENT_PET_CONN_STATE,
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
      ids: connPage.collection.map(pet => pet.found_pet_id),
      offset,
      page,
      limit
    })

    if (petPage.total) {
      petPage = {
        ...petPage,
        collection: await Promise.all(petPage.collection.map(normalizeCandidatePet(imageFileRepository, connPage.collection)))
      }
    }

    return petPage
  })
}
