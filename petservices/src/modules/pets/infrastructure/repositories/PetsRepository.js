'use strict'

const moment = require('moment')
const {
  Op, literal
} = require('@quickwire/datasources/adaptedSequelize')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const paginator = require('@quickwire/datasources/paginatorUtility')
const prepareConds = require('@quickwire/datasources/prepareCondsUtility')

module.exports = {
  build: function (context) {
    const pet = require('../entities/Pet').build(context.globalConfig.db.connection)

    async function create (data) {
      try {
        const savedPet = await pet.create(
          data, {
            logging: context.globalConfig.logging
          }
        )

        const created = await pet.findOne({
          logging: context.globalConfig.logging,
          include: [{
            association: 'userProfile',
            attributes: {
              exclude: ['updated_at', 'created_at', 'coords']
            }
          }],
          where: {
            id: savedPet.id
          }
        })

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
      id = null,
      ids = null,
      user_profile_id: userProfileId = null,
      pet_type: petType = null,
      profile_type: profileType = null,
      pet_state: petState = null,
      offset = 0,
      page = null,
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
        include: [{
          association: 'userProfile',
          attributes: {
            exclude: ['updated_at', 'created_at']
          }
        }],
        logging: context.globalConfig.logging
      }

      if (!useSpecialFilter) {
        if (id) {
          opts = prepareConds(opts, 'id', Op.eq, id.toLowerCase())
        }

        if (!id && ids && Array.isArray(ids) && ids.length) {
          opts = prepareConds(opts, 'id', Op.in, ids.map(item => item.toLowerCase()))
        }

        if (userProfileId) {
          opts = prepareConds(opts, 'user_profile_id', Op.eq, userProfileId.toLowerCase())
        }

        if (petType) {
          opts = prepareConds(opts, 'pet_type', Op.eq, petType.toLowerCase())
        }

        if (profileType) {
          opts = prepareConds(opts, 'profile_type', Op.eq, profileType.toLowerCase())
        }

        if (petState) {
          opts = prepareConds(opts, 'pet_state', Op.eq, petState.toLowerCase())
        }
      } else {
        opts = require(`./specialFilters/${useSpecialFilter.filter}`)(opts, useSpecialFilter.params)
      }

      const result = await pet.findAndCountAll(opts)
      const collection = result.rows.map(item => item.toJSON())

      return {
        total: result.count,
        offset,
        page,
        limit,
        collection
      }
    }

    async function remove ({ id }) {
      if (!id) {
        triggerValidationError('You should pass the pet ID')
      }

      const where = {
        id: {
          [Op.eq]: id
        }
      }

      const toRemove = await pet.findOne({
        logging: context.globalConfig.logging,
        include: [{
          association: 'userProfile',
          attributes: {
            exclude: ['updated_at', 'created_at']
          }
        }],
        where
      })

      if (!toRemove) {
        triggerValidationError('The pet was not found')
      }

      await pet.destroy({
        logging: context.globalConfig.logging,
        where
      })

      return toRemove.toJSON()
    }

    async function update ({
      id,
      ...restData
    }) {
      if (!id) {
        triggerValidationError('The pet does not exist')
      }

      const toUpdate = await pet.findOne({
        logging: context.globalConfig.logging,
        where: {
          id
        }
      })

      if (!toUpdate) {
        triggerValidationError('The pet does not exist')
      }

      await pet.update(restData, {
        logging: context.globalConfig.logging,
        where: {
          id: {
            [Op.eq]: id
          }
        }
      })

      const updated = await pet.findOne({
        logging: context.globalConfig.logging,
        include: [{
          association: 'userProfile',
          attributes: {
            exclude: ['updated_at', 'created_at']
          }
        }],
        where: {
          id
        }
      })

      return updated.toJSON()
    }

    async function updateState ({
      id,
      pet_state: petState
    }) {
      if (!petState) {
        console.log('UPSSS ' + JSON.stringify({
          id,
          pet_state: petState
        }))
      }
      return this.update({
        id,
        pet_state: petState.toLowerCase()
      })
    }

    async function increaseSuggestions (id) {
      return this.update({
        id,
        total_suggestions: literal('total_suggestions + 1'),
        last_suggestion: moment.utc().toDate()
      })
    }

    return Object.freeze({
      create,
      remove,
      update,
      updateState,
      find,
      increaseSuggestions
    })
  }
}
