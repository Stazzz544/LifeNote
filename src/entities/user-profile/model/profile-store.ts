import { createStore, createEvent, createEffect, sample, combine } from 'effector';
import { storage } from '@app/shared/lib';
import { STORAGE_KEYS } from '@app/shared/config';

import { computeTargets } from './targets';
import type { UserProfile, DailyTargets } from './types';

const loadProfileFx = createEffect(async (): Promise<UserProfile | null> => {
  return storage.get<UserProfile>(STORAGE_KEYS.PROFILE);
});

const saveProfileFx = createEffect(async (profile: UserProfile): Promise<void> => {
  await storage.set(STORAGE_KEYS.PROFILE, profile);
});

const $profile = createStore<UserProfile | null>(null);
const $isProfileLoaded = createStore<boolean>(false);

const profileSaved = createEvent<UserProfile>();
const profileLoaded = createEvent();
const profileUpdated = createEvent<Partial<UserProfile>>();

sample({
  clock: profileLoaded,
  target: loadProfileFx,
});

sample({
  clock: loadProfileFx.doneData,
  target: $profile,
});

sample({
  clock: [loadProfileFx.done, loadProfileFx.fail],
  fn: () => true,
  target: $isProfileLoaded,
});

sample({
  clock: profileSaved,
  target: [$profile, saveProfileFx],
});

const profileMerged = sample({
  clock: profileUpdated,
  source: $profile,
  filter: (profile): profile is UserProfile => profile !== null,
  fn: (profile, patch): UserProfile => ({ ...profile, ...patch } as UserProfile),
});

sample({ clock: profileMerged, target: $profile });
sample({ clock: profileMerged, target: saveProfileFx });

const $targets = combine(
  $profile,
  (profile): DailyTargets | null => {
    if (!profile) {
      return null;
    }
    return computeTargets(profile);
  },
  { skipVoid: false },
);

const $isOnboarded = $profile.map((p) => p !== null, { skipVoid: false });

export const profileStore = {
  $profile,
  $targets,
  $isOnboarded,
  $isProfileLoaded,
  profileSaved,
  profileLoaded,
  profileUpdated,
};
