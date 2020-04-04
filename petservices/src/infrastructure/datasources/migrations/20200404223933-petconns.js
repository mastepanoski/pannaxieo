'use strict'

const PetConn = require('@naxieo_pet_mods/pets/infrastructure/entities/PetConn')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(PetConn.tableName, PetConn.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(PetConn.tableName)
  }
}
