import { Injectable, signal } from '@angular/core';
import { AuthUser } from './auth.service';

export interface AppSettings {
  profile: {
    name: string;
    email: string;
    workspaceName: string;
  };
  preferences: {
    autoSave: boolean;
    snapToGrid: boolean;
    responseNotifications: boolean;
  };
}

const STORAGE_KEY_PREFIX = 'formflow_settings_v1';

const defaultSettings: AppSettings = {
  profile: {
    name: '',
    email: '',
    workspaceName: 'Mi espacio de trabajo'
  },
  preferences: {
    autoSave: true,
    snapToGrid: true,
    responseNotifications: true
  }
};

function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const settings = value as Partial<AppSettings>;
  return typeof settings.profile?.name === 'string' &&
    typeof settings.profile.email === 'string' &&
    typeof settings.profile.workspaceName === 'string' &&
    typeof settings.preferences?.autoSave === 'boolean' &&
    typeof settings.preferences.snapToGrid === 'boolean' &&
    typeof settings.preferences.responseNotifications === 'boolean';
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly current = signal<AppSettings>({ ...defaultSettings });
  readonly settings = this.current.asReadonly();
  readonly loadError = signal<string | null>(null);

  forUser(user: AuthUser): AppSettings {
    let settings = { ...defaultSettings };
    this.loadError.set(null);
    try {
      const saved = window.localStorage.getItem(this.storageKey(user.id));
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!isAppSettings(parsed)) {
          throw new Error('La configuración local tiene un formato inválido.');
        }
        settings = parsed;
      }
    } catch (error) {
      this.loadError.set(
        error instanceof Error ? error.message : 'No se pudo leer la configuración local.'
      );
    }
    const userSettings: AppSettings = {
      ...settings,
      profile: {
        ...settings.profile,
        name: user.name,
        email: user.email
      }
    };
    this.current.set(userSettings);
    return userSettings;
  }

  save(user: AuthUser, settings: AppSettings): void {
    window.localStorage.setItem(this.storageKey(user.id), JSON.stringify(settings));
    this.current.set(settings);
    this.loadError.set(null);
  }

  private storageKey(userId: string): string {
    return `${STORAGE_KEY_PREFIX}_${encodeURIComponent(userId)}`;
  }
}
