'use strict'

const Pack = require('../package.json')
const clear = require('clear')
const chalk = require('chalk')
const figlet = require('figlet')
const inquirer = require('inquirer')
const path = require('path')
const glob = require('glob')
const config = require('./src/infrastructure/config')

clear()

const cmds = glob.sync('**/cli/index.js', {
  cwd: path.resolve('src', 'modules'),
  absolute: true
})

const commands = cmds.reduce((result, current) => {
  const cmd = require(current)(config)

  return [
    ...result,
    ...cmd
  ]
}, [])

commands.push(new inquirer.Separator())
commands.push({
  name: 'Exit',
  action: () => process.exit()
})

console.log(
  chalk.redBright(
    figlet.textSync('PAN') + '\n' + figlet.textSync('Samples Generator')
  )
)
console.log(
  '\n',
  chalk.greenBright(
    'Versión: ' + Pack.version
  )
)
console.log('\n-----------------------------------------------------------------------\n')

const run = async () => {
  const option = await inquirer.prompt([{
    name: 'cmd',
    type: 'list',
    choices: commands.map(item => item.name ? item.name : item)
  }])

  const cmd = commands.find(item => item.name === option.cmd)

  if (cmd) {
    await cmd.action()
  }

  process.exit()
}

run()
