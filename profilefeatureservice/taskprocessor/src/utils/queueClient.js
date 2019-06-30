'use strict'

const Queue = require('bull')
const config = require('../config')

/* Queues */
const comparingQueue = new Queue(config.queues.comparingQueueName)
const publishingQueue = new Queue(config.queues.publishingQueueName)

module.exports = {
  subscribeComparingQueue: (eventName, callback) => comparingQueue.on(eventName, callback),
  subscribePublishingQueue: (eventName, callback) => publishingQueue.on(eventName, callback),
  subscribeAllQueues: (eventName, callback) => {
    comparingQueue.on(eventName, callback)
    publishingQueue.on(eventName, callback)
  },
  getPublishingQueueStatus: () => publishingQueue.client.status,
  publishFeature: data => {
    return publishingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true
    })
  },
  calculateFeatureGroupScore: data => {
    return comparingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true
    })
  },
  cleanAll: timeAgoMs => {
    publishingQueue.clean(timeAgoMs)
    comparingQueue.clean(timeAgoMs)
  }
}
