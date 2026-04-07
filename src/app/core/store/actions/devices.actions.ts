import { createAction, props } from '@ngrx/store';

const SOURCE = 'DEVICES';

export const setActiveDeviceType = createAction(
    `[${SOURCE}] setActiveDeviceType`,
    props<{ activeDevice: any }>()
);

export const clearActiveDeviceType = createAction(`[${SOURCE}] clearActiveDeviceType`);