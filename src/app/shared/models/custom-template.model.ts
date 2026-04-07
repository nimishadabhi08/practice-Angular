export interface CustomTemplateSection {
    SectionID: number;
    SectionName: string;
    SectionDescription: string;
    Fields: Field[];
    collapse?: boolean;
    Visible?: boolean;
  }
  
  export interface Field {
    Display: boolean;
    FieldID: number;
    FieldName: string;
    FieldDescription: string;
    FieldType: FieldType;
    Icon: string;
    IsRequired: boolean;
    YesNoSections: null;
    FieldValue: any;
    FieldValues: any;
    User: string;
    ModifiedDate: Date;
    ShowOtherInput?: boolean;
    OtherValue?: string;
    FieldDraft: any;
    Value: any;
    Option?: string;
    ShowDescription?: boolean;
    MFieldValue?: any;
    FieldValueFrom?: string;
    FieldValueTo?: string;
    MetaData?: string;
    ObjectIDs: string;
    FilterObjects?: boolean;
  }

  export interface FieldUpdate {
    id?: string | number;
    FieldID: string;
    Value: any;
    Field: any;
    TemplateID: any;
  }
  
  export enum FieldType {
    Bool = 'bool',
    Date = 'date',
    Object = 'object',
    Ntext = 'ntext',
    RText = 'rtext',
    MultiSelect = 'multiSelect',
    Option = 'option',
    Sheet = 'sheet',
    KeyValue = 'keyvalue',
    Password = 'password',
    Decimal = 'decimal',
    File = 'file',
    Hyperlink = 'hyperlink',
    Integer = 'int',
    WeekDay = 'weekday',
    TimeRange = 'timerange',
    Drawing = 'drawdiagram',
  }
