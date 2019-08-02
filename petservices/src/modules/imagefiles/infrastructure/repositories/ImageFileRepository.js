'use strict'

const fs = require('fs-extra')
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
    const imageFile = require('../entities/ImageFile').build(context.config.db.connection)
    const fileUploader = require('../lib/fileUploader')(context.config.uploadDir)

    async function create ({
      dataStream,
      filename,
      options = {
        widthResize: 448
      }
    }) {
      try {
        const savedFilename = await fileUploader.uploadAndResize(
          dataStream,
          filename,
          options && options.widthResize
        )
        const savedProfile = await imageFile.create(
          {
            filename: savedFilename
          },
          {
            logging: context.config.logging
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

    async function remove ({ id }) {
      if (!id) {
        triggerValidationError('You should pass the image ID to remove')
      }

      const where = {
        id: {
          [Op.eq]: id
        }
      }

      const toRemove = await imageFile.findOne({
        logging: context.config.logging,
        where
      })

      if (!toRemove) {
        triggerValidationError('The image was not found')
      }

      fs.remove(toRemove.filename, err => {
        if (err) {
          return console.error(err)
        }
      })

      await imageFile.destroy({
        logging: context.config.logging,
        where
      })

      return toRemove.toJSON()
    }

    async function find ({
      id = null,
      filename = null,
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

      if (filename) {
        opts = prepareConds(opts, 'filename', Op.like, `%${filename}%`)
      }

      const result = await imageFile.findAndCountAll(opts)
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
