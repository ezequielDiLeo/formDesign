import { TestBed } from '@angular/core/testing';
import { AuthUser } from './auth.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  const owner: AuthUser = {
    id: 'owner-id',
    name: 'Owner',
    email: 'owner@example.test',
    role: 'ADMIN',
    active: true,
    createdAt: '',
    updatedAt: ''
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [SettingsService] });
    service = TestBed.inject(SettingsService);
  });

  it('loads defaults and persists editor preferences', () => {
    const settings = service.forUser(owner);
    expect(settings.preferences.autoSave).toBeTrue();
    const updated = {
      ...settings,
      preferences: {
        ...settings.preferences,
        autoSave: false
      }
    };

    service.save(owner, updated);

    expect(service.settings().preferences.autoSave).toBeFalse();
    expect(JSON.parse(localStorage.getItem('formflow_settings_v1_owner-id')!).preferences.autoSave).toBeFalse();
  });

  it('uses the authenticated account as the canonical profile', () => {
    const settings = service.forUser(owner);

    expect(settings.profile.name).toBe('Owner');
    expect(settings.profile.email).toBe('owner@example.test');
  });

  it('keeps preferences separate for different users', () => {
    const ownerSettings = service.forUser(owner);
    service.save(owner, {
      ...ownerSettings,
      preferences: { ...ownerSettings.preferences, autoSave: false }
    });

    const otherUser = { ...owner, id: 'other-id', name: 'Other', email: 'other@example.test' };
    expect(service.forUser(otherUser).preferences.autoSave).toBeTrue();
    expect(service.forUser(owner).preferences.autoSave).toBeFalse();
  });
});
