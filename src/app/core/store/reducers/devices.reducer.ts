import { Action, createReducer, on } from '@ngrx/store';
import * as DevicesActions from '../actions/devices.actions';
import { DevicesState } from '../states/devices.state';

export const initialState: DevicesState = {
    activeDevice: null,
};

const companiesReducer = createReducer(
    initialState,
    on(DevicesActions.clearActiveDeviceType, state => ({ activeDevice: null })),
    on(DevicesActions.setActiveDeviceType, (state, { activeDevice }) => ({ activeDevice })),
)

export function reducer(state: DevicesState | undefined, action: Action) {
    return companiesReducer(state, action);
}