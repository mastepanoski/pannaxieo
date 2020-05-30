'use strict'

const Pet = require('@naxieo_pet_mods/pets/infrastructure/entities/Pet')

const POSADDED_FIELDS = [
  'last_suggestion',
  'total_suggestions'
]

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all(POSADDED_FIELDS.map(pField => queryInterface.addColumn(Pet.tableName, pField, {
      ...Pet.attributes[pField],
      after: 'notification_date'
    })))
  },
  down: (queryInterface, Sequelize) => {
    return Promise.all(POSADDED_FIELDS.map(pField => queryInterface.removeColumn(Pet.tableName, pField)))
  }
}
