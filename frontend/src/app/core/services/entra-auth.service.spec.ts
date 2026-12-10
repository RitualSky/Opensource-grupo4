import { AccountInfo, AuthenticationResult, InteractionRequiredAuthError, PublicClientApplication } from '@azure/msal-browser';
import { environment } from '../../../environments/environment';
import { EntraAuthService } from './entra-auth.service';

describe('EntraAuthService', () => {
  let service: EntraAuthService;
  let client: PublicClientApplication;
  const account: AccountInfo = {
    homeAccountId: 'home',
    environment: 'login.microsoftonline.com',
    tenantId: 'tenant',
    username: 'ana.torres@example.com',
    localAccountId: 'local',
    name: 'Ana Torres'
  };

  beforeEach(() => {
    service = new EntraAuthService();
    client = service['client'];
  });

  it('keeps the configured institutional authority as the default', () => {
    expect(client.getConfiguration().auth.authority)
      .toBe(`https://login.microsoftonline.com/${environment.entra.tenantId}`);
  });

  it('initializes with redirect and active accounts, or reports unauthenticated', async () => {
    spyOn(client, 'initialize').and.resolveTo();
    spyOn(client, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(client, 'getActiveAccount').and.returnValue(account);
    spyOn(client, 'getAllAccounts').and.returnValue([]);
    const setActiveAccount = spyOn(client, 'setActiveAccount');

    await service.initialize();

    expect(service.status()).toBe('authenticated');
    expect(service.account()).toBe(account);
    expect(setActiveAccount).toHaveBeenCalledOnceWith(account);
    expect(service.displayName).toBe('Ana Torres');
    expect(service.initials).toBe('AT');

    const redirected = new EntraAuthService();
    const redirectedClient = redirected['client'];
    spyOn(redirectedClient, 'initialize').and.resolveTo();
    spyOn(redirectedClient, 'handleRedirectPromise').and.resolveTo({ account } as AuthenticationResult);
    spyOn(redirectedClient, 'getActiveAccount').and.returnValue(null);
    spyOn(redirectedClient, 'getAllAccounts').and.returnValue([]);
    await redirected.initialize();
    expect(redirected.account()).toBe(account);

    const empty = new EntraAuthService();
    const emptyClient = empty['client'];
    spyOn(emptyClient, 'initialize').and.resolveTo();
    spyOn(emptyClient, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(emptyClient, 'getActiveAccount').and.returnValue(null);
    spyOn(emptyClient, 'getAllAccounts').and.returnValue([]);
    await empty.initialize();
    expect(empty.status()).toBe('unauthenticated');
    expect(empty.displayName).toBe('Usuario');
    expect(empty.initials).toBe('U');
    empty.account.set({ ...account, name: '', username: '' });
    expect(empty.initials).toBe('U');
  });

  it('uses the first cached account and turns initialization failures into error state', async () => {
    spyOn(client, 'initialize').and.resolveTo();
    spyOn(client, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(client, 'getActiveAccount').and.returnValue(null);
    spyOn(client, 'getAllAccounts').and.returnValue([account]);
    await service.initialize();
    expect(service.account()).toBe(account);

    const broken = new EntraAuthService();
    spyOn(broken['client'], 'initialize').and.rejectWith(new Error('MSAL no disponible'));
    spyOn(console, 'error');
    await broken.initialize();
    expect(broken.status()).toBe('error');
    expect(broken.errorMessage()).toBe('MSAL no disponible');
  });

  it('uses separate institutional and personal authorities and records failures', async () => {
    spyOn(client, 'initialize').and.resolveTo();
    const login = spyOn(client, 'loginRedirect').and.resolveTo();
    await service.signIn();
    expect(login).toHaveBeenCalledOnceWith({
      scopes: [environment.entra.apiScope],
      authority: `https://login.microsoftonline.com/${environment.entra.tenantId}`
    });
    expect(service.status()).toBe('loading');

    await service.signIn('personal');
    expect(login).toHaveBeenCalledWith({
      scopes: [environment.entra.apiScope],
      authority: 'https://login.microsoftonline.com/consumers'
    });

    const failed = new EntraAuthService();
    spyOn(failed['client'], 'initialize').and.resolveTo();
    spyOn(failed['client'], 'loginRedirect').and.rejectWith('denied');
    spyOn(console, 'error');
    await failed.signIn();
    expect(failed.status()).toBe('error');
    expect(failed.errorMessage()).toBe('No se pudo completar la autenticación.');
  });

  it('signs out with the selected account and acquires tokens silently', async () => {
    spyOn(client, 'initialize').and.resolveTo();
    spyOn(client, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(client, 'getActiveAccount').and.returnValue(null);
    spyOn(client, 'getAllAccounts').and.returnValue([]);
    const logout = spyOn(client, 'logoutRedirect').and.resolveTo();
    await service.signOut();
    expect(logout).toHaveBeenCalled();
    await service.initialize();
    service.account.set(account);
    await service.signOut();
    expect(logout).toHaveBeenCalledWith({
      account,
      authority: `https://login.microsoftonline.com/${environment.entra.tenantId}`,
      postLogoutRedirectUri: window.location.origin
    });
    const acquire = spyOn(client, 'acquireTokenSilent')
      .and.resolveTo({ accessToken: 'access-token' } as AuthenticationResult);
    await expectAsync(service.acquireAccessToken()).toBeResolvedTo('access-token');
    expect(acquire).toHaveBeenCalledOnceWith({
      scopes: [environment.entra.apiScope],
      account,
      authority: `https://login.microsoftonline.com/${environment.entra.tenantId}`
    });

    const personalAccount = {
      ...account,
      tenantId: '9188040d-6c67-4c5b-b112-36a304b66dad'
    };
    service.account.set(personalAccount);
    await expectAsync(service.acquireAccessToken()).toBeResolvedTo('access-token');
    expect(acquire).toHaveBeenCalledWith({
      scopes: [environment.entra.apiScope],
      account: personalAccount,
      authority: 'https://login.microsoftonline.com/consumers'
    });
  });

  it('requires an account and redirects when silent token acquisition needs interaction', async () => {
    spyOn(client, 'initialize').and.resolveTo();
    spyOn(client, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(client, 'getActiveAccount').and.returnValue(null);
    spyOn(client, 'getAllAccounts').and.returnValue([]);
    await expectAsync(service.acquireAccessToken()).toBeRejectedWithError('Inicia sesión con Microsoft para continuar.');

    const authorized = new EntraAuthService();
    const authorizedClient = authorized['client'];
    spyOn(authorizedClient, 'initialize').and.resolveTo();
    spyOn(authorizedClient, 'handleRedirectPromise').and.resolveTo(null);
    spyOn(authorizedClient, 'getActiveAccount').and.returnValue(null);
    spyOn(authorizedClient, 'getAllAccounts').and.returnValue([]);
    await authorized.initialize();
    authorized.account.set(account);
    spyOn(authorizedClient, 'acquireTokenSilent').and.rejectWith(new InteractionRequiredAuthError('interaction_required', 'correlation'));
    const redirect = spyOn(authorizedClient, 'acquireTokenRedirect').and.resolveTo();
    await expectAsync(authorized.acquireAccessToken()).toBeRejectedWithError('Se requiere iniciar sesión nuevamente para continuar.');
    expect(redirect).toHaveBeenCalled();

    (authorizedClient.acquireTokenSilent as jasmine.Spy).and.rejectWith(new Error('Token service unavailable'));
    await expectAsync(authorized.acquireAccessToken()).toBeRejectedWithError('Token service unavailable');
  });
});
