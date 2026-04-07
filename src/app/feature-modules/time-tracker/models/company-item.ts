import { SelectListItem } from './select-list-item';

export class CompanyItem {
    icon: string;
    itemType: string;
    id: string;
    clientId: string;
    clientName: string;
    name: string;
    caption: string;
    description: string;
    url:string;

    static toSelect(data: CompanyItem): SelectListItem {
        return {
            id: data.id,
            text: data.name,
            origin: data
        };
    }

}
