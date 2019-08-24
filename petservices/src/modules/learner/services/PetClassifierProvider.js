'use strict'

// const actionFactory = require('@quickwire/moduledef/providerActionFactory')

module.exports = function (config) {
  return {
    /* classify: imageUrl => actionFactory(async () => {
     try {
        const petType = await classifier.classify(path.join(UPLOAD_DIR, savedFile))

        const result = {
          id: uuidv1(),
          imagefile: savedFile,
          pettype: petType.label
        }

        const savedModel = await LostPetModel.create(result, {
          logging: config.logging
        })
        return {
          ...savedModel.toJSON(),
          score: imageScorer.calculateScore(petType.score)
        }
      } catch (err) {
        throw Error('Error saving lost pet: ' + err.stack)
      }
    }) */
  }
}
