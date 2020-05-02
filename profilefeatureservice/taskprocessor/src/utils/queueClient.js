'use strict'

const config = require('../config')
const queueFactory = require('./queueFactory')(config)

/* Queues */
const comparingQueue = queueFactory(config.queues.comparingQueueName)
const publishingQueue = queueFactory(config.queues.publishingQueueName)
const resultComparingQueue = queueFactory(config.queues.resultComparingQueueName)
const resultPublishingQueue = queueFactory(config.queues.resultPublishingQueueName)

module.exports = {
  getPublishingQueueStatus: () => publishingQueue.client.status,
  getComparingQueue: () => comparingQueue,
  getPublishingQueue: () => publishingQueue,
  getComparingResultQueue: () => resultComparingQueue,
  getFeaturingResultQueue: () => resultPublishingQueue,
  publishFeature: data => {
    return publishingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 5
    })
  },
  calculateFeatureGroupScore: data => {
    return comparingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 5
    })
  },
  publishFeaturingResult: data => {
    return resultPublishingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 5
    })
  },
  publishComparingResult: data => {
    return resultComparingQueue.add(data, {
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 5
    })
  },
  stopAll: async () => {
    /* await publishingQueue.stop()
    await comparingQueue.stop()
    await resultComparingQueue.stop()
    await resultPublishingQueue.stop() */
  },
  cleanAll: async timeAgoMs => {
    /* await publishingQueue.clean(timeAgoMs)
    await comparingQueue.clean(timeAgoMs)
    await resultComparingQueue.clean(timeAgoMs)
    await resultPublishingQueue.clean(timeAgoMs) */
  }
}
