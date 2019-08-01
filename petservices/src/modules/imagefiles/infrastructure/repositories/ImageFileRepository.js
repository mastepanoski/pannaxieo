'use strict'

/* const {
  Op
} = require('sequelize') */
const {
  triggerValidationError
} = require('../../../../infrastructure/moduledef/normalizeError')
/* const paginator = require('../../../../infrastructure/datasources/paginatorUtility')
const prepareConds = require('../../../../infrastructure/datasources/prepareCondsUtility') */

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

    return Object.freeze({
      create
    })
  }
}
