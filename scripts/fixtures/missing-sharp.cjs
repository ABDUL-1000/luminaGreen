// Test-only failure injection for a child production server; never deployed.
/* eslint-disable @typescript-eslint/no-require-imports */
const Module = require('node:module')
const originalLoad = Module._load

Module._load = function (request, parent, isMain) {
  if (request === 'sharp' || request.startsWith('@img/sharp-')) {
    throw new Error('Simulated unavailable Sharp native dependency')
  }
  return originalLoad.call(this, request, parent, isMain)
}
