'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')
const Pet = require('../../../pets/infrastructure/entities/Pet')

const TABLE_NAME = 'pet_conns'
const TABLE_ATTRIBUTES = {
  lost_pet_id: {
    type: Sequelize.UUID,
    primaryKey: true,
    allowNull: false,
    references: {
      model: 'pets',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  found_pet_id: {
    type: Sequelize.UUID,
    primaryKey: true,
    allowNull: false,
    references: {
      model: 'pets',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  s_score: {
    type: Sequelize.FLOAT,
    allowNull: false,
    defaultValue: 0.0
  },
  distance: {
    type: Sequelize.FLOAT,
    allowNull: false,
    defaultValue: 0.0
  },
  c_state: {
    type: Sequelize.STRING(15),
    allowNull: false,
    defaultValue: 'drafted'
  },
  updated_at: Sequelize.DATE,
  created_at: Sequelize.DATE
}

class PetConn extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)
    const pet = Pet.build(connection)

    model.belongsTo(pet, {
      foreignKey: 'lost_pet_id',
      targetKey: 'id',
      as: 'lostPet'
    })

    model.belongsTo(pet, {
      foreignKey: 'found_pet_id',
      targetKey: 'id',
      as: 'foundPet'
    })

    return model
  }
}

module.exports = new PetConn(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
