import { createAction, props } from '@ngrx/store';
import { CurrentCompany } from '../../../shared/models/current.company.model';

const SOURCE = 'COMPANIES';

export const setCurrentCompany = createAction(
    `[${SOURCE}] setCurrentCompany`,
    props<{ currentCompany: CurrentCompany }>()
);

export const clearCurrentCompany = createAction(`[${SOURCE}] clearCurrentCompany`);