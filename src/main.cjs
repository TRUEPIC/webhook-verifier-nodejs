// The CommonJS entry, so `require()` returns the function itself (with the
// error class attached) in Node and in bundlers like esbuild alike. Copied into
// `dist/` by `npm run build`, next to the ESM build it loads.
// eslint-disable-next-line n/no-missing-require -- Resolves once in `dist/`.
module.exports = require('./main.js').default
