'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const ImageFileRepository = require('./repositories/ImageFileRepository')

module.exports = moduleFactory({
  name: 'naxieo-pan-images',
  version: '1.0.0',
  setup: setupCtx => {
    setupCtx.context.addDependency('ImageFileRepository', ImageFileRepository.build(setupCtx.context))
  }
})
