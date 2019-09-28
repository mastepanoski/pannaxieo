'use strict'

const {
  Op
} = require('sequelize')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const paginator = require('@quickwire/datasources/paginatorUtility')
const prepareConds = require('@quickwire/datasources/prepareCondsUtility')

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

        return savedProfile.toJSON()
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
          id
        }
      } else {
        where = [{
          lost_pet_id: lostPetId
        }, {
          found_pet_id: foundPetId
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

      return toRemove.toJSON()
    }

    async function update ({ id, ...restData }) {
      const toUpdate = await chatMessage.findOne({
        logging: context.globalConfig.logging,
        where: {
          id
        }
      })

      if (!toUpdate) {
        triggerValidationError('The user profile does not exist')
      }

      await chatMessage.update(restData, {
        logging: context.globalConfig.logging,
        where: {
          id
        }
      })

      const updated = await chatMessage.findOne({
        logging: context.globalConfig.logging,
        where: {
          id
        }
      })

      return updated.toJSON()
    }

    async function findMessageGroups ({
      user_profile_id: userProfileId,
      page = 1,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      if (!userProfileId) {
        throw new Error('You should provide the user profile ID')
      }

      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      const offset = paginator.calculateOffset(page, limit)
      const opts = {
        limit,
        offset,
        logging: context.globalConfig.logging,
        where: {
          [Op.or]: [
            {
              from_user_id: userProfileId
            },
            {
              to_user_id: userProfileId
            }
          ]
        },
        order: [
          ['created_at', 'DESC']
        ]
      }

      const result = await chatMessage.findAndCountAll(opts)
      const collection = result.rows.map(item => item.toJSON())

      return {
        total: result.count,
        page,
        limit,
        collection
      }
    }

    async function find ({
      id = null,
      found_pet_id: foundPetId = null,
      lost_pet_id: lostPetId = null,
      sort = 'asc',
      page = 1,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      const offset = paginator.calculateOffset(page, limit)
      let opts = {
        limit,
        offset,
        logging: context.globalConfig.logging,
        order: [
          ['created_at', 'DESC']
        ],
        group: [
          'lost_pet_id',
          'found_pet_id'
        ]
      }

      if (id) {
        opts = prepareConds(opts, 'id', Op.like, id)
      }

      if (foundPetId) {
        opts = prepareConds(opts, 'found_pet_id', Op.like, foundPetId)
      }

      if (lostPetId) {
        opts = prepareConds(opts, 'lost_pet_id', Op.like, lostPetId)
      }

      if (sort && sort.toUpperCase() === 'ASC') {
        opts.order = [
          ['created_at', 'ASC']
        ]
      }

      const result = await chatMessage.findAndCountAll(opts)
      const collection = result.rows.map(item => item.toJSON())

      return {
        total: result.count,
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
