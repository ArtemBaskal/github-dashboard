import log from 'utils/log';

const AUTHORIZATION_URL = 'https://github.com/login/oauth/authorize';
const CLIENT_META_NAME = 'github-client-id';
const REDIRECT_META_NAME = 'github-redirect-uri';
const SCOPE_META_NAME = 'github-oauth-scope';
export const OAUTH_STATE_STORAGE_KEY = 'github_oauth_state';

const readMetaContent = (name: string): string | undefined => {
  if (typeof document === 'undefined') {
    return undefined;
  }

  const meta = document.querySelector(`meta[name="${name}"]`);

  return meta ? meta.getAttribute('content') || undefined : undefined;
};

const getClientId = (): string | undefined => {
  const envValue = process.env.REACT_APP_GITHUB_CLIENT_ID;
  if (envValue) {
    return envValue;
  }

  const metaValue = readMetaContent(CLIENT_META_NAME);
  if (metaValue) {
    return metaValue;
  }

  if (typeof window !== 'undefined') {
    return (window as typeof window & { __GITHUB_CLIENT_ID__?: string }).__GITHUB_CLIENT_ID__;
  }

  return undefined;
};

const getRedirectUri = (): string => {
  const envValue = process.env.REACT_APP_GITHUB_REDIRECT_URI;
  if (envValue) {
    return envValue;
  }

  const metaValue = readMetaContent(REDIRECT_META_NAME);
  if (metaValue) {
    return metaValue;
  }

  if (typeof window === 'undefined') {
    return '';
  }

  const publicUrl = process.env.PUBLIC_URL || '';
  const normalizedBase = publicUrl ? publicUrl.replace(/\/$/, '') : window.location.pathname.replace(/\/$/, '');
  const basePath = normalizedBase === '' ? '' : normalizedBase.startsWith('/') ? normalizedBase : `/${normalizedBase}`;

  return `${window.location.origin}${basePath}/auth/github/callback`;
};

const getScope = (): string => {
  const envValue = process.env.REACT_APP_GITHUB_OAUTH_SCOPE;
  if (envValue) {
    return envValue;
  }

  const metaValue = readMetaContent(SCOPE_META_NAME);
  if (metaValue) {
    return metaValue;
  }

  return 'read:user repo';
};

const generateState = (): string => {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.getRandomValues) {
    return Math.random().toString(36).slice(2);
  }

  const buffer = new Uint32Array(2);
  window.crypto.getRandomValues(buffer);

  return Array.from(buffer).map((value) => value.toString(16)).join('');
};

const storeState = (state: string) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.setItem(OAUTH_STATE_STORAGE_KEY, state);
};

export const getStoredState = (): string | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return window.sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY) || undefined;
};

export const clearStoredState = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);
};

export const startGithubOAuth = () => {
  const clientId = getClientId();

  if (!clientId) {
    const message = 'GitHub OAuth client id is missing. Set REACT_APP_GITHUB_CLIENT_ID or provide window.__GITHUB_CLIENT_ID__.';
    log.error(message);

    if (typeof window !== 'undefined') {
      // eslint-disable-next-line no-alert
      window.alert('GitHub OAuth is not configured. Please set REACT_APP_GITHUB_CLIENT_ID.');
    }

    return;
  }

  if (typeof window === 'undefined') {
    return;
  }

  const state = generateState();
  storeState(state);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    scope: getScope(),
    state,
    allow_signup: 'true',
  });

  const authorizationUrl = `${AUTHORIZATION_URL}?${params.toString()}`;

  window.location.assign(authorizationUrl);
};
