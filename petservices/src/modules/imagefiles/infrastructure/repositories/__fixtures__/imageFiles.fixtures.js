'use strict'

const path = require('path')
const glob = require('glob')

function generateImageFiles ({ total = 10 } = {}) {
  const files = glob.sync('*.jpg', {
    cwd: path.resolve('src', 'modules', 'imagefiles', 'infrastructure', 'repositories', '__fixtures__'),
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

const SAMPLE_IMAGE_FILES = generateImageFiles({ total: 10 })

module.exports = {
  SAMPLE_IMAGE_FILES,
  generateImageFiles
}
