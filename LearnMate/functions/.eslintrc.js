module.exports = {
  env: {
    node: true,   // allow require, exports, module
    es2021: true
  },
  extends: ["eslint:recommended"], // remove "google"
  rules: {
    "no-unused-vars": "off",   // disable noisy warnings
    "no-undef": "off"          // avoid blocking on require/module
  }
};
