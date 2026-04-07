import { CompaniesState } from "./companies.state";
import { DevicesState } from "./devices.state";

export interface AppState {
    companies: CompaniesState;
    devices: DevicesState;
}