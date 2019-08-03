'use strict'

const ClImgMistake = require('../../../modules/learner/infrastructure/entities/ClImgMistake')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(ClImgMistake.tableName, ClImgMistake.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(ClImgMistake.tableName)
  }
}
