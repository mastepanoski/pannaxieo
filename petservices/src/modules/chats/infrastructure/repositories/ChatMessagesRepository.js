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
  normalizeId,
  normalizeRepoData: normalizeResult
} = require('@naxieo_petservices/src/lib/utils/dataNormalizers')

module.exports = {
  build: function (context) {
    const chatMessage = require('../entities/ChatMessage').build(context.globalConfig.db.connection)

    async function create (data) {
      try {
        const savedProfile = await chatMessage.create(
          data,
          {
            logging: context.globalConfig.logging
          }
        )

        return normalizeResult(savedProfile)
      } catch (err) {
        if (err.message.indexOf('ValidationError') >= 0) {
          triggerValidationError(err.message)
        } else {
          throw err
        }
      }
    }

    async function remove ({
      id = null,
      lost_pet_id: lostPetId = null,
      found_pet_id: foundPetId = null
    }) {
      if (!id && (!lostPetId || !foundPetId)) {
        triggerValidationError('You should pass the message ID or lost pet and found pet UIDs')
      }

      let where = {}

      if (id) {
        where = {
          id: normalizeId(id)
        }
      } else {
        where = [{
          lost_pet_id: normalizeId(lostPetId)
        }, {
          found_pet_id: normalizeId(foundPetId)
        }]
      }

      const toRemove = await chatMessage.findOne({
        logging: context.globalConfig.logging,
        where
      })

      if (!toRemove) {
        triggerValidationError('The chat message was not found')
      }

      await chatMessage.destroy({
        logging: context.globalConfig.logging,
        where
      })

      return normalizeResult(toRemove)
    }

    async function update ({ id, ...restData }) {
      const toUpdate = await chatMessage.findOne({
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      if (!toUpdate) {
        triggerValidationError('The user profile does not exist')
      }

      await chatMessage.update(restData, {
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      const updated = await chatMessage.findOne({
        logging: context.globalConfig.logging,
        where: {
          id: normalizeId(id)
        }
      })

      return normalizeResult(updated)
    }

    async function findMessageGroups ({
      user_profile_id: userProfileId
    } = {}) {
      if (!userProfileId) {
        throw new Error('You should provide the user profile ID')
      }

      const opts = {
        logging: context.globalConfig.logging,
        attributes: [
          'lost_pet_id',
          'found_pet_id',
          'from_user_id',
          'to_user_id'
        ],
        where: {
          [Op.or]: [
            {
              from_user_id: normalizeId(userProfileId)
            },
            {
              to_user_id: normalizeId(userProfileId)
            }
          ]
        },
        group: [
          'lost_pet_id',
          'found_pet_id',
          'from_user_id',
          'to_user_id'
        ]
      }

      const result = await chatMessage.findAll(opts)
      const collection = result.map(item => item.toJSON())

      return {
        collection: collection.filter((item, idx) => {
          return collection.findIndex(toSrch => {
            if (
              item.lost_pet_id === toSrch.lost_pet_id &&
              item.found_pet_id === toSrch.found_pet_id
            ) {
              const possibilities = [
                toSrch.from_user_id + '-' + toSrch.to_user_id,
                toSrch.to_user_id + '-' + toSrch.from_user_id
              ]

              return possibilities.indexOf(item.from_user_id + '-' + item.to_user_id) >= 0 ||
                possibilities.indexOf(item.to_user_id + '-' + item.from_user_id) >= 0
            } else {
              return false
            }
          }) === idx
        }).map(item => ({
          lost_pet_id: item.lost_pet_id,
          found_pet_id: item.found_pet_id,
          to_user_id: item.from_user_id === userProfileId ? item.to_user_id : item.from_user_id
        }))
      }
    }

    async function find ({
      id = null,
      found_pet_id: foundPetId = null,
      lost_pet_id: lostPetId = null,
      sort = 'asc',
      page = null,
      offset = 0,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      if (page) {
        offset = paginator.calculateOffset(page, limit)
      } else {
        page = paginator.calculatePage(offset, limit)
      }

      let opts = {
        limit,
        offset,
        logging: context.globalConfig.logging,
        order: [
          ['created_at', 'DESC']
        ]
      }

      if (id) {
        opts = prepareConds(opts, 'id', Op.eq, normalizeId(id))
      }

      if (foundPetId) {
        opts = prepareConds(opts, 'found_pet_id', Op.eq, normalizeId(foundPetId))
      }

      if (lostPetId) {
        opts = prepareConds(opts, 'lost_pet_id', Op.eq, normalizeId(lostPetId))
      }

      if (sort) {
        opts.order = [
          ['created_at', sort.toUpperCase()]
        ]
      }

      const result = await chatMessage.findAndCountAll(opts)
      const collection = result.rows.map(normalizeResult)

      return {
        total: result.count,
        offset,
        page,
        limit,
        collection
      }
    }

    return Object.freeze({
      create,
      remove,
      update,
      find,
      findMessageGroups
    })
  }
}
