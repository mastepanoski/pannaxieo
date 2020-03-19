'use strict'

const path = require('path')
const glob = require('glob')

function generateImageFiles () {
  const files = glob.sync('*.jpg', {
    cwd: path.resolve('src', 'modules', 'pets', 'infrastructure', 'controllers', '__fixtures__'),
    absolute: true
  })
  const imageFiles = []

  for (const filename of files) {
    imageFiles.push({
      filename
    })
  }

  return imageFiles
}

const SAMPLE_IMAGE_FILES = generateImageFiles()

module.exports = {
  SAMPLE_IMAGE_FILES
}
