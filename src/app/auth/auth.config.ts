const API_GATEWAY_URL = 'https://6p44ayot74.execute-api.us-east-1.amazonaws.com';

export const AUTH_CONFIG = {
  domain: 'https://us-east-19nizpyusg.auth.us-east-1.amazoncognito.com',
  clientId: '6ab1a1mupsgi8d635j89tcuphi',
  redirectUri: window.location.origin,
  logoutUri: window.location.origin,
  scope: 'openid email',
  apiUrls: ['/api', API_GATEWAY_URL],
};

export const API_BASE = window.location.hostname === 'localhost' ? '' : API_GATEWAY_URL;