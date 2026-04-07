export interface SelectListItem<T = {}> {
    id: string | number;
    text: string;
    origin?: T;
}
