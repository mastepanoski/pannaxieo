'use strict'

const Queue = require('queue')
const config = require('config')

/* Queues */
const comparingQueue = new Queue(config.queues.comparingQueueName)
const publishingQueue = new Queue(config.queues.publishingQueueName)

module.exports = {
  publishFeature: data => publishingQueue.add(data),
  calculateFeatureGroupScore: data => comparingQueue.add(data)
}
