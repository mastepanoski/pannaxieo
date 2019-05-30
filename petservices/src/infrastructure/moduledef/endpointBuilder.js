'use strict'

const buildMethod = method => endpoint => ({
  ...endpoint,
  method
})

module.exports = {
  doGET: buildMethod('GET'),
  doPOST: buildMethod('POST'),
  doPUT: buildMethod('PUT'),
  doDELETE: buildMethod('DELETE')
}
