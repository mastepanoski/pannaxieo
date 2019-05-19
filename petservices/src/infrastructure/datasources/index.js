'use strict'
const Config = require('./config')
const Sequelize = require('sequelize')

module.exports = (debug) => ({
  connection: new Sequelize(Config.database, Config.username, Config.password, {
    host: Config.host,
    dialect: Config.dialect,
    operatorsAliases: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: debug ? console.log : () => { }
  })
})
