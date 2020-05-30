'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')

const TABLE_NAME = 'user_profiles'
const TABLE_ATTRIBUTES = {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV1
  },
  name: {
    type: Sequelize.STRING(255),
    allowNull: true,
    defaultValue: null
  },
  address: {
    type: Sequelize.STRING(255),
    allowNull: true,
    defaultValue: null
  },
  phone: {
    type: Sequelize.STRING(255),
    allowNull: true,
    defaultValue: null
  },
  user_uid: {
    type: Sequelize.STRING(128),
    allowNull: false
  },
  suspended: {
    type: Sequelize.BOOLEAN,
    allowNull: false
  },
  updated_at: Sequelize.DATE,
  created_at: Sequelize.DATE
}

class UserProfile extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)

    return model
  }
}

module.exports = new UserProfile(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
