'use strict'

module.exports = config => {
  const queueFactory = require('./queueFactory')(config)

  /* Queues */
  const comparingQueue = queueFactory(config.queues.comparingQueueName)
  const publishingQueue = queueFactory(config.queues.publishingQueueName)
  const resultComparingQueue = queueFactory(config.queues.resultComparingQueueName)
  const resultPublishingQueue = queueFactory(config.queues.resultPublishingQueueName)

  return {
    getComparingResultQueue: () => resultComparingQueue,
    getFeaturingResultQueue: () => resultPublishingQueue,
    publishFeature: ({
      image_url: imageUrl,
      profile_id: profileId,
      profile_type: profileType
    }) => {
      return publishingQueue.add({
        imageUrl,
        profileId,
        profileType
      }, {
        removeOnComplete: true,
        removeOnFail: true,
        attempts: 5
      })
    },
    calculateFeatureGroupScore: ({
      main_profile_id: mainProfileId,
      main_profile_type: mainProfileType,
      links
    }) => {
      return comparingQueue.add({
        mainProfileId,
        mainProfileType,
        links
      }, {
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
}
