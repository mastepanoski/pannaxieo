'use strict'
const path = require('path')
const { v4: uuidv4 } = require('uuid')
const sharp = require('sharp')
const fs = require('fs-extra')

module.exports = function (uploadDir, autoRename = true) {
  async function uploadAndResize (stream, filename, {
    width = 448
  } = {}) {
    const filenameExt = filename
      .split('.')
      .pop()
    const newFilename = autoRename ? uuidv4() + '.' + filenameExt : filename

    fs.ensureDirSync(path.resolve(uploadDir))

    const destPath = path.join(uploadDir, newFilename)

    return new Promise((resolve, reject) => {
      const chunks = []

      stream.on('data', chunk => {
        chunks.push(chunk)
      })

      stream.on('end', async (err) => {
        if (err) {
          reject(err)
        } else {
          try {
            await sharp(Buffer.concat(chunks)).resize(width, null).toFile(destPath)
            resolve(newFilename)
          } catch (err) {
            reject(err)
          }
        }
      })
    })
  }

  return Object.freeze({
    uploadAndResize
  })
}
