export interface AppliesToModel {
    Title:                 string;
    AppliesTo:             AppliesTo;
    Company:               Company;
    Count:                 number;
    Note:                  string;
    TemplateAppliesToList: TemplateAppliesToList[];
}

export interface AppliesTo {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Display: boolean;
    Options: AppliesToOption[];
}

export interface AppliesToOption {
    RadioOptions: PurpleRadioOption[];
}

export interface PurpleRadioOption {
    Value:    string;
    Text:     string;
    Selected: boolean;
}

export interface Company {
    Type:    string;
    Title:   string;
    Name:    string;
    Value:   number;
    Note:    string;
    Display: boolean;
    Options: CompanyOption[];
}

export interface CompanyOption {
    RadioOptions: CompanyItem[];
}

export interface CompanyItem {
    ClientID:   string;
    ClientName: string;
    Selected:   boolean;
}

export interface TemplateAppliesToList {
    AppliesID?: string;
    AppliesTo:  string;
    ApplyID?:   number;
    Action?:    string;
    Method?:    string;
    DeleteURL?: string;
}
