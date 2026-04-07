import { Action, createReducer, on } from '@ngrx/store';
import * as CompaniesActions from '../actions/companies.actions';
import { CompaniesState } from '../states/companies.state';

export const initialState: CompaniesState = {
    currentCompany: null,
};

const companiesReducer = createReducer(
    initialState,
    on(CompaniesActions.clearCurrentCompany, state => ({ currentCompany: null })),
    on(CompaniesActions.setCurrentCompany, (state, { currentCompany }) => ({ currentCompany })),
)

export function reducer(state: CompaniesState | undefined, action: Action) {
    return companiesReducer(state, action);
}