'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const ImageClassifier = require('../lib/ImageClassifier')

module.exports = function ({ globalConfig }) {
  const classifier = new ImageClassifier({
    apiBaseURL: globalConfig.classifierAPI.apiBaseURL
  })

  return {
    classify: imageUrl => actionFactory(() => classifier.classify(imageUrl)),
    markToRetrain: ({ imageUrl, petType }) => actionFactory(() => classifier.markToRetrain({ imageUrl, petType }))
  }
}
