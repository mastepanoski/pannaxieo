'use strict'

const Sequelize = require('sequelize')
const ModelBuilder = require('../../../../infrastructure/datasources/modelBuilder')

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
      const geoPoint = this.getDataValue('position')
      return (!geoPoint) ? null : geoPoint.coordinates
    },
    set: function (coords) {
      if (!coords) {
        this.setDataValue('position', null)
      } else {
        this.setDataValue('position', {
          type: 'Point',
          coordinates: coords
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
    allowNull: false
  },
  profile_type: {
    type: Sequelize.STRING(10),
    allowNull: false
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
    allowNull: false,
    defaultValue: 'drafted'
  },
  user_profile_id: {
    type: Sequelize.UUID,
    allowNull: false
  },
  image_file_id: {
    type: Sequelize.UUID,
    allowNull: false
  },
  notification_date: {
    type: Sequelize.DATEONLY,
    allowNull: true
  },
  updated_at: Sequelize.DATE,
  created_at: Sequelize.DATE
}

module.exports = new ModelBuilder(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
