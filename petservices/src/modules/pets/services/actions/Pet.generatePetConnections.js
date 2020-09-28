'use strict'

const moment = require('moment')
const geolib = require('geolib')

const actionFactory = require('@quickwire/moduledef/providerActionFactory')

const {
  CONNECTING_PET_STATE,
  CONNECTED_PET_STATE,
  LOSTPET_PROF_TYPE,
  FOUNDPET_PROF_TYPE
} = require('../../infrastructure/constants')

const DEFAULT_TIME_ELAPSED = 5
const TOTAL_CONNECTING_PETS = 1000
const MAX_CONNECTING_DISTANCE_KMS = 200

const hasBeenActiveForLessThan = (startTime, minutes = DEFAULT_TIME_ELAPSED) => {
  const elapsedTime = moment().diff(moment(startTime), 'minutes')
  return elapsedTime < minutes
}

module.exports = ({
  petRepository,
  petConnRepository,
  taskProcessor
}) => () => {
  /**
   * Algorithm:
   *
   * 1. do until each pet is compared or the task exceed DEFAULT_TIME_ELAPSED minutes =>
   * 2.     pet <- get pet with pet_state equal to 'profiled' or
   *               ('connecting' and updated_at more than DEFAULT TIME ELAPSED * 3 minutes ago), limit to 10 by batch
   * 3.     nNcp <- get the nearest (<= 200 kms) not connected pets of the opposite profile type and with the same pet type
   * 4.     add a drafted connection for each pet in nNcp with pet, putting the distance between pet and nNcp(i)
   * 5.     send current pet and the pets in nNcp in this cycle to the task processor comparing task
   * 6.     switch the current pet state to 'connecting'
   * 7. end do
   */
  return actionFactory(async () => {
    const startTime = Date.now()

    do {
      const currentPetPage = await petRepository.find({
        useSpecialFilter: {
          filter: 'canBeCompared',
          params: {
            elapsedTime: DEFAULT_TIME_ELAPSED * 3
          }
        },
        offset: 0,
        limit: 1
      })

      if (!currentPetPage || !currentPetPage.total) {
        break // END
      }

      const currentPet = currentPetPage.collection[0]

      if (!currentPet) {
        break // END
      }

      // Nearest Not Connected Pets
      const nNcp = await petRepository.find({
        useSpecialFilter: {
          filter: 'nearestNotConnected',
          params: {
            maxDistanceKms: MAX_CONNECTING_DISTANCE_KMS,
            refCoords: currentPet.coords,
            refId: currentPet.id,
            restrictToPetProfile: currentPet.profile_type === LOSTPET_PROF_TYPE ? FOUNDPET_PROF_TYPE : LOSTPET_PROF_TYPE,
            restrictToPetType: currentPet.pet_type
          }
        },
        limit: TOTAL_CONNECTING_PETS,
        offset: 0
      })

      const res = await petRepository.updateState({
        id: currentPet.id,
        pet_state: nNcp && nNcp.total ? CONNECTING_PET_STATE : CONNECTED_PET_STATE
      })

      if (nNcp && nNcp.total) {
        const ids = nNcp.collection.map(({
          id
        }) => id)
        const ignoreIds = []

        for (const curId of ids) {
          const connId = {
            lost_pet_id: currentPet.profile_type === LOSTPET_PROF_TYPE ? currentPet.id : curId,
            found_pet_id: currentPet.profile_type === LOSTPET_PROF_TYPE ? curId : currentPet.id
          }

          const connPage = await petConnRepository.find({
            ...connId,
            offset: 0,
            limit: 1
          })

          if (!connPage || !connPage.total) {
            const curPet = nNcp.collection.find(item => item.id === curId)
            const distance = geolib.getDistance({
              lat: currentPet.coords[0],
              lon: currentPet.coords[1]
            }, {
              lat: curPet.coords[0],
              lon: curPet.coords[1]
            }) / 1000

            await petConnRepository.create({
              ...connId,
              distance
            })
          } else {
            ignoreIds.push(curId)
          }
        }

        await taskProcessor.calculateFeatureGroupScore({
          main_profile_id: currentPet.id,
          main_profile_type: currentPet.profile_type,
          links: ids.filter(id => ignoreIds.indexOf(id) < 0)
        })
      }
    } while (hasBeenActiveForLessThan(startTime))

    return {
      result: true
    }
  })
}
