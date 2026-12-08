// Makes `require()` return the function itself in Node and in bundlers alike,
// which ignore Node's ESM interop. Copied into `dist/` by `npm run build`.
// eslint-disable-next-line n/no-missing-require -- Resolves once in `dist/`.
module.exports = require('./main.js').default
