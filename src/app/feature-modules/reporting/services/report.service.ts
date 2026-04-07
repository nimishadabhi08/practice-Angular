import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { ReportCriteria } from '../models/advanced-search/edit-report.model';
import { ReportInfo, SavedReport } from '../models/advanced-search/reports.model';
import { GenerateReport } from '../models/advanced-search/generate-report.model';
import { Router } from '@angular/router';
import { KEYS } from '../../../services/keys';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import {
  accountsColumns,
  agreementsColumns,
  cabinetsColumns,
  companiesColumns,
  configsColumns,
  contactsColumns,
  devicesColumns,
  documentsColumns,
  facilitiesColumns,
  formInstancesColumns,
  ipNetworksColumns,
  kbsColumns,
  passwordsColumns,
  sitesColumns
} from '../../../portal/utils/datagrid-columns';
import { TranslateService } from '@ngx-translate/core';
import { uniqBy } from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../components/loader/loader.service';
import { concatMap, finalize, take } from 'rxjs/operators';
import { ExecutedReportService } from '../../../services/executed-report.service';

@Injectable()
export class ReportService {
  private readonly REPORTS_URL = this._config.config.apiURL + '/reports/?rID=Report';
  private readonly REPORT_CRITERIA_URL = this._config.config.apiURL + '/reports/?rID=ReportCriteria&QP=1';
  private readonly GENERATE_REPORT_URL = this._config.config.apiURL + '/reports/?rID=GenerateReport&Version=2';
  private readonly DELETE_REPORT_URL = this._config.config.apiURL + '/delete/?rID=Entity&Type=Report&ID=';

  private user: any;

  constructor(
    private _config: AppConfig,
    private _http: HttpClient,
    private _router: Router,
    private _storeService: LocalStoreManager,
    private _translate: TranslateService,
    private _toastr: ToastrService,
    private loader: LoaderService,
    private executedReportService: ExecutedReportService,
  ) {
    this.user = this._storeService.getDataObject<any>(KEYS.CURRENT_USER);
  }

  public getReports(): Observable<ReportInfo> {
    if (this.user.AccessLevel === 100 || this.user.ReportAdmin == true || this.user.ReportAdmin == 'true') {
      return this._http.get<ReportInfo>(this.REPORTS_URL);
    }
    else {
      return of({ Success: false, Message: this._translate.instant('langOnlyAdminsCanListReports'), SavedReports: [] } as ReportInfo);
    }
  }

  /**
   * Gets the report criteria for a report.
   * 
   * @param reportDescription optional - is the description
   * @param reportCategory is the category
   * @param reportClass is the class
   * @param displayOutOfService indicates if it should display out of service objects
   * @param saveReport indicates if the report should be saved
   * @param reportId is the report id
   * @returns 
   */
  public getReportCriteria(reportDescription: string, reportCategory: string, reportClass: string, displayOutOfService: boolean, saveReport: boolean, reportId?: number): Observable<ReportCriteria> {
    const endpoint = `${this.REPORT_CRITERIA_URL}&ReportID=${reportId ? reportId : ''}&ReportDescription=${reportDescription}&ReportCategory=${reportCategory}&ReportClass=${reportClass}&DisplayOutOfService=${displayOutOfService}&SaveReport=${saveReport}`;
    return this._http.get<ReportCriteria>(endpoint);
  }

  public generateReport(data: any, clientId?: any): Observable<GenerateReport> {
    var endpoint = this.GENERATE_REPORT_URL;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this._http.post<GenerateReport>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public deleteReport(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_REPORT_URL + id);
  }

