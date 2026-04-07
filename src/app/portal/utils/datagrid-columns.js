"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getColumnsByType = exports.interactionsColumns = exports.ipNetworksColumnsPrint = exports.sitesColumnsPrint = exports.kbsColumnsPrint = exports.formInstancesColumnsPrint = exports.cabinetsColumnsPrint = exports.facilitiesColumnsPrint = exports.documentsColumnsPrint = exports.devicesColumnsPrint = exports.configsColumnsPrint = exports.contactsColumnsPrint = exports.agreementsColumnsPrint = exports.accountsColumnsPrint = exports.ColumnTypesEnum = exports.directoryColumns = exports.companyAssignmentsColumns = exports.notificationsColumns = exports.userColumns = exports.templateFieldsColumns = exports.vmwareVmsColumns = exports.vmwareHostsColumns = exports.sitesColumns = exports.servicesColumns = exports.passwordsColumns = exports.ipNetworksColumns = exports.facilitiesColumns = exports.cabinetsColumns = exports.kbsColumns = exports.formInstancesColumns = exports.documentsColumns = exports.devicesColumns = exports.contactsColumns = exports.configsColumns = exports.companiesColumns = exports.agreementsColumns = exports.accountsColumns = void 0;
exports.accountsColumns = [
    { field: 'type', header: 'Type', name: 'type', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'item', header: 'Account', name: 'item', selected: true, langKey: "langAccount", order: 2 },
    { field: 'company', header: 'Company', name: 'company', selected: true, langKey: "langCompany", order: 3 },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'SiteName', header: 'Site', name: 'SiteName', selected: true, langKey: "langSite", order: 5 },
    { field: 'DeviceName', header: 'Device', name: 'DeviceName', selected: false, langKey: "langDevice", order: 6 },
    { field: 'Username', header: 'Username', name: 'Username', selected: true, langKey: "langUsername", order: 6 },
    { field: 'LoginExists', header: 'Login', name: 'LoginExists', selected: false, langKey: "langLogin", order: 7 },
    { field: 'expireDate', header: 'Expires', name: 'expireDate', selected: false, langKey: "langExpireDate", order: 8 },
    { field: 'credentials', header: 'Credentials', name: 'credentials', selected: true, langKey: "langCredentials", order: 9 },
    { field: 'WebSite', header: 'URL', name: 'WebSite', selected: false, langKey: "langURL", order: 10 },
    { field: 'inOut', header: 'Active', name: 'inOut', selected: false, langKey: "langActive", order: 11 },
];
exports.agreementsColumns = [
    { field: 'itemType', header: 'Type', name: 'itemType', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'agreementsubtypename', header: 'Subtype', name: 'agreementsubtypename', selected: false, langKey: "langSubType", order: 2 },
    { field: 'item', header: 'Agreement', name: 'item', selected: true, langKey: "langAgreement", order: 3 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 4 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 5 },
    { field: 'SiteName', header: 'Site', name: 'SiteName', selected: true, langKey: "langSite", order: 6 },
    { field: 'Vendor', header: 'Vendor', name: 'Vendor', selected: false, langKey: "langlangVendor", order: 7 },
    { field: 'Number', header: 'Count', name: 'Number', selected: false, langKey: "langLicenseCount", order: 8 },
    { field: 'PurchasePrice', header: 'Purchase Price', name: 'PurchasePrice', selected: false, langKey: "langPurchasePrice", order: 9 },
    { field: 'SalePrice', header: 'Sale Price', name: 'SalePrice', selected: false, langKey: "langSalePrice", order: 10 },
    { field: 'IssueDate', header: 'Issued', name: 'IssueDate', selected: false, langKey: "langIssued", order: 11 },
    { field: 'ExpireDate', header: 'Expires', name: 'ExpireDate', selected: false, langKey: "langExpires", order: 12 },
    { field: 'inout', header: 'Active', name: 'inout', selected: false, langKey: "langActive", order: 13 },
    { field: 'cost', header: 'Cost', name: 'Cost', selected: false, langKey: "langCostPerLicense", order: 16 },
    { field: 'UnUsed', header: 'Unused', name: 'Unused', selected: false, langKey: "langUnused", order: 14 },
    { field: 'Consumed', header: 'Consumed', name: 'Consumed', selected: false, langKey: "langConsumed", order: 15 },
];
exports.companiesColumns = [
    { field: 'ClientType', header: 'CompanyType', name: 'CompanyType', selected: false, langKey: "langCompanyType", order: 0 },
    { field: 'clientname', header: 'Company', name: 'clientname', sort: 'asc', selected: true, langKey: "langCompany", order: 1 },
    { field: 'contactid', header: 'Main Contact', name: 'contactid', selected: true, langKey: "langMainContact", order: 2 },
    { field: 'email', header: 'Email', name: 'email', selected: true, langKey: "langEmail", order: 3 },
    { field: 'slogan', header: 'Slogan', name: 'slogan', selected: true, langKey: "langSlogan", order: 4 },
    { field: 'address', header: 'Address', name: 'address', selected: true, langKey: "langAddress", order: 5 },
    { field: 'city', header: 'City', name: 'city', selected: false, langKey: "langCity", order: 6 },
    { field: 'state', header: 'State', name: 'state', selected: false, langKey: "langState", order: 7 },
    { field: 'zip', header: 'Zip', name: 'zip', selected: false, langKey: "langZipCode", order: 8 },
    { field: 'Industry', header: 'Industry', name: 'industry', selected: false, langKey: "langIndustry", order: 9 },
    { field: 'Abbreviation', header: 'Abbreviation', name: 'Abbreviation', selected: false, langKey: "langAbbreviations", order: 10 },
    { field: 'techtel', header: 'Telephone', name: 'techtel', selected: false, langKey: "langTelephone", order: 11 },
    { field: 'AccountManager', header: 'AccountManager', name: 'AccountManager', selected: false, langKey: "langAccountManager", order: 12 },
    { field: 'AssignedEngineer', header: 'AssignedEngineer', name: 'AssignedEngineer', selected: false, langKey: "langAssignedEngineer", order: 13 },
    { field: 'status', header: 'Status', name: 'status', selected: false, langKey: "langStatus", order: 14 },
];
exports.configsColumns = [
    { field: 'itemType', header: 'Type', name: 'itemType', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'item', header: 'Configuration', name: 'item', selected: true, langKey: "langConfiguration", order: 2 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 3 },
    { field: 'ciDescription', header: 'Description', name: 'ciDescription', selected: true, langKey: "langDescription", order: 4 },
    { field: 'hostname', header: 'Device', name: 'hostname', selected: false, langKey: "langDevice", order: 5 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 6 },
    { field: 'Vendor', header: 'Vendor', name: 'Vendor', selected: false, langKey: "langVendor", order: 7 },
    { field: 'sitename', header: 'Site', name: 'sitename', sort: 'asc', selected: false, langKey: "langSite", order: 8 },
];
exports.contactsColumns = [
    { field: 'itemType', header: 'Type', name: 'itemType', sort: 'asc', selected: true, langKey: "langType", order: 1, dorder: 1 },
    { field: 'item', header: 'Contact', name: 'item', selected: true, langKey: "langContact", order: 2, dorder: 2 },
    { field: 'firstName', header: 'First Name', name: 'firstName', selected: false, langKey: "langFirstname", order: 3, dorder: 3 },
    { field: 'MiddleInitial', header: 'Middle Name', name: 'MiddleInitial', selected: false, langKey: "langMiddleInitial", order: 4, dorder: 4 },
    { field: 'LastName', header: 'Last Name', name: 'LastName', selected: false, langKey: "langLastname", order: 5, dorder: 5 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 6, dorder: 6 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 7, dorder: 7 },
    { field: 'ContactRating', header: 'ContactRating', name: 'ContactRating', selected: true, langKey: "langRating", order: 8, dorder: 8 },
    { field: 'sitename', header: 'Site', name: 'sitename', selected: false, langKey: "langSite", order: 9, dorder: 9 },
    { field: 'email', header: 'Email', name: 'email', selected: false, langKey: "langEmail", order: 10, dorder: 10 },
    { field: 'Telephone', header: 'Phone', name: 'Telephone', selected: false, langKey: "langPhone", order: 11, dorder: 11 },
    { field: 'cell', header: 'Mobile', name: 'cell', selected: false, langKey: "langMobile", order: 12, dorder: 12 },
    { field: 'ext', header: 'Extension', name: 'ext', selected: false, langKey: "langExtension", order: 13, dorder: 13 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 14, dorder: 14 },
];
exports.devicesColumns = [
    { field: 'deviceType', header: 'Type', name: 'deviceType', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'name', header: 'Device', name: 'name', selected: true, langKey: "langDevice", order: 2 },
    { field: 'hostname', header: 'Host Name', name: 'hostname', selected: false, langKey: "langHostName", order: 3 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'Contact', header: 'Assigned Contact', name: 'Contact', selected: false, langKey: "langAssignedContact", order: 5 },
    { field: 'domain', header: 'Domain', name: 'domain', sort: 'asc', selected: true, langKey: "langDomainRealm", order: 6 },
    { field: 'Facility', header: 'Facility', name: 'Facility', sort: 'asc', selected: true, langKey: "langFacility", order: 7 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 8 },
    { field: 'sitename', header: 'Site', name: 'sitename', sort: 'asc', selected: false, langKey: "langSite", order: 9 },
    { field: 'Username', header: 'Username', name: 'Username', selected: true, langKey: "langUsername", order: 10 },
    { field: 'location', header: 'Location', name: 'location', selected: false, langKey: "langLocation", order: 11 },
    { field: 'installDate', header: 'Install Date', name: 'installDate', selected: false, langKey: "langInstallDate", order: 12 },
    { field: 'inout', header: 'Active', name: 'inout', selected: false, langKey: "langActive", order: 37 },
    { field: 'PrefferedAccessDisplay', header: 'Preferred Access', name: 'PrefferedAccessDisplay', selected: true, langKey: "langpreferredAccess", order: 13 },
    { field: 'Make', header: 'Make', name: 'Make', selected: false, langKey: "langMake", order: 14 },
    { field: 'Model', header: 'Model', name: 'Model', selected: false, langKey: "langModel", order: 15 },
    { field: 'tag', header: 'Tag', name: 'tag', selected: false, langKey: "langTag", order: 16 },
    { field: 'serial', header: 'Serial', name: 'serial', selected: false, langKey: "langSerial", order: 17 },
    { field: 'WarrantyExpires', header: 'Warranty', name: 'WarrantyExpires', selected: false, langKey: "langWarranty", order: 18 },
    { field: 'os', header: 'OS', name: 'os', selected: false, langKey: "langOS", order: 19 },
    { field: 'version', header: 'Version', name: 'version', selected: false, langKey: "langVersion", order: 20 },
    { field: 'ServicePack', header: 'Service Pack', name: 'ServicePack', selected: false, langKey: "langServicePack", order: 21 },
    { field: 'vendor', header: 'Vendor', name: 'vendor', selected: false, langKey: "langVendor", order: 22 },
    { field: 'CPU', header: 'CPU', name: 'cpu', selected: false, langKey: "langCPU", order: 23 },
    { field: 'Memory', header: 'Memory', name: 'memory', selected: false, langKey: "langMemory", order: 24 },
    { field: 'HardDiskInfo', header: 'Disk', name: 'HardDiskInfo', selected: false, langKey: "langDisk", order: 25 },
    { field: 'PurchaseOrderNumber', header: 'Purchase Order Number', name: 'PurchaseOrderNumber', selected: false, langKey: "langpurchaseordernumber", order: 26 },
    { field: 'PurchasePrice', header: 'Purchase Price', name: 'PurchasePrice', selected: false, langKey: "langPurchasePrice", order: 27 },
    { field: 'PurchaseDate', header: 'Purchase Date', name: 'PurchaseDate', selected: false, langKey: "langPurchaseDate", order: 28 },
    { field: 'InvoiceNumber', header: 'Invoice Number', name: 'InvoiceNumber', selected: false, langKey: "langinvoicenumber", order: 29 },
    { field: 'leaseEndDate', header: 'Lease Date', name: 'leaseEndDate', selected: false, langKey: "langLeaseDate", order: 30 },
    { field: 'retireDate', header: 'Retire Date', name: 'retireDate', selected: false, langKey: "langRetireDate", order: 31 },
    /*{ field: 'Altlinkdescription', header: 'Alternative Link', name: 'Altlinkdescription', selected: false, langKey: "langAlternativeLink", order: 31 },*/
    { field: 'credentials', header: 'Credentials', name: 'credentials', selected: true, langKey: "langCredentials", order: 32 },
    { field: 'LastLoggedInUser', header: 'Last Logged In User', name: 'LastLoggedInUser', selected: false, langKey: "langLastLoggedInUser", order: 34 },
    { field: 'Cabinet', header: 'Cabinet', name: 'Cabinet', selected: false, langKey: "langCabinet", order: 34 },
    { field: 'ip', header: 'IP', name: 'IP', selected: false, langKey: "langPrimaryIP", order: 35 },
    { field: 'SiteTwoName', header: 'SecondarySite', name: 'SecondarySite', selected: false, langKey: "langSecondarySite", order: 35 },
    { field: 'IMEI', header: 'IMEI', name: 'IMEI', selected: false, langKey: "langIMEI", order: 36 }
];
exports.documentsColumns = [
    { field: 'DocumentType', header: 'Type', name: 'DocumentType', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'DocName', header: 'Document', name: 'DocName', selected: true, langKey: "langDocument", order: 2 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 3 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'ModifiedBy', header: 'Modified By', name: 'ModifiedBy', selected: false, langKey: "langModifiedBy", order: 5 },
    { field: 'Modifieddate', header: 'Modified Date', name: 'Modifieddate', selected: false, langKey: "langModifiedDate", order: 6 },
    { field: 'classification', header: 'Classification', name: 'classification', selected: true, langKey: "langClassification", order: 7 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 8 },
];
exports.formInstancesColumns = [
    { field: 'formname', header: 'Form', name: 'formname', sort: 'asc', selected: true, langKey: "langForm", order: 1 },
    { field: 'Name', header: 'Filled Form', name: 'Name', selected: true, langKey: "langFiledForm", order: 2 },
    { field: 'clientname', header: 'Company', name: 'Company', selected: true, langKey: "langCompany", order: 3 },
    { field: 'fn', header: 'User', name: 'fn', selected: false, langKey: "langUser", order: 4 },
    { field: 'UserEmail', header: 'Email', name: 'UserEmail', selected: true, langKey: "langEmail" },
    { field: 'modifieddate', header: 'Modified Date', name: 'modifieddate', selected: false, langKey: "langModifiedDate", order: 5 },
];
exports.kbsColumns = [
    { field: 'KBCategoryName', header: 'Category', name: 'KBCategoryName', sort: 'asc', selected: true, langKey: "langCategory", order: 1 },
    { field: 'KBSubcategoryName', header: 'Subcategory', name: 'KBSubcategoryName', selected: true, langKey: "langSubcategory", order: 2 },
    { field: 'kbname', header: 'KB Name', name: 'kbname', selected: true, langKey: "langKBName", order: 3 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 4 },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 5 },
    { field: 'ModifiedBy', header: 'Modified By', name: 'ModifiedBy', selected: false, langKey: "langModifiedBy", order: 6 },
    { field: 'modifieddate', header: 'Modified Date', name: 'modifieddate', selected: false, langKey: "langModifiedDate", order: 7 },
    { field: 'inout', header: 'Active', name: 'inout', selected: false, langKey: "langActive", order: 8 },
];
exports.cabinetsColumns = [
    { field: 'Name', header: 'Cabinet', name: 'Name', sort: 'asc', selected: true, langKey: "langCabinet", order: 1 },
    { field: 'FirstName', header: 'Contact', name: 'FirstName', selected: true, langKey: "langContact", order: 2 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 3 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'address', header: 'Address', name: 'address', sort: 'asc', selected: false, langKey: "langAddress", order: 5 },
    { field: 'city', header: 'City', name: 'city', selected: false, langKey: "langCity", order: 6 },
    { field: 'state', header: 'State', name: 'state', selected: false, langKey: "langState", order: 7 },
    { field: 'CabinetSiteName', header: 'CabinetSiteName', name: 'CabinetSiteName', selected: true, langKey: 'langSite', order: 8 },
    { field: 'FacilityName', header: 'FacilityName', name: 'FacilityName', selected: true, langKey: 'langFacility', order: 9 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 10 },
];
exports.facilitiesColumns = [
    { field: 'facilitytype', header: 'Type', name: 'facilitytype', sort: 'asc', selected: true, langKey: "langType", order: 1 },
    { field: 'Name', header: 'Facility', name: 'Name', selected: true, langKey: "langFacility", order: 2 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 3 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'address', header: 'Address', name: 'address', sort: 'asc', selected: false, langKey: "langAddress", order: 5 },
    { field: 'city', header: 'City', name: 'city', selected: false, langKey: "langCity", order: 6 },
    { field: 'state', header: 'State', name: 'state', selected: false, langKey: "langState", order: 7 },
    { field: 'FacilityNumberOfPCs', header: 'Users', name: 'FacilityNumberOfPCs', selected: false, langKey: "langUsers", order: 8 },
    { field: 'sitename', header: 'Site', name: ' sitename', selected: true, langKey: "langSite", order: 9 },
    { field: 'FirstName', header: 'Contact', name: ' FirstName', selected: true, langKey: "langContact", order: 10 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 11 },
];
exports.ipNetworksColumns = [
    { field: 'subnetName', header: 'Network', name: 'subnetName', selected: true, langKey: "langNetwork", order: 1 },
    { field: 'network', header: 'Network Address', name: 'network', sort: 'asc', selected: true, langKey: "langNetworkAddress", order: 2 },
    { field: 'vlanid', header: 'VLAN', name: 'vlanid', selected: true, langKey: "langVLAN", order: 3 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 4 },
    { field: 'site', header: 'Site', name: 'site', selected: true, langKey: "langSite", order: 5 },
    { field: 'Devices', header: 'Devices', name: 'Devices', selected: true, langKey: "langObjectDevices", order: 6 },
    { field: 'IPAddresses', header: 'IPs', name: 'IPAddresses', selected: true, langKey: "langIPs", order: 7 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 8 },
];
exports.passwordsColumns = [
    { field: 'itemName', header: 'Name', name: 'itemName', sort: 'asc', selected: true, langKey: 'langName', order: 1 },
    {
        field: 'credentialDescription',
        header: 'Description',
        name: 'credentialDescription',
        sort: 'asc',
        selected: false,
        langKey: 'langDescription',
        order: 2
    },
    { field: 'itemType', header: 'Type', name: 'itemType', selected: true, langKey: 'langType', order: 3 },
    { field: 'itemCompany', header: 'Company', name: 'itemCompany', selected: true, langKey: 'langCompany', order: 4 },
    { field: 'user', header: 'User', name: 'user', selected: true, langKey: 'langUser', order: 5 },
    { field: 'password', header: 'Password', name: 'password', selected: true, langKey: 'langPassword', order: 6 },
    { field: 'userName', header: 'userName', name: 'userName', selected: true, langKey: "langUsername", order: 7 },
    //{ field: 'PwnedStatus', header: 'Check Password', name: 'PwnedStatus', selected: true, langKey: 'langIsPasswordPwned', order: 7 },
    //{ field: 'PwnedStatusUsername', header: 'Check Username', name: 'PwnedStatusUsername', selected: true, langKey: 'langIsUsernamePwned', order: 8 },
    { field: 'modified', header: 'Last Updated', name: 'modified', selected: true, langKey: 'langLastUpdated', order: 9 },
    { field: 'credentials', header: 'Credentials', name: 'credentials', selected: true, langKey: 'langCredentials', order: 10 },
];
exports.servicesColumns = [
    { field: 'ServiceName', header: 'Name', name: 'ServiceName', sort: 'asc', selected: true, langKey: "langName", order: 1 },
    { field: 'ObjectType', header: 'Object Type', name: 'ObjectType', selected: true, langKey: "langObjectType", order: 2 },
    { field: 'ItemType', header: 'Item Type', name: 'ItemType', selected: true, langKey: "langItemType", order: 3 },
    { field: 'ItemName', header: 'Item Name', name: 'ItemName', selected: true, langKey: "langItemName", order: 4 },
    /*{ field: 'Img', header: 'Icon', name: 'Img', selected: true, langKey: "langIcon", order: 5 },*/
    { field: 'ClientName', header: 'Company', name: 'ClientName', sort: 'asc', selected: false, langKey: "langCompany", order: 6 },
    { field: 'ServiceDescription', header: 'Description', name: 'ServiceDescription', selected: true, langKey: "langDescription", order: 7 },
];
exports.sitesColumns = [
    { field: 'name', header: 'Site', name: 'name', sort: 'asc', selected: true, langKey: "langSite", order: 1 },
    { field: 'FirstName', header: 'Contact', name: 'FirstName', selected: true, langKey: "langContact", order: 2 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 3 },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 4 },
    { field: 'address', header: 'Address', name: 'address', sort: 'asc', selected: false, langKey: "langAddress", order: 5 },
    { field: 'city', header: 'City', name: 'city', selected: false, langKey: "langCity", order: 6 },
    { field: 'state', header: 'State', name: 'state', selected: false, langKey: "langState", order: 7 },
    { field: 'sitenumberofpcs', header: 'Users', name: 'sitenumberofpcs', selected: false, langKey: "langUsers", order: 8 },
    { field: 'telephone', header: 'Telephone', name: 'telephone', selected: true, langKey: "langTelephone", order: 9 },
    { field: 'inout', header: 'Active', name: 'inout', selected: false, langKey: "langActive", order: 10 },
];
exports.vmwareHostsColumns = [
    { field: 'company', header: 'Company', name: 'company', selected: true, langKey: "langCompany", order: 1 },
    { field: 'vCenterServer', header: 'vCenterServer', name: 'vCenterServer', selected: true, langKey: "langvCenterServer", order: 2 },
    { field: 'Name', header: 'Name', name: 'Name', selected: true, langKey: "langName", order: 3 },
    { field: 'PowerState', header: 'PowerState', name: 'PowerState', selected: true, langKey: "langPowerState", order: 4 },
    { field: 'Manufacturer', header: 'Manufacturer', name: 'Manufacturer', selected: true, langKey: "langManufacturer", order: 5 },
    { field: 'Model', header: 'Model', name: 'Model', selected: true, langKey: "langModel", order: 6 },
    { field: 'Version', header: 'Version', name: 'Version', selected: true, langKey: "langVersion", order: 7 },
    { field: 'Build', header: 'Build', name: 'Build', selected: true, langKey: "langBuild", order: 8 },
    { field: 'NumCpu', header: 'NumCpu', name: 'NumCpu', selected: false, langKey: "langNumCpu", order: 9 },
    { field: 'CpuTotalMhz', header: 'CpuTotalMhz', name: 'CpuTotalMhz', selected: false, langKey: "langCpuTotalMhz", order: 10 },
    { field: 'CpuUsageMhz', header: 'CpuUsageMhz', name: 'CpuUsageMhz', selected: false, langKey: "langCpuUsageMhz", order: 11 },
    { field: 'State', header: 'State', name: 'State', selected: false, langKey: "langState", order: 12 },
    { field: 'ConnectionState', header: 'ConnectionState', name: 'ConnectionState', selected: false, langKey: "langConnectionState", order: 13 },
    { field: 'IsStandalone', header: 'IsStandalone', name: 'IsStandalone', selected: false, langKey: "langIsStandalone", order: 14 },
    { field: 'LicenseKey', header: 'LicenseKey', name: 'LicenseKey', selected: false, langKey: "langLicenseKey", order: 15 },
    { field: 'Parent', header: 'Parent', name: 'Parent', selected: false, langKey: "langParent", order: 16 },
    { field: 'ParentId', header: 'ParentId', name: 'ParentId', selected: false, langKey: "langParentId", order: 17 },
    { field: 'Uid', header: 'Uid', name: 'Uid', selected: false, langKey: "langUid", order: 18 },
    { field: 'Id', header: 'Id', name: 'Id', selected: false, langKey: "langId", order: 19 },
    { field: 'Client', header: 'Client', name: 'Client', selected: false, langKey: "langClient", order: 20 },
    { field: 'MemoryTotalMB', header: 'MemoryTotalMB', name: 'MemoryTotalMB', selected: false, langKey: "langMemoryTotalMB", order: 21 },
    { field: 'MemoryTotalGB', header: 'MemoryTotalGB', name: 'MemoryTotalGB', selected: false, langKey: "langMemoryTotalGB", order: 22 },
    { field: 'MemoryUsageMB', header: 'MemoryUsageMB', name: 'MemoryUsageMB', selected: false, langKey: "langMemoryUsageMB", order: 23 },
    { field: 'MemoryUsageGB', header: 'MemoryUsageGB', name: 'MemoryUsageGB', selected: false, langKey: "langMemoryUsageGB", order: 24 },
    { field: 'ProcessorType', header: 'ProcessorType', name: 'ProcessorType', selected: false, langKey: "langProcessorType", order: 25 },
    { field: 'HyperthreadingActive', header: 'HyperthreadingActive', name: 'HyperthreadingActive', selected: false, langKey: "langHyperthreadingActive", order: 26 },
    { field: 'TimeZone', header: 'TimeZone', name: 'TimeZone', selected: false, langKey: "langTimeZone", order: 27 },
    { field: 'VMSwapfileDatastore', header: 'VMSwapfileDatastore', name: 'VMSwapfileDatastore', selected: false, langKey: "langVMSwapfileDatastore", order: 28 },
    { field: 'StorageInfo', header: 'StorageInfo', name: 'StorageInfo', selected: false, langKey: "langStorageInfo", order: 29 },
    { field: 'NetworkInfo', header: 'NetworkInfo', name: 'NetworkInfo', selected: false, langKey: "langNetworkInfo", order: 30 },
    { field: 'DiagnosticPartition', header: 'DiagnosticPartition', name: 'DiagnosticPartition', selected: false, langKey: "langDiagnosticPartition", order: 31 },
    { field: 'FirewallDefaultPolicy', header: 'FirewallDefaultPolicy', name: 'FirewallDefaultPolicy', selected: false, langKey: "langFirewallDefaultPolicy", order: 32 },
    { field: 'MaxEVCMode', header: 'MaxEVCMode', name: 'MaxEVCMode', selected: false, langKey: "langMaxEVCMode", order: 33 },
];
exports.vmwareVmsColumns = [
    { field: 'company', header: 'Company', name: 'company', selected: true, langKey: "langCompany", order: 1 },
    { field: 'vCenterServer', header: 'vCenterServer', name: 'vCenterServer', selected: true, langKey: "langvCenterServer", order: 2 },
    { field: 'VMName', header: 'VMName', name: 'VMName', selected: true, langKey: "langVMName", order: 3 },
    { field: 'Host', header: 'Host', name: 'Host', selected: true, langKey: "langHost", order: 4 },
    { field: 'OSFullName', header: 'OSFullName', name: 'OSFullName', selected: true, langKey: "langOSFullName", order: 5 },
    { field: 'State', header: 'State', name: 'State', selected: true, langKey: "langState", order: 6 },
    { field: 'PersistentId', header: 'PersistentId', name: 'PersistentId', selected: false, langKey: "langPersistentId", order: 7 },
    { field: 'CPU', header: 'CPU', name: 'CPU', selected: false, langKey: "langCPU", order: 8 },
    { field: 'Memory', header: 'Memory', name: 'Memory', selected: false, langKey: "langMemory", order: 9 },
    { field: 'Description', header: 'Description', name: 'Description', selected: false, langKey: "langDescription", order: 10 },
    { field: 'Folder', header: 'Folder', name: 'Folder', selected: false, langKey: "langFolder", order: 11 },
    { field: 'IPAddress', header: 'IPAddress', name: 'IPAddress', selected: false, langKey: "langIPAddress", order: 12 },
    { field: 'DiskGb', header: 'DiskGb', name: 'DiskGb', selected: false, langKey: "langDiskGb", order: 13 },
    { field: 'Cluster', header: 'Cluster', name: 'Cluster', selected: false, langKey: "langCluster", order: 14 },
    { field: 'Datastore', header: 'Datastore', name: 'Datastore', selected: false, langKey: "langDatastore", order: 15 },
    { field: 'MacAddress', header: 'MacAddress', name: 'MacAddress', selected: false, langKey: "langMacAddress", order: 16 },
    { field: 'Path', header: 'Path', name: 'Path', selected: false, langKey: "langPath", order: 17 },
    { field: 'NetworkName', header: 'NetworkName', name: 'NetworkName', selected: false, langKey: "langNetworkName", order: 18 },
    { field: 'NetworkAdapter', header: 'NetworkAdapter', name: 'NetworkAdapter', selected: false, langKey: "langNetworkAdapter", order: 19 },
    { field: 'Version', header: 'Version', name: 'Version', selected: false, langKey: "langVersion", order: 20 },
    { field: 'ToolsStatus', header: 'ToolsStatus', name: 'ToolsStatus', selected: false, langKey: "langToolsStatus", order: 21 },
    { field: 'NumCpuShares', header: 'NumCpuShares', name: 'NumCpuShares', selected: false, langKey: "langNumCpuShares", order: 22 },
    { field: 'CpuSharesLevel', header: 'CpuSharesLevel', name: 'CpuSharesLevel', selected: false, langKey: "langCpuSharesLevel", order: 23 },
    { field: 'NumMemShares', header: 'NumMemShares', name: 'NumMemShares', selected: false, langKey: "langNumMemShares", order: 24 },
    { field: 'MemSharesLevel', header: 'MemSharesLevel', name: 'MemSharesLevel', selected: false, langKey: "langMemSharesLevel", order: 25 },
    { field: 'ResourcePool', header: 'ResourcePool', name: 'ResourcePool', selected: false, langKey: "langResourcePool", order: 26 },
];
exports.templateFieldsColumns = [
    { field: 'objecttype', header: 'Item', name: 'objecttype', selected: true, langKey: 'langItem', order: 1 },
    { field: 'itemname', header: 'Name', name: 'itemname', selected: true, langKey: 'langName', order: 2 },
    { field: 'ItemValue', header: 'Value', name: 'ItemValue', selected: true, langKey: 'langValue', order: 3 },
];
exports.userColumns = [
    { field: 'FirstName', header: 'First Name', name: 'firstName', selected: false, langKey: "langFirstname" },
    { field: 'MiddleInitial', header: 'Middle Name', name: 'MiddleInitial', selected: false, langKey: "langMiddleInitial" },
    { field: 'LastName', header: 'Last Name', name: 'LastName', selected: false, langKey: "langLastname" },
    { field: 'FullName', header: 'Name', name: 'FullName', sort: 'asc', selected: true, langKey: "langName" },
    { field: 'username', header: 'Username', name: 'username', sort: 'asc', selected: false, langKey: "langUsername" },
    { field: 'currentlogindate', header: 'Last Login', name: 'currentlogindate', sort: 'asc', selected: true, langKey: "langLastLogin" },
    { field: 'Disabled', header: 'Enabled', name: 'Disabled', sort: 'asc', selected: true, langKey: "langEnabled" },
    { field: 'Access', header: 'Access', name: 'Access', sort: 'asc', selected: true, langKey: "langAccess" },
    { field: 'AddPermissions', header: 'Add', name: 'AddPermissions', sort: 'asc', selected: true, langKey: "langAdd" },
    { field: 'EditPermissions', header: 'Edit', name: 'EditPermissions', sort: 'asc', selected: true, langKey: "langEdit" },
    { field: 'DelPermissions', header: 'Delete', name: 'DelPermissions', sort: 'asc', selected: true, langKey: "langDelete" },
    { field: 'PasswordAccess', header: 'All Passwords', name: 'PasswordAccess', sort: 'asc', selected: true, langKey: "langAllPasswords" },
    { field: 'PasswordAdmin', header: 'Password Admin', name: 'PasswordAdmin', sort: 'asc', selected: true, langKey: "langPasswordAdmin" },
    /*{ field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }*/
];
exports.notificationsColumns = [
    { field: 'User', header: 'User', name: 'User', sort: 'asc', selected: true, langKey: "langUser", order: 1 },
    { field: 'Company', header: 'Company', name: 'Company', selected: true, langKey: "langCompany", order: 2 },
    { field: 'ItemType', header: 'Item Type', name: 'ItemType', selected: true, langKey: "langType", order: 3 },
    { field: 'ItemName', header: 'Item Name', name: 'ItemName', selected: true, langKey: "langName", order: 4 },
    { field: 'DBField', header: 'DB Field', name: 'DBField', selected: false, langKey: "langField", order: 5 },
    { field: 'DateChanged', header: 'Date Changed', name: 'DateChanged', selected: false, langKey: "langDateChanged", order: 6 },
    { field: 'OldValue', header: 'Old Value', name: 'OldValue', selected: true, langKey: "langOldValue", order: 7 },
    { field: 'NewValue', header: 'New Value', name: 'NewValue', selected: true, langKey: "langNewValue", order: 8 },
];
exports.companyAssignmentsColumns = [
    { field: 'ContactName', header: 'Name', name: 'ContactName', selected: true, langKey: "langName", order: 1 },
    { field: 'AssignedToCount', header: 'Assigned To', name: 'AssignedToCount', selected: true, langKey: "langAssignedTo", order: 2 },
    { field: 'ManagedByCount', header: 'Managed By', name: 'ManagedByCount', selected: true, langKey: "langManagedBy", order: 3 },
];
exports.directoryColumns = [
    { field: 'itemType', header: 'Type', name: 'itemType', sort: 'asc', selected: true, langKey: "langType", order: 1, dorder: 1 },
    { field: 'item', header: 'Contact', name: 'item', selected: true, langKey: "langContact", order: 2, dorder: 2 },
    { field: 'firstName', header: 'First Name', name: 'firstName', selected: false, langKey: "langFirstname", order: 3, dorder: 3 },
    { field: 'MiddleInitial', header: 'Middle Name', name: 'MiddleInitial', selected: false, langKey: "langMiddleInitial", order: 4, dorder: 4 },
    { field: 'LastName', header: 'Last Name', name: 'LastName', selected: false, langKey: "langLastname", order: 5, dorder: 5 },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany", order: 6, dorder: 6 },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 7, dorder: 7 },
    { field: 'ContactRating', header: 'ContactRating', name: 'ContactRating', selected: true, langKey: "langRating", order: 8, dorder: 8 },
    { field: 'sitename', header: 'Site', name: 'sitename', selected: false, langKey: "langSite", order: 9, dorder: 9 },
    { field: 'email', header: 'Email', name: 'email', selected: false, langKey: "langEmail", order: 10, dorder: 10 },
    { field: 'Telephone', header: 'Phone', name: 'Telephone', selected: false, langKey: "langPhone", order: 11, dorder: 11 },
    { field: 'cell', header: 'Mobile', name: 'cell', selected: false, langKey: "langMobile", order: 12, dorder: 12 },
    { field: 'InOut', header: 'Active', name: 'InOut', selected: false, langKey: "langActive", order: 14, dorder: 14 },
];
/**
 * Describes the types for the column types in the application.
 */
