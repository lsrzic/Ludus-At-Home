const base = require('./app.json');

module.exports = ({ config }) => {
  const expo = { ...base.expo };
  expo.extra = {
    ...(expo.extra || {}),
    publicDomain: process.env.REPLIT_DEV_DOMAIN || null,
  };
  return { ...config, ...expo };
};
