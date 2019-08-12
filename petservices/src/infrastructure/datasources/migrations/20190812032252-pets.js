'use strict'

const Pet = require('@naxieo_pet_mods/pets/infrastructure/entities/Pet')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(Pet.tableName, Pet.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(Pet.tableName)
  }
}
