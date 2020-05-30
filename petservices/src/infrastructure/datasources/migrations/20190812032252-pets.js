'use strict'

const Pet = require('@naxieo_pet_mods/pets/infrastructure/entities/Pet')

const POSADDED_FIELDS = [
  'last_suggestion',
  'total_suggestions'
]

module.exports = {
  up: (queryInterface, Sequelize) => {
    const attrs = {
      ...Pet.attributes
    }

    POSADDED_FIELDS.forEach(field => {
      if (attrs[field]) {
        delete attrs[field]
      }
    })

    return queryInterface.createTable(Pet.tableName, attrs)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(Pet.tableName)
  }
}
