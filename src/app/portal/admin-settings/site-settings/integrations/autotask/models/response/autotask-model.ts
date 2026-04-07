import { PrimeOption } from '../../../../../../../shared/models/prime-option.model';

export interface AutotaskEnable {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AutotaskUpdateCompanyType {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface RadioOption {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface Option {
  RadioOptions: RadioOption[];
}

export interface AutotaskAPIVersion {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface AutotaskURL {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AutotaskUser {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface AutotaskPassword {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Maxlength: number;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface ContactTypeRadioOption {
  ContactTypeID: string;
  ContactType: string;
  Selected: boolean;
}

export interface ContactTypeOption {
  RadioOptions: ContactTypeRadioOption[];
}

export interface AutotaskDefaultContactType {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Note: string;
  Display: boolean;
  Options: ContactTypeOption[];
}

export interface AutotaskTestText {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Text: string;
  Note: string;
}

export interface Tab {
  Title: string;
  URL: string;
}

export interface AutoTaskModel {
  Title: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
  TestURL: string;
  TestPostDataStruct: string;
  AutotaskEnable: AutotaskEnable;
  AutotaskUpdateCompanyType: AutotaskUpdateCompanyType;
  KBText: string;
  KBURL: string;
  AutotaskAPIVersion: AutotaskAPIVersion;
  AutotaskURL: AutotaskURL;
  AutotaskUser: AutotaskUser;
  AutotaskPassword: AutotaskPassword;
  AutotaskDefaultContactType: AutotaskDefaultContactType;
  AutotaskTestText: AutotaskTestText;
  Tabs: Tab[];
}


export interface ForeignType {
  ForeignTypeID: string;
  ForeignTypeName: string;
  Source: string;
  ObjectType: string;
  ObjectTypeID: string;
  ObjectTypeName: string;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
}

export interface ObjectType {
  Value: string;
  Text: string;
  Selected: boolean;
}

export interface DeviceType {
  DeviceTypeID: string;
  DeviceTypeCingular: string;
  Selected: boolean;
}

export interface ConfigurationType {
  ConfigObjectTypeID: string;
  citName: string;
  Selected: boolean;
}

export interface Dropdown {
  ObjectTypes: ObjectType[];
  DeviceTypes: DeviceType[];
  ConfigurationTypes: ConfigurationType[];
}

export interface MaterialCode {
  ProductCode: string;
  ProductName: string;
  Selected: boolean;
}

export interface DefaultMaterialCode {
  Title: string;
  Value: string;
  Note: string;
  MaterialCodes: MaterialCode[];
}

export interface ProductCategory {
  CategoryId: string;
  CategoryName: string;
  Selected: boolean;
}

export interface DefaultProductCategory {
  Title: string;
  Value: string;
  Note: string;
  ProductCategories: ProductCategory[];
}

export interface ATUpdateTagField {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATUpdateFriendlyDeviceName {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATUpdateATUseRmmFieldsForEmpty {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATUseRawDescriptionUpdate {
  Type: string;
  Title: string;
  Name: string;
  Value: number;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AutoTaskConfigurationMappingModel {
  Title: string;
  Note: string;
  ForeignTypes: ForeignType[];
  Dropdowns: Dropdown[];
  DefaultMaterialCode: DefaultMaterialCode;
  DefaultProductCategory: DefaultProductCategory;
  ATUpdateTagField: ATUpdateTagField;
  ATUpdateFriendlyDeviceName: ATUpdateFriendlyDeviceName;
  ATUpdateATUseRmmFieldsForEmpty: ATUpdateATUseRmmFieldsForEmpty;
  ATUseRawDescriptionUpdate: ATUseRawDescriptionUpdate;
  Action: string;
  Method: string;
  UpdateURL: string;
  ATDefaultMaterialCodePostDataStruct: string;
  ATConfigDefaultCategoryPostDataStruct: string;
  ATTagFieldPostDataStruct: string;
  ATFriendlyDeviceNamePostDataStruct: string;
  ATATATUseRmmFieldsForEmptyPostDataStruct: string;
}

export interface ConfigurationMappingOptions {
  ForeignTypeID: string;
  options: PrimeOption[];
}


export interface ATConfigOverwrite {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ATOverwriteMode {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ATSyncNewCompanies {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATDeleteUnexistingObjects {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AutotaskOneWaySyncOptionsModel {
  Title: string;
  TwowaySelect: TwowaySelect;
  ATConfigOverwrite: ATConfigOverwrite;
  ATDeleteUnexistingObjects: ATDeleteUnexistingObjects;
  ATOverwriteMode: ATOverwriteMode;
  LinkText: string;
  ATSyncNewCompanies: ATSyncNewCompanies;
  LinkURL: string;
  LinkDisplay: boolean;
  Action: string;
  Method: string;
  UpdateURL: string;
  UpdatePostDataStruct: string;
}

export interface ATTwoWaySync {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}


export interface TwowaySelect {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface ATPushExistingContacts {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATPushExistingConfigurations {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface ATPushExistingDevices {
  Type: string;
  Title: string;
  Name: string;
  Value: boolean;
  Text: string;
  Note: string;
  Display: boolean;
}

export interface AutotaskTwoWaySyncOptionsModel {
  Title: string;
  ATTwoWaySync: ATTwoWaySync;
  LinkText: string;
  LinkURL: string;
  LinkDisplay: boolean;
  TwowaySelect: TwowaySelect;
  ATPushExistingContacts: ATPushExistingContacts;
  ATPushExistingConfigurations: ATPushExistingConfigurations;
  ATPushExistingDevices: ATPushExistingDevices;
  Action: string;
  Method: string;
  UpdateURL: string;
  ATTwoWaySyncPostDataStruct: string;
  ATImportCompaniesTWPostDataStruct: string;
  ATPushExistingContactsPostDataStruct: string;
  ATPushExistingConfigurationsPostDataStruct: string;
  ATPushExistingDevicesPostDataStruct: string;
}

export interface ATLNCompany {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface ATLNConfiguration {
  Type: string;
  Title: string;
  Name: string;
  Placeholder: string;
  Display: boolean;
  Readonly: boolean;
  Text: string;
  Note: string;
}

export interface AutoTaskLiveLinkModel {
  Title: string;
  ATLN_company: ATLNCompany;
  ATLN_configuration: ATLNConfiguration;
}

export interface CustomerDisplayType {
  Type: string;
  Title: string;
  Name: string;
  Value: string;
  Note: string;
  Display: boolean;
  Options: Option[];
}

export interface AutotaskImportCustomerSettingsModel {
  Note: string;
  Header: string;
  CustomerDisplayType: CustomerDisplayType;
  Action: string;
  Method: string;
  LoadCustomersURL: string;
  LoadCustomersPostDataStruct: string;
  DisplayCustomersURL: string;
  ImportCustomersURL: string;
  ImportCustomersPostDataStruct: string;
  ImportCustomersDeveloperNote: string;
}
