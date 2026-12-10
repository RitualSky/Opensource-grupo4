import { Injectable, signal } from '@angular/core';
import {
  AccountInfo,
  BrowserCacheLocation,
  InteractionRequiredAuthError,
  PublicClientApplication
} from '@azure/msal-browser';
import { environment } from '../../../environments/environment';

export type EntraAuthStatus = 'loading' | 'unauthenticated' | 'authenticated' | 'error';
export type EntraAccountType = 'institutional' | 'personal';

@Injectable({ providedIn: 'root' })
export class EntraAuthService {
  private static readonly personalMicrosoftTenantId = '9188040d-6c67-4c5b-b112-36a304b66dad';

  private readonly client = new PublicClientApplication({
    auth: {
      clientId: environment.entra.clientId,
      authority: `https://login.microsoftonline.com/${environment.entra.tenantId}`,
      redirectUri: window.location.origin,
      postLogoutRedirectUri: window.location.origin
    },
    cache: {
      cacheLocation: BrowserCacheLocation.SessionStorage
    }
  });

  readonly status = signal<EntraAuthStatus>('loading');
  readonly account = signal<AccountInfo | null>(null);
  readonly errorMessage = signal('');

  private initialized = false;

  get displayName(): string {
    return this.account()?.name ?? this.account()?.username ?? 'Usuario';
  }

  get initials(): string {
    return this.displayName
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toLocaleUpperCase())
      .join('') || 'U';
  }

  async initialize(): Promise<void> {
    try {
      await this.client.initialize();
      this.initialized = true;

      const result = await this.client.handleRedirectPromise();
      const account = result?.account
        ?? this.client.getActiveAccount()
        ?? this.client.getAllAccounts()[0]
        ?? null;

      if (account) {
        this.client.setActiveAccount(account);
        this.account.set(account);
        this.status.set('authenticated');
        return;
      }

      this.status.set('unauthenticated');
    } catch (error) {
      this.reportError(error);
    }
  }

  async signIn(accountType: EntraAccountType = 'institutional'): Promise<void> {
    this.errorMessage.set('');
    this.status.set('loading');

    try {
      if (!this.initialized) {
        await this.client.initialize();
        this.initialized = true;
      }

      await this.client.loginRedirect({
        scopes: [environment.entra.apiScope],
        authority: accountType === 'personal'
          ? 'https://login.microsoftonline.com/consumers'
          : `https://login.microsoftonline.com/${environment.entra.tenantId}`
      });
    } catch (error) {
      this.reportError(error);
    }
  }

  async signOut(): Promise<void> {
    const account = this.account();
    await this.client.logoutRedirect({
      account: account ?? undefined,
      authority: account ? this.authorityForAccount(account) : undefined,
      postLogoutRedirectUri: window.location.origin
    });
  }

  async acquireAccessToken(): Promise<string> {
    if (!this.initialized) await this.initialize();

    const account = this.account();
    if (!account) throw new Error('Inicia sesión con Microsoft para continuar.');

    try {
      const result = await this.client.acquireTokenSilent({
        scopes: [environment.entra.apiScope],
        account,
        authority: this.authorityForAccount(account)
      });
      return result.accessToken;
    } catch (error) {
      if (error instanceof InteractionRequiredAuthError) {
        await this.client.acquireTokenRedirect({
          scopes: [environment.entra.apiScope],
          account,
          authority: this.authorityForAccount(account)
        });
        throw new Error('Se requiere iniciar sesión nuevamente para continuar.');
      }
      throw error;
    }
  }

  private authorityForAccount(account: AccountInfo): string {
    return account.tenantId.toLowerCase() === EntraAuthService.personalMicrosoftTenantId
      ? 'https://login.microsoftonline.com/consumers'
      : `https://login.microsoftonline.com/${environment.entra.tenantId}`;
  }

  private reportError(error: unknown): void {
    console.error('Error de autenticación con Microsoft Entra ID.', error);
    this.errorMessage.set(error instanceof Error ? error.message : 'No se pudo completar la autenticación.');
    this.status.set('error');
  }
}
