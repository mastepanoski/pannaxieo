'use strict'

const {
  Op
} = require('@quickwire/datasources/adaptedSequelize')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const paginator = require('@quickwire/datasources/paginatorUtility')
const prepareConds = require('@quickwire/datasources/prepareCondsUtility')

const {
  DRAFTED_PET_CONN_STATE
} = require('../constants')

module.exports = {
  build: function (context) {
    const petConn = require('../entities/PetConn').build(context.globalConfig.db.connection)

    async function create (data) {
      try {
        let created = await petConn.findOne({
          logging: context.globalConfig.logging,
          where: {
            lost_pet_id: data.lost_pet_id.toLowerCase(),
            found_pet_id: data.found_pet_id.toLowerCase()
          }
        })

        if (!created || !created.id) {
          created = await petConn.create(
            {
              lost_pet_id: data.lost_pet_id.toLowerCase(),
              found_pet_id: data.found_pet_id.toLowerCase(),
              c_state: data.c_state ? data.c_state.toLowerCase() : DRAFTED_PET_CONN_STATE,
              distance: data.distance !== null && typeof data.distance === 'number' ? data.distance : Number.POSITIVE_INFINITY,
              s_score: data.s_score !== null && typeof data.s_score === 'number' ? data.s_score : 1
            }, {
              logging: context.globalConfig.logging
            }
          )
        }

        return created.toJSON()
      } catch (err) {
        if (err.message.indexOf('ValidationError') >= 0) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }
    }

    async function find ({
      useSpecialFilter = null,
      found_pet_id: foundPetId = null,
      lost_pet_id: lostPetId = null,
      maxDistance = null,
      minDistance = null,
      minScore = null,
      maxScore = null,
      c_state: cState = null,
      page = null,
      offset = 0,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    }) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      if (page) {
        offset = paginator.calculateOffset(page, limit)
      } else {
        page = paginator.calculatePage(offset, limit)
      }

      let opts = {
        limit,
        offset,
        logging: context.globalConfig.logging
      }

      if (!useSpecialFilter) {
        if (lostPetId) {
          opts = prepareConds(opts, 'lost_pet_id', Op.eq, `${lostPetId}`.toLowerCase())
        }

        if (foundPetId) {
          opts = prepareConds(opts, 'found_pet_id', Op.eq, `${foundPetId}`.toLowerCase())
        }

        if (cState) {
          opts = prepareConds(opts, 'c_state', Op.eq, cState.toLowerCase())
        }

        if (maxDistance !== null) {
          opts = prepareConds(opts, 'distance', Op.lte, parseFloat(maxDistance))
        }

        if (minDistance !== null) {
          opts = prepareConds(opts, 'distance', Op.gte, parseFloat(minDistance))
        }

        if (maxScore !== null) {
          opts = prepareConds(opts, 's_score', Op.lte, parseFloat(maxScore))
        }

        if (minScore !== null) {
          opts = prepareConds(opts, 's_score', Op.gte, parseFloat(minScore))
        }
      } else {
        opts = require(`./specialFilters/${useSpecialFilter.filter}`)(opts, useSpecialFilter.params)
      }

      const result = await petConn.findAndCountAll(opts)
      const collection = result.rows.map(item => item.toJSON())

      return {
        total: result.count,
        offset,
        page,
        limit,
        collection
      }
    }

    async function remove ({
      lost_pet_id: lostPetId = null,
      found_pet_id: foundPetId = null
    }) {
      if (!lostPetId && !foundPetId) {
        triggerValidationError('You should pass the pet connection ID')
      }

      const where = {}

      if (lostPetId) {
        where.lost_pet_id = lostPetId.toLowerCase()
      }

      if (foundPetId) {
        where.found_pet_id = foundPetId.toLowerCase()
      }

      const toRemove = await petConn.findOne({
        logging: context.globalConfig.logging,
        where
      })

      if (toRemove) {
        await petConn.destroy({
          logging: context.globalConfig.logging,
          where
        })

        return toRemove.toJSON()
      } else {
        return null
      }
    }

    async function update ({
      lost_pet_id: lostPetId,
      found_pet_id: foundPetId,
      ...restData
    }) {
      if (!lostPetId || !foundPetId) {
        triggerValidationError('The pet connection does not exist')
      }

      const toUpdate = await petConn.findOne({
        logging: context.globalConfig.logging,
        where: {
          lost_pet_id: lostPetId,
          found_pet_id: foundPetId
        }
      })

      if (!toUpdate) {
        triggerValidationError('The pet connection does not exist')
      }

      await petConn.update(restData, {
        logging: context.globalConfig.logging,
        where: {
          lost_pet_id: lostPetId,
          found_pet_id: foundPetId
        }
      })

      const updated = await petConn.findOne({
        logging: context.globalConfig.logging,
        where: {
          lost_pet_id: lostPetId,
          found_pet_id: foundPetId
        }
      })

      return updated.toJSON()
    }

    async function updateState ({
      lost_pet_id: lostPetId,
      found_pet_id: foundPetId,
      c_state: petConnState
    }) {
      return this.update({
        lost_pet_id: lostPetId,
        found_pet_id: foundPetId,
        c_state: petConnState.toLowerCase()
      })
    }

    return Object.freeze({
      create,
      remove,
      update,
      updateState,
      find
    })
  }
}
