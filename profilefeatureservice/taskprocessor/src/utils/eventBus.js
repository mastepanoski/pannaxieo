'use strict'

const nats = require('nats')
const config = require('../config')

const TIMEOUT = 10 * 1000 // 10s
const COMPARED_RESULT_QUEUE = 'pannaxieo.comparedResults'
const PUBLISHED_RESULT_QUEUE = 'pannaxieo.featuredResults'
const COMPARING_QUEUE = 'pannaxieo.comparingQueue'
const PUBLISHING_QUEUE = 'pannaxieo.publishingQueue'

module.exports = function () {
  const nc = nats.connect({
    name: 'Pan.Naxieo ProfileFeatureService EventBus Client',
    url: config.eventBus.host,
    json: true,
    timeout: TIMEOUT
    // pingInterval: 20*1000, //20s
    // maxPingOut: 5,
    // noEcho: true,
    // pedantic: true,
    // verbose: true
  })

  nc.on('connect', () => {
    console.log(`[${Date.now()}] - Connected to ${nc.currentServer.url.host}`)
  })

  nc.on('error', err => {
    console.error(`[${Date.now()}] - Error [' + nc.currentServer + ']: ${err}`)
  })

  const subscriptions = []

  return Object.freeze({
    subscribeComparedResult: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.COMPARED_PET_EVENT, {
          queue: COMPARED_RESULT_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    subscribeFeaturedResult: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.PUBLISHED_PET_EVENT, {
          queue: PUBLISHED_RESULT_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    subscribePublishingEvent: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.PUBLISHING_PET_EVENT, {
          queue: PUBLISHING_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    subscribeComparingEvent: callback => {
      subscriptions.push(
        nc.subscribe(config.eventBus.COMPARING_PET_EVENT, {
          queue: COMPARING_QUEUE
        }, (msg, reply) => {
          callback(msg)
          if (reply) {
            nc.publish(reply, 'ok')
          }
        })
      )
    },
    publishFeature: data => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.PUBLISHING_PET_EVENT,
        data,
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    calculateFeatureGroupScore: data => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.COMPARING_PET_EVENT,
        data,
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    publishFeaturingResult: data => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.PUBLISHED_PET_EVENT,
        data,
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    publishComparingResult: data => new Promise((resolve, reject) => {
      const inbox = nc.createInbox()
      nc.publish(
        config.eventBus.COMPARED_PET_EVENT,
        data,
        inbox
      )
      const timer = setTimeout(reject, TIMEOUT)
      const sub = nc.subscribe(inbox, () => {
        clearTimeout(timer)
        nc.unsubscribe(sub)
        resolve()
      })
    }),
    stopAll: () => new Promise(resolve => {
      nc.flush(() => {
        nc.close()
        console.log('EventBus closed.')
        resolve()
      })
    }),
    cleanAll: () => new Promise(resolve => {
      nc.flush(() => {
        resolve()
      })
    }),
    unsubscribeAll: () => {
      subscriptions.forEach(sub => nc.unsubscribe(sub))
    }
  })
}
