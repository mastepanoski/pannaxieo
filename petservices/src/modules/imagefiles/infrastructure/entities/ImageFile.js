'use strict'

const Sequelize = require('@quickwire/datasources/adaptedSequelize')
const ModelBuilder = require('@quickwire/datasources/modelBuilder')

const TABLE_NAME = 'image_files'
const TABLE_ATTRIBUTES = {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV1
  },
  filename: {
    type: Sequelize.STRING(2048),
    allowNull: false
  },
  created_at: Sequelize.DATE
}

class ImageFile extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)

    return model
  }
}

module.exports = new ImageFile(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  // Disable updateAt timestamp
  updatedAt: false
})