  public navigateByObjectName(result: any,reportName :any): void {
    switch (result.name) {
      case 'Accounts':
        this._router.navigate([KEYS.ACCOUNTS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Agreements':
        this._router.navigate([KEYS.AGREEMENTS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Contacts':
        this._router.navigate([KEYS.CONTACTS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Configurations':
      case 'Configs':
        this._router.navigate([KEYS.CONFIGURATIONS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Devices':
        this._router.navigate([KEYS.DEVICES_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Document Repositories':
        this._router.navigate([KEYS.DOCUMENTS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'IP Networks':
        this._router.navigate([KEYS.IP_NETWORKS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Knowledge Base Articles':
      case 'KBs':
        this._router.navigate([KEYS.KBS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Sites':
        this._router.navigate([KEYS.SITES_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Facilities':
        this._router.navigate([KEYS.FACILITIES_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Cabinets':
        this._router.navigate([KEYS.CABINETS_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Companies':
        this._router.navigate([KEYS.COMPANIES_URL], { queryParams: { reportName: reportName } });
        break;

      case 'Users':
        this._router.navigate([KEYS.USERS_URL], { queryParams: { reportName: reportName } });
        break;
    }
  }

  public getObjectOptions(type: string): Observable<any> {
    if (type === 'Client') {
      type = 'Company';
    }

    const allParam = '&All=1';

    let endpoint = '';
    let originalType = type;
    const typeInLowerCase = type.toLowerCase();
    const objects = [
      'user',
      'company',
      'account',
      'agreement',
      'contact',
      'configobject',
      'device',
      'document',
      'kb',
      'facility',
      'site',
      'cabinet',
      'ipnetwork',
      'address',
    ];
    const objectTypes = [
      'usertype',
      'companytype',
      'accounttype',
      'agreementtype',
      'contacttype',
      'configurationtype',
      'configobjecttype',
      'devicetype',
      'documenttype',
      'kbcategory',
      'facilitytype',
    ];
    const subTypes = ['agreementsubtype', 'kbsubcategory'];

    if (originalType == 'KBCategory' || originalType == 'KBSubCategory')
      originalType = 'KB';

    if (objects.includes(typeInLowerCase)) {
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalObject&ItemType=${originalType}&ItemID=${allParam}`;
      if (originalType == 'User')
        endpoint = `/api/portal4/updates/dropdowns/?rID=PortalObject&ItemType=${originalType}&ItemID=${allParam}&UserActivity=1`;
    } else if (objectTypes.includes(typeInLowerCase)) {
      const objectType = originalType.replace('Type', '');
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalType&ItemType=${objectType}&ItemID=${allParam}`;
    }
    else if (typeInLowerCase == "list") {
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalGroup&ItemType=Company`;
    } else if (subTypes.includes(typeInLowerCase)) {
      const subType = originalType.replace('SubType', '');
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalSubType&ItemType=${subType}&ShowAll=1&ItemID=${allParam}`;
    } else if (typeInLowerCase === 'country') {
      endpoint = '/api/portal4/addresses/?rID=CountryIDs';
    } else if (typeInLowerCase === 'itemtype') {
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalCustomOptions&ItemType=PortalType&ItemID=${allParam}`;
    } else {
      endpoint = `/api/portal4/updates/dropdowns/?rID=PortalCustomOptions&ItemType=${originalType}${allParam}`;
    }

    return this._http.get<any>(endpoint);
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  /**
   * Obtains the configured user columns from the login settings agains the default columns.
   * 
   * @param objectType is the object type for parsing and obtaining the columns
   * @param selectedColumns (optional) is the initial selected columns for the user
   * @returns an array of the columns with selected structure for the given report.
   */
  getReportSelectedColumns(objectType: string, selectedColumns?: any[]) {
    let reportSelectedColumns = [];

    // Populate default column options and user selected columns
    const columnsOptions = this.getColumnsByType(objectType);

    // If provided, use instead of getting the value from the user configuration
    let userSelectedColumns = selectedColumns;
    if (!selectedColumns) {
      userSelectedColumns = this.getUserSelectedColumns(objectType);
    }

    // Select user's columns
    if (userSelectedColumns) {
      // Translate columns
      for (const c of columnsOptions) {
        c.header = this._translate.instant(c.langKey);
      }

      const selectedColumns = uniqBy(userSelectedColumns.filter(c => c.selected === true), 'field');

      for (const userCol of selectedColumns) {
        for (const col of columnsOptions) {
          if (userCol.field === col.field) {
            reportSelectedColumns.push(col);
          }
        }
      }
    }

    return reportSelectedColumns;
  }



  /**
   * Gets the user configured selected columns for a given object.
   * 
   * @param objectType is the object type to get the configuration for
   * @returns a columns array from the user configuration
   */
  getUserSelectedColumns(objectType: string) {
    let userSelectedColumnsStr = '';
    let userSelectedColumns = [];

    switch (objectType) {
      case ObjectType.Agreement:
        userSelectedColumnsStr = this.user.SelectedColumnsAgreements ? this.user.SelectedColumnsAgreements : [];
        break;
      case ObjectType.Account:
        userSelectedColumnsStr = this.user.SelectedColumnsAccounts ? this.user.SelectedColumnsAccounts : [];
        break;
      case ObjectType.Cabinet:
        userSelectedColumnsStr = this.user.SelectedColumnsCabinets ? this.user.SelectedColumnsCabinets : [];
        break;
      case ObjectType.Company:
        userSelectedColumnsStr = this.user.SelectedColumnsCompany ? this.user.SelectedColumnsCompany : [];
        break;
      case ObjectType.ConfigObject:
        userSelectedColumnsStr = this.user.SelectedColumnsConfigs ? this.user.SelectedColumnsConfigs : [];
        break;
      case ObjectType.Configuration:
        userSelectedColumnsStr = this.user.SelectedColumnsConfigs ? this.user.SelectedColumnsConfigs : [];
        break;
      case ObjectType.Contact:
        userSelectedColumnsStr = this.user.SelectedColumnsContacts ? this.user.SelectedColumnsContacts : [];
        break;
      case ObjectType.Device:
        userSelectedColumnsStr = this.user.SelectedColumnsDevices ? this.user.SelectedColumnsDevices : [];
        break;
      case ObjectType.Document:
        userSelectedColumnsStr = this.user.SelectedColumnsDocuments ? this.user.SelectedColumnsDocuments : [];
        break;
      case ObjectType.Facility:
        userSelectedColumnsStr = this.user.SelectedColumnsFacilities ? this.user.SelectedColumnsFacilities : [];
        break;
      case ObjectType.Form:
        userSelectedColumnsStr = this.user.SelectedColumnsFormInstance ? this.user.SelectedColumnsFormInstance : [];
        break;
      case ObjectType.FormInstance:
        userSelectedColumnsStr = this.user.SelectedColumnsFormInstance ? this.user.SelectedColumnsFormInstance : [];
        break;
      case ObjectType.Form_Instance:
        userSelectedColumnsStr = this.user.SelectedColumnsFormInstance ? this.user.SelectedColumnsFormInstance : [];
        break;
      case ObjectType.IPNetwork:
        userSelectedColumnsStr = this.user.SelectedColumnsIPNetworks ? this.user.SelectedColumnsIPNetworks : [];
        break;
      case ObjectType.KB:
        userSelectedColumnsStr = this.user.SelectedColumnsKBs ? this.user.SelectedColumnsKBs : [];
        break;
      case ObjectType.Password:
        userSelectedColumnsStr = this.user.SelectedColumnsPasswords ? this.user.SelectedColumnsPasswords : [];
        break;
      case ObjectType.Site:
        userSelectedColumnsStr = this.user.SelectedColumnsSites ? this.user.SelectedColumnsSites : [];
        break;
      default:
        break;
    }

    try {
      if (userSelectedColumnsStr && userSelectedColumnsStr.length > 0) {
        const parsedColumns = JSON.parse(userSelectedColumnsStr);
        userSelectedColumns = parsedColumns;
      }
    }
    catch (err) {
      console.error(err);
    }

    return userSelectedColumns;
  }

  /**
   * Gets the default columns for a given object type.
   * 
   * @param type is the type of the object
   * @returns an array of columns by default for the object
   */
  getColumnsByType(type: string) {
    let columnsOptions = [];

    switch (type) {
      case ObjectType.Agreement:
        columnsOptions = agreementsColumns;
        break;
      case ObjectType.Account:
        columnsOptions = accountsColumns;
        break;
      case ObjectType.Cabinet:
        columnsOptions = cabinetsColumns;
        break;
      case ObjectType.Company:
        columnsOptions = companiesColumns;
        break;
      case ObjectType.ConfigObject:
        columnsOptions = configsColumns;
        break;
      case ObjectType.Configuration:
        columnsOptions = configsColumns;
        break;
      case ObjectType.Contact:
        columnsOptions = contactsColumns;
        break;
      case ObjectType.Device:
        columnsOptions = devicesColumns;
        break;
      case ObjectType.Document:
        columnsOptions = documentsColumns;
        break;
      case ObjectType.Facility:
        columnsOptions = facilitiesColumns;
        break;
      case ObjectType.Form:
        columnsOptions = formInstancesColumns;
        break;
      case ObjectType.FormInstance:
        columnsOptions = formInstancesColumns;
        break;
      case ObjectType.Form_Instance:
        columnsOptions = formInstancesColumns;
        break;
      case ObjectType.IPNetwork:
        columnsOptions = ipNetworksColumns;
        break;
      case ObjectType.KB:
        columnsOptions = kbsColumns;
        break;
      case ObjectType.Password:
        columnsOptions = passwordsColumns;
        break;
      case ObjectType.Site:
        columnsOptions = sitesColumns;
        break;
      default:
        break;
    }

    return columnsOptions;
  }

  /**
   * Requests report data to generate the report. At the end of this function, will call {@link Router.navigate}
   * for redirecting the user for the correct URL.
   * 
   * @param report is the SavedReport object to request the report from
   */
  public requestReport(report: SavedReport, clientID:any=null, callBack: any = null): void {
    this.loader.show();
    this.getReportCriteria(
      report.ReportDescription,
      report.ReportCategory,
      report.ReportClass,
      report.DisplayOutOfService,
      false,
      report.ReportID).pipe(
        take(1),
        concatMap(criteria => {
          let selectedColumns = [];

          if (criteria.Success === false) {
            return throwError(criteria);
          } else {
            const reportCriteriaData = [];

            (<ReportCriteria>criteria).ReportCriteria.forEach(rci => {
              reportCriteriaData.push({
                ReportCriteriaID: rci.ReportCriteriaID,
                CriteriaOrder: rci.CriteriaOrder.toString(),
                CriteriaAndOr: rci.CriteriaAndOr,
                CriteriaCategory: rci.CriteriaCategory,
                CriteriaClass: rci.CriteriaClass,
                CriteriaOperatorType: rci.CriteriaOperatorType,
                CriteriaOperator: rci.CriteriaOperator,
                CriteriaValueStart: rci.CriteriaValueStart,
                CriteriaValueEnd: rci.CriteriaValueEnd
              });
            });

            // Update selected columns with saved columns
            if (criteria.ReportResultColumns && criteria.ReportResultColumns.length > 0) {
              selectedColumns = criteria.ReportResultColumns;
            }
            else {
              // If not, use the default ones that user has configured for his account
              selectedColumns = this.getReportSelectedColumns(report.ReportClass);
            }

            const payload = {
              Data: {
                ReportID: report.ReportID,
                ReportName: report.ReportName,
                ReportDescription: report.ReportDescription,
                ReportCategory: report.ReportCategory,
                ReportClass: report.ReportClass,
                DisplayOutOfService: report.DisplayOutOfService,
                ReportCiteriaFormula: '',
                SaveReport: false,
                ReportCriteria: reportCriteriaData,
                ReportResultColumns: JSON.stringify(selectedColumns),
              }
            };

            return this.generateReport(payload, clientID);
          }
        }),
        finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response['AccessDenied'] == true) {
        this._toastr.error(response.Message,
          '', {
          enableHtml: true,
          timeOut: 5000,
        });
        this.loader.hide();
        return;
      }
        const result = JSON.parse(response.Result);
        
        if (report.ReportClass === 'WorkHistory') {
          result.name = 'Interactions';
          if (callBack)
            callBack(result);
        }
        else if (report.ReportCategory === 'PW') {
          result.name = 'PW';
          if (callBack)
            callBack(result);
        }else {
          this.executedReportService.setReport({ result, response });
          this.navigateByObjectName(result, report.ReportName);
        }
      }, error => {
        this._toastr.error(this._translate.instant('langErrorWhileGeneratingReport'));
      });
  }
}
