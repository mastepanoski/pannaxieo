'use strict'

const util = require('util')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')
const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const {
  normalizePet
} = require('../normalizers')

module.exports = ({
  petRepository,
  imageFileRepository
}) => ({
  id
}) => {
  return actionFactory(async () => {
    const petPage = await petRepository.find({
      id
    })

    if (!petPage || !petPage.total) {
      triggerValidationError('The pet profile does not exist')
    }

    const toRemove = await normalizePet(imageFileRepository)(petPage.collection[0])

    await petRepository.remove({ id })

    // Remove the image
    if (petPage.collection[0].image_file_id) {
      try {
        const petImagePage = await imageFileRepository.find({
          id: petPage.collection[0].image_file_id
        })
        const curImage = petImagePage && petImagePage.total ? petImagePage.collection[0] : null

        if (curImage) {
          await imageFileRepository.remove({
            id: curImage.id
          })
        }
      } catch (err) {
        // fail quietly
        console.error('Error removing the pet image: ' + err + ' ---> ' + util.inspect(petPage))
      }
    }

    return toRemove
  })
}
