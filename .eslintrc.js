module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // The screens deliberately reload on focus with stable callbacks.
    'react-hooks/exhaustive-deps': 'warn',
  },
};
