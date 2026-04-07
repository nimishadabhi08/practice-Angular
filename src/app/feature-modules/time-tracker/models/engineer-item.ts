import { SelectListItem } from './select-list-item';

export class EngineerItem {
    userID: number;
    Contact: { firstname: "Artem", lastname: "Yavorskyi", middleinitial: "" }[];

    static toSelect(data: EngineerItem): SelectListItem {
        const fullName = data.Contact[0].firstname + ' ' + data.Contact[0].lastname;

        return {
            id: data.userID,
            text: fullName
        };
    }

}
