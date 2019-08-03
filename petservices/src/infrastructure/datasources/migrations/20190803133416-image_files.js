'use strict'

const ImageFile = require('../../../modules/imagefiles/infrastructure/entities/ImageFile')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(ImageFile.tableName, ImageFile.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(ImageFile.tableName)
  }
}
