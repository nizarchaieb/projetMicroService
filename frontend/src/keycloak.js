import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8180',
  realm: 'library',
  clientId: 'library-frontend'
};

const keycloak = new Keycloak(keycloakConfig);

export async function initKeycloak() {
  const authenticated = await keycloak.init({
    onLoad: 'login-required',
    checkLoginIframe: false,
    pkceMethod: 'S256'
  });
  return authenticated;
}

export async function ensureToken() {
  await keycloak.updateToken(30);
  return keycloak.token;
}

export function getToken() {
  return keycloak.token;
}

export function getUsername() {
  return keycloak.tokenParsed?.preferred_username || 'user';
}

export function hasRole(role) {
  const roles = keycloak.tokenParsed?.realm_access?.roles || [];
  return roles.includes(role);
}

export function isAdmin() {
  return hasRole('ADMIN');
}

export function logout() {
  keycloak.logout({ redirectUri: window.location.origin });
}

export default keycloak;
