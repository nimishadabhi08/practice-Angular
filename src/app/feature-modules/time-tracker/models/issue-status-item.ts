import { SelectListItem } from './select-list-item';

export class IssueStatusItem {
    StatusID: number;
    StatusName: string;

    static toSelect(data: IssueStatusItem): SelectListItem {
        return {
            id: data.StatusID,
            text: data.StatusName
        };
    }

}
