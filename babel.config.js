module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Inlines process.env.X (and `import {X} from '@env'`) from .env at bundle time.
  plugins: [['module:react-native-dotenv', { moduleName: '@env', path: '.env', safe: false, allowUndefined: true }]],
};
