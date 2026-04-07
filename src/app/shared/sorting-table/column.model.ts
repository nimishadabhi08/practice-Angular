export interface Column {
    field: string;
    header: string;
    name?: string;
    sort?: string;
    sortable?: boolean;
    selected: boolean;
    langKey: string;
}