var ColumnTypesEnum;
(function (ColumnTypesEnum) {
    ColumnTypesEnum["Accounts"] = "Accounts";
    ColumnTypesEnum["Agreements"] = "Agreements";
    ColumnTypesEnum["Cabinets"] = "Cabinets";
    ColumnTypesEnum["Directory"] = "Directory";
    ColumnTypesEnum["Company"] = "Company";
    ColumnTypesEnum["Configs"] = "Configs";
    ColumnTypesEnum["Contacts"] = "Contacts";
    ColumnTypesEnum["Devices"] = "Devices";
    ColumnTypesEnum["Documents"] = "Documents";
    ColumnTypesEnum["Facilities"] = "Facilities";
    ColumnTypesEnum["Form"] = "Form";
    ColumnTypesEnum["FormInstance"] = "FormInstance";
    ColumnTypesEnum["IPNetworks"] = "IPNetworks";
    ColumnTypesEnum["KbList"] = "KbList";
    ColumnTypesEnum["Notifications"] = "Notifications";
    ColumnTypesEnum["Password"] = "Password";
    ColumnTypesEnum["Services"] = "Services";
    ColumnTypesEnum["Sites"] = "Sites";
    ColumnTypesEnum["Users"] = "Users";
    ColumnTypesEnum["VMWareHosts"] = "VMWareHosts";
    ColumnTypesEnum["VMWareVMs"] = "VMWareVMs";
    ColumnTypesEnum["CompanyAssignments"] = "CompanyAssignments";
})(ColumnTypesEnum = exports.ColumnTypesEnum || (exports.ColumnTypesEnum = {}));
exports.accountsColumnsPrint = [
    { field: 'item', header: 'Account', name: 'item', selected: true, langKey: "langName", order: 1, width: '30%' },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 1, width: '40%' },
    { field: 'LoginExists', header: 'Login', name: 'LoginExists', selected: false, langKey: "langLogin", order: 3, width: '15%' },
    { field: 'expireDate', header: 'Expires', name: 'expireDate', selected: false, langKey: "langExpireDate", order: 4, width: '15%' },
];
exports.agreementsColumnsPrint = [
    { field: 'item', header: 'Agreement', name: 'item', selected: true, langKey: "langName", order: 3, width: '30%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 5, width: '35%' },
    { field: 'SiteName', header: 'Site', name: 'SiteName', selected: true, langKey: "langSite", order: 6, width: '20%' },
    { field: 'ExpireDate', header: 'Expires', name: 'ExpireDate', selected: false, langKey: "langExpires", order: 12, width: '15%' }
];
exports.contactsColumnsPrint = [
    { field: 'item', header: 'Contact', name: 'item', selected: true, langKey: "langName", order: 2, dorder: 2, width: '20%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 7, dorder: 7, width: '25%' },
    { field: 'email', header: 'Email', name: 'email', selected: false, langKey: "langEmail", order: 10, dorder: 10, width: '25%' },
    { field: 'Telephone', header: 'Phone', name: 'Telephone', selected: false, langKey: "langPhone", order: 11, dorder: 11, width: '15%' },
    { field: 'cell', header: 'Mobile', name: 'cell', selected: false, langKey: "langMobile", order: 12, dorder: 12, width: '15%' },
];
exports.configsColumnsPrint = [
    { field: 'item', header: 'Configuration', name: 'item', selected: true, langKey: "langName", order: 2, width: '50%' },
    { field: 'ciDescription', header: 'Description', name: 'ciDescription', selected: true, langKey: "langDescription", order: 4, width: '50%' },
];
exports.devicesColumnsPrint = [
    { field: 'name', header: 'Device', name: 'name', selected: true, langKey: "langName", order: 2, width: '15%' },
    { field: 'sitename', header: 'Site', name: 'sitename', sort: 'asc', selected: false, langKey: "langSite", order: 9, width: '15%' },
    { field: 'PrefferedAccessDisplay', header: 'Preferred Access', name: 'PrefferedAccessDisplay', selected: true, langKey: "langpreferredAccess", order: 12, width: '15%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4, width: '20%' },
    { field: 'Model', header: 'Model', name: 'Model', selected: false, langKey: "langModel", order: 14, width: '10%' },
    { field: 'Make', header: 'Make', name: 'Make', selected: false, langKey: "langMake", order: 13, width: '10%' },
];
exports.documentsColumnsPrint = [
    { field: 'DocName', header: 'Document', name: 'DocName', selected: true, langKey: "langName", order: 2, width: '30%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4, width: '40%' },
    { field: 'classification', header: 'Classification', name: 'classification', selected: true, langKey: "langClassification", order: 7, width: '30%' },
];
exports.facilitiesColumnsPrint = [
    { field: 'Name', header: 'Facility', name: 'Name', selected: true, langKey: "langName", order: 2, width: '25%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4, width: '35%' },
    { field: 'sitename', header: 'Site', name: ' sitename', selected: true, langKey: "langSite", order: 9, width: '20%' },
    { field: 'FirstName', header: 'Contact', name: ' FirstName', selected: true, langKey: "langContact", order: 10, width: '20%' },
];
exports.cabinetsColumnsPrint = [
    { field: 'Name', header: 'Cabinet', name: 'Name', sort: 'asc', selected: true, langKey: "langName", order: 1, width: '20%' },
    { field: 'FirstName', header: 'Contact', name: 'FirstName', selected: true, langKey: "langContact", order: 2, width: '20%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 4, width: '30%' },
    { field: 'CabinetSiteName', header: 'CabinetSiteName', name: 'CabinetSiteName', selected: true, langKey: 'langSite', order: 8, width: '15%' },
    { field: 'FacilityName', header: 'FacilityName', name: 'FacilityName', selected: true, langKey: 'langFacility', order: 9, width: '15%' },
];
exports.formInstancesColumnsPrint = [
    { field: 'formname', header: 'Form', name: 'formname', sort: 'asc', selected: true, langKey: "langName", order: 1, width: '30%' },
    { field: 'Name', header: 'Filled Form', name: 'Name', selected: true, langKey: "langFiledForm", order: 2, width: '40%' },
    { field: 'fn', header: 'User', name: 'fn', selected: false, langKey: "langUser", order: 3, width: '15%' },
    { field: 'modifieddate', header: 'Modified Date', name: 'modifieddate', selected: false, langKey: "langModifiedDate", order: 4, width: '15%' },
];
exports.kbsColumnsPrint = [
    { field: 'KBCategoryName', header: 'Category', name: 'KBCategoryName', sort: 'asc', selected: true, langKey: "langName", order: 1, width: '20%' },
    { field: 'KBSubcategoryName', header: 'Subcategory', name: 'KBSubcategoryName', selected: true, langKey: "langSubcategory", order: 2, width: '20%' },
    { field: 'kbname', header: 'KB Name', name: 'kbname', selected: true, langKey: "langKBName", order: 3, width: '25%' },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 5, width: '35%' },
];
exports.sitesColumnsPrint = [
    { field: 'name', header: 'Site', name: 'name', sort: 'asc', selected: true, langKey: "langName", order: 1, width: '25%' },
    { field: 'FirstName', header: 'Contact', name: 'FirstName', selected: true, langKey: "langContact", order: 2, width: '25%' },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription", order: 4, width: '50%' },
];
exports.ipNetworksColumnsPrint = [
    { field: 'subnetName', header: 'Network', name: 'subnetName', selected: true, langKey: "langName", order: 1, width: '25%' },
    { field: 'network', header: 'Network Address', name: 'network', sort: 'asc', selected: true, langKey: "langNetworkAddress", order: 2, width: '15%' },
    { field: 'vlanid', header: 'VLAN', name: 'vlanid', selected: true, langKey: "langVLAN", order: 3, width: '5%' },
    { field: 'site', header: 'Site', name: 'site', selected: true, langKey: "langSite", order: 5, width: '10%' },
    { field: 'Devices', header: 'Devices', name: 'Devices', selected: true, langKey: "langObjectDevices", order: 6, width: '10%' },
    { field: 'IPAddresses', header: 'IPs', name: 'IPAddresses', selected: true, langKey: "langIPs", order: 7, width: '5%' },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription", order: 8, width: '30%' },
];
exports.interactionsColumns = [
    { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langUser", order: 1 },
    { field: 'ClientName', header: 'ClientName', name: 'ClientName', selected: true, langKey: "langCompany", order: 2 },
    { field: 'itemname', header: 'itemname', name: 'itemname', selected: true, langKey: "langItem", order: 3 },
    { field: 'Note', header: 'Note', name: 'Note', selected: true, langKey: "langNote", order: 4 },
    { field: 'DateTime', header: 'DateTime', name: 'DateTime', selected: false, langKey: "langDataTime", order: 5 },
];
/**
 * Searchs and returns the default columns for the given type.
 *
 * @param type is the type to be used for obtaining the default columns
 * @returns the default columns given the type.
 */
var getColumnsByType = function (type) {
    var defaultColumns = [];
    switch (type) {
        case ColumnTypesEnum.Accounts:
            defaultColumns = exports.accountsColumns;
            break;
        case ColumnTypesEnum.Agreements:
            defaultColumns = exports.agreementsColumns;
            break;
        case ColumnTypesEnum.Cabinets:
            defaultColumns = exports.cabinetsColumns;
            break;
        case ColumnTypesEnum.Directory:
            defaultColumns = exports.directoryColumns;
            break;
        case ColumnTypesEnum.Company:
            defaultColumns = exports.companiesColumns;
            break;
        case ColumnTypesEnum.Configs:
            defaultColumns = exports.configsColumns;
            break;
        case ColumnTypesEnum.Contacts:
            defaultColumns = exports.contactsColumns;
            break;
        case ColumnTypesEnum.Devices:
            defaultColumns = exports.devicesColumns;
            break;
        case ColumnTypesEnum.Documents:
            defaultColumns = exports.documentsColumns;
            break;
        case ColumnTypesEnum.Facilities:
            defaultColumns = exports.facilitiesColumns;
            break;
        case ColumnTypesEnum.FormInstance:
            defaultColumns = exports.formInstancesColumns;
            break;
        case ColumnTypesEnum.IPNetworks:
            defaultColumns = exports.ipNetworksColumns;
            break;
        case ColumnTypesEnum.KbList:
            defaultColumns = exports.kbsColumns;
            break;
        case ColumnTypesEnum.Notifications:
            defaultColumns = exports.notificationsColumns;
            break;
        case ColumnTypesEnum.Password:
            defaultColumns = exports.passwordsColumns;
            break;
        case ColumnTypesEnum.Services:
            defaultColumns = exports.servicesColumns;
            break;
        case ColumnTypesEnum.Sites:
            defaultColumns = exports.sitesColumns;
            break;
        case ColumnTypesEnum.Users:
            defaultColumns = exports.userColumns;
            break;
        case ColumnTypesEnum.VMWareHosts:
            defaultColumns = exports.vmwareHostsColumns;
            break;
        case ColumnTypesEnum.VMWareVMs:
            defaultColumns = exports.vmwareVmsColumns;
            break;
        case ColumnTypesEnum.CompanyAssignments:
            defaultColumns = exports.companyAssignmentsColumns;
            break;
        default:
            defaultColumns = [];
            break;
    }
    return defaultColumns;
};
exports.getColumnsByType = getColumnsByType;
//# sourceMappingURL=datagrid-columns.js.map