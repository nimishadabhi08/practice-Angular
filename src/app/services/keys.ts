
import { Injectable } from '@angular/core';

@Injectable()
export class KEYS {

  public static readonly CUSTOMER = 'customer';
  public static readonly CUSTOMER_ID = 'customer_id';
  public static readonly CURRENT_USER = 'current_user';
  public static readonly CURRENT_COMPANY = 'currentCompany';
  public static readonly USER_PERMISSIONS = 'user_permissions';
  public static readonly ACCESS_TOKEN = 'access_token';
  public static readonly ID_TOKEN = 'id_token';
  public static readonly REFRESH_TOKEN = 'refresh_token';
  public static readonly TOKEN_EXPIRES_IN = 'expires_in';
  public static readonly REMEMBER_ME = 'remember_me';
  public static readonly LANGUAGE = 'language';
  public static readonly HOME_URL = 'home_url';
  public static readonly SYNOPSIS_SELECTION = 'synopsisSelection';
  public static readonly AUTO_LOGOUT_TIMESTAMP = 'autoLogoutTimestamp';
  public static readonly PORTAL5_TOKEN = 'p5_token';
  public static readonly PORTAL5_SECRET = 'p5_secret';
  public static readonly LOGIN_SETTING = 'login_setting';

  // Add object values
  public static readonly ACCOUNT_TYPE_ID = 'accountTypeId';
  public static readonly AGREEMENT_TYPE_ID = 'agreementTypeId';
  public static readonly AGREEMENT_SUB_TYPE_ID = 'agreementSubTypeId';  
  public static readonly CONFIG_TYPE_ID = 'configTypeId';
  public static readonly CONTACT_TYPE_ID = 'contactTypeId';
  public static readonly COMPANY_TYPE_ID = 'companyTypeId';
  public static readonly COMPANY_CONTACT_TYPE_ID = 'companyContactTypeId';
  public static readonly DEVICE_TYPE_ID = 'deviceTypeId';
  public static readonly DOCUMENT_TYPE_ID = 'documentTypeId';
  public static readonly FACILITY_TYPE_ID = 'facilityTypeId';
  public static readonly FORM_TYPE_ID = 'formTypeId';  
  public static readonly SUB_FORM_TYPE_ID = 'subFormTypeId';    
  public static readonly IP_NETWORK_TYPE_ID = 'ipNetworkTypeId';   
  public static readonly KB_CATEGORY_TYPE_ID = 'kbCategoryTypeId';   
  public static readonly KB_SUB_CATEGORY_TYPE_ID = 'kbSubCategoryTypeId';         
  
  // Routes
  public static readonly ACCOUNTS_URL = '/app/accounts';
  public static readonly AGREEMENTS_URL = '/app/agreements';
  public static readonly CONTACTS_URL = '/app/contacts';
  public static readonly CONFIGURATIONS_URL = '/app/configurations';
  public static readonly DEVICES_URL = '/app/devices';
  public static readonly DOCUMENTS_URL = '/app/documents';
  public static readonly IP_NETWORKS_URL = '/app/ipnetworks';
  public static readonly KBS_URL = '/app/kbs';
  public static readonly SITES_URL = '/app/sites';
  public static readonly FACILITIES_URL = '/app/facilities';
  public static readonly CABINETS_URL = '/app/cabinets';
  public static readonly COMPANIES_URL = '/app/companies';
  public static readonly USERS_URL = 'app/admin-settings/security/users';
  public static readonly REPORTS_URL = '/app/reports/advanced-search';
  public static readonly ADD_REPORT_URL = '/app/reports/add-report';
  
  // Properties
  public static readonly SHOULD_REFRESH_LEFT_MENU = 'shouldRefreshLeftMenu';

  public static readonly CURRENT_USER_PUBLIC = 'current_user_public';

  public static readonly RECENT_COMPANY_LIST = 'recent_company_list';

  public static readonly SAML_KEY = 'samlKey';

  public static readonly ENCRYPTION_KEY = 'eKey';

  public static readonly ADD_OBJECT_URL = 'addObjecturl';

  //Menu
  public static readonly GLOBAL_PREVIOUS_MENU = 'GlobalPreviousMenu';
  public static readonly PREVIOUS_MENU = 'PreviousMenu';

  public static readonly NEW_OBJECT_ADDED = 'NewObjectAdded';
  public static readonly SELECTED_SORTING = 'SelectedSortingForUser';
}
