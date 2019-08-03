'use strict'

const {
  Op
} = require('sequelize')
const {
  triggerValidationError
} = require('../../../../infrastructure/moduledef/normalizeError')
const paginator = require('../../../../infrastructure/datasources/paginatorUtility')
const prepareConds = require('../../../../infrastructure/datasources/prepareCondsUtility')

module.exports = {
  build: function (context) {
    const clImgMistake = require('../entities/ClImgMistake').build(context.config.db.connection)

    async function create ({
      image_file_id: imageFileId,
      pet_type: petType
    }) {
      if (!imageFileId || !petType) {
        triggerValidationError('You must provide an image file id and the correct pet type')
      }

      try {
        const savedImgMistake = await clImgMistake.create(
          {
            image_file_id: imageFileId,
            pet_type: petType
          },
          {
            logging: context.config.logging
          }
        )

        return savedImgMistake.toJSON()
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
      image_file_id: imageFileId = null
    }) {
      if (!id && !imageFileId) {
        triggerValidationError('You must provide the ID or image file ID')
      }

      const where = {
        [id ? 'id' : 'image_file_id']: {
          [Op.eq]: id || imageFileId
        }
      }

      const toRemove = await clImgMistake.findOne({
        logging: context.config.logging,
        where
      })

      if (!toRemove) {
        triggerValidationError('The image mistake was not found')
      }

      await clImgMistake.destroy({
        logging: context.config.logging,
        where
      })

      return toRemove.toJSON()
    }

    async function find ({
      id = null,
      image_file_id: imageFileId = null,
      pet_type: petType = null,
      page = 1,
      limit = paginator.DEFAULT_LIMIT_PER_PAGE
    } = {}) {
      limit = limit || paginator.DEFAULT_LIMIT_PER_PAGE

      const offset = paginator.calculateOffset(page, limit)
      let opts = {
        limit,
        offset,
        logging: context.config.logging
      }

      if (id) {
        opts = prepareConds(opts, 'id', Op.eq, id)
      }

      if (imageFileId) {
        opts = prepareConds(opts, 'image_file_id', Op.eq, imageFileId)
      }

      if (petType) {
        opts = prepareConds(opts, 'pet_type', Op.eq, petType)
      }

      const result = await clImgMistake.findAndCountAll(opts)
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
      find
    })
  }
}
