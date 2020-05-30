'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')
const Pet = require('../../../pets/infrastructure/entities/Pet')

const TABLE_NAME = 'suggestion_blocks'
const TABLE_ATTRIBUTES = {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV1
  },
  lost_pet_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'pets',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  sb_state: {
    type: Sequelize.STRING(15),
    allowNull: false,
    defaultValue: 'drafted'
  },
  found_pets: {
    type: Sequelize.JSON,
    allowNull: false
  },
  created_at: Sequelize.DATE
}

class SuggestionBlock extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)
    const pet = Pet.build(connection)

    model.belongsTo(pet, {
      foreignKey: 'lost_pet_id',
      targetKey: 'id',
      as: 'lostPet'
    })

    return model
  }
}

module.exports = new SuggestionBlock(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at'
})
