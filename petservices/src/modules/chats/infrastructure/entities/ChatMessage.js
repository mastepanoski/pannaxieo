'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')
const Pet = require('../../../pets/infrastructure/entities/Pet')
const UserProfile = require('../../../userprofiles/infrastructure/entities/UserProfile')

const TABLE_NAME = 'chat_messages'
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
  found_pet_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'pets',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  body: {
    type: Sequelize.TEXT,
    allowNull: false
  },
  from_user_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'user_profiles',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  to_user_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'user_profiles',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  created_at: Sequelize.DATE
}

class ChatMessage extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)
    const pet = Pet.build(connection)
    const userProfile = UserProfile.build(connection)

    model.belongsTo(pet, {
      foreignKey: 'lost_pet_id',
      targetKey: 'id',
      as: 'lostPet'
    })

    model.belongsTo(userProfile, {
      foreignKey: 'from_user_id',
      targetKey: 'id',
      as: 'fromUser'
    })

    model.belongsTo(pet, {
      foreignKey: 'to_user_id',
      targetKey: 'id',
      as: 'toUser'
    })

    return model
  }
}

module.exports = new ChatMessage(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: false
})
