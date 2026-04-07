import { Change } from './change.model';

export interface ChangeInfo {
    ChangeCount: number;
    Changes: Change[];
    ItemID: number;
    ItemType: string;
}