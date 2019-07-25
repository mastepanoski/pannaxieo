'use strict'

const Sequelize = require('sequelize')
const ModelBuilder = require('../../../../infrastructure/datasources/modelBuilder')
const ImageFile = require('../../../imagefiles/infrastructure/entities/ImageFile')

const TABLE_NAME = 'cl_img_mistakes'
const TABLE_ATTRIBUTES = {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV1
  },
  pet_type: {
    type: Sequelize.STRING(10),
    allowNull: false
  },
  image_file_id: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: 'image_files',
      key: 'id'
    },
    onUpdate: 'cascade',
    onDelete: 'restrict'
  },
  created_at: Sequelize.DATE
}

class ClImgMistake extends ModelBuilder {
  build (connection) {
    const model = super.build(connection)
    const imageFile = ImageFile.build(connection)

    model.belongsTo(imageFile, {
      foreignKey: 'image_file_id',
      targetKey: 'id',
      as: 'imageFile'
    })

    return model
  }
}

module.exports = new ClImgMistake(TABLE_NAME, TABLE_ATTRIBUTES, {
  charset: 'utf8',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
