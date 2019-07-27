'use strict'

const UserProfile = require('../../../modules/userprofiles/infrastructure/entities/UserProfile')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(UserProfile.tableName, UserProfile.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(UserProfile.tableName)
  }
}
