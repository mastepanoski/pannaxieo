'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')
const UserProfile = require('../../../userprofiles/infrastructure/entities/UserProfile')
const {
  VALID_PET_TYPES,
  VALID_PET_STATES,
  VALID_PET_PROFILE_TYPES
} = require('../constants')

const TABLE_NAME = 'pets'
const TABLE_ATTRIBUTES = {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV1
  },
  coords: {
    type: Sequelize.GEOMETRY('POINT'),
    allowNull: true,
    get: function () {
      const geoPoint = this.getDataValue('coords')
      return (!geoPoint) ? null : [geoPoint.coordinates[1], geoPoint.coordinates[0]]
    },
    set: function (coords) {
      if (!coords) {
        this.setDataValue('coords', null)
      } else {
        this.setDataValue('coords', {
          type: 'Point',
          coordinates: [coords[1], coords[0]]
        })
      }
    },
    validations: {
      isCoordinateArray: function (value) {
        if (!Array.isArray(value) || value.length !== 2) {
          throw new Error('Must be an array with 2 elements')
        }
      }
    }
  },
  pet_type: {
    type: Sequelize.STRING(10),
    allowNull: false,
    validate: {
      isIn: [VALID_PET_TYPES]
    }
  },
  profile_type: {
    type: Sequelize.STRING(10),
    allowNull: false,
    validate: {
      isIn: [VALID_PET_PROFILE_TYPES]
    }
  },
  name: {
    type: Sequelize.STRING(150),
    allowNull: true
  },
  desc: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  pet_state: {
    type: Sequelize.STRING(15),
    defaultValue: 'drafted',
    validate: {
      isIn: [VALID_PET_STATES]
    }
  },
  user_profile_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'user_profiles',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  image_file_id: {
    type: Sequelize.UUID,
    allowNull: true,
    references: {
      model: 'image_files',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'set null'
  },
  notification_date: {
    type: Sequelize.DATE,
    allowNull: true
  },
  last_suggestion: {
    type: Sequelize.DATE,
    allowNull: true
  },
  total_suggestions: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 0
  },
  updated_at: Sequelize.DATE,
  created_at: Sequelize.DATE
}

class Pet extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)
    const userProfile = UserProfile.build(connection)

    model.belongsTo(userProfile, {
      foreignKey: 'user_profile_id',
      targetKey: 'id',
      as: 'userProfile'
    })

    return model
  }
}

module.exports = new Pet(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
