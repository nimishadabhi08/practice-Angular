import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { AppConfig } from '../../../app.config';
import { combineLatest, forkJoin, from, Observable, of, Subject, Subscription, throwError } from 'rxjs';
import { PortalReportOption } from '../../../shared/models/portal-report-option';
import { CustomTemplateSection } from '../../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../../shared/models/printable-custom-template.model';
import { ToastrService } from 'ngx-toastr';
import { catchError, concatMap, delay, filter, finalize, map, takeUntil, tap, toArray } from 'rxjs/operators';
import { Tab } from '../../../shared/models/tab.model';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { LocalCredential } from '../../../shared/models/local-credential.model';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { ListingType } from '../../../shared/models/enums/listing-type.enum';
import { TranslateService } from '@ngx-translate/core';
import { ModalProgressComponent } from '../../../shared/components/modal-progress/modal-progress.component';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../components/loader/loader.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PrintableReportsOptions } from '../models/printable-reports-options.enum';
import { PrintOptions } from '../models/print-options.model';
import { Utilities } from '../../../services/utilities';
import { forEach } from 'lodash';
import { PrintableReportOptionComponent } from './printable-report-option/printable-report-option.component';
import { LayoutService } from '../../../layout/layout.service';
import { ReportOptionModal } from '../../../shared/report-option/report-option.component';

@Component({
  selector: 'company-printable-reports',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './printable-reports.template.html',
  encapsulation: ViewEncapsulation.None
})

export class CompanyPrintableReports implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private reportCancelation: Subject<boolean> = new Subject<boolean>();

  reportOptions: PortalReportOption[];
  private _portalReportElements: PortalReportOption[] = [
    { title: 'Accounts', name: ObjectType.Account, checked: false, checkforlisting: false },
    { title: 'Agreements', name: ObjectType.Agreement, checked: false, checkforlisting: false },
    { title: 'Contacts', name: ObjectType.Contact, checked: false, checkforlisting: false },
    { title: 'Configs', name: ObjectType.ConfigObject, checked: false, checkforlisting: false },
    { title: 'Devices', name: ObjectType.Device, checked: false, checkforlisting: false },
    { title: 'Documents', name: ObjectType.Document, checked: false, checkforlisting: false },
    { title: 'KBs', name: ObjectType.KB, checked: false, checkforlisting: false },
    { title: 'Forms', name: ObjectType.FormInstance, checked: false, checkforlisting: false },
    { title: 'Sites', name: ObjectType.Site, checked: false, checkforlisting: false },
    { title: 'Facilities', name: ObjectType.Facility, checked: false, checkforlisting: false },
    { title: 'Cabinets', name: ObjectType.Cabinet, checked: false, checkforlisting: false },
    { title: 'IP Networks', name: ObjectType.IPNetwork, checked: false, checkforlisting: false }
  ];
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild(ModalProgressComponent) modalProgress: ModalProgressComponent;
  @ViewChild(PrintableReportOptionComponent) printableReportOption: PrintableReportOptionComponent;
  portalReportOptions: PortalReportOption[] = [];
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  wmiReportOptions: any[] = [];
  allDevices: boolean = true;
  interaction: boolean = false;
  fieldChange: boolean = false;
  loading: boolean = false;
  deviceTypeId: number = 0;
  ClientID: string = "";
  private baseURL = '';
  config: any;
  currentUser: any;
  private paramsSub: Subscription;
  private _currentCompany: any;
  maxElements: number;
  progressReport: number;
  reportName: string;
  currentReportItem: string;
  canCancel = false;
  breadCrumb: any = [];
  companyName: any = "";
  synposisResult: any = null;
  listingResult: any = null;
  columns: number = 4;
  isListingSelected: boolean = false;
  isSyn: boolean = false;
  reportOption: any;
  options: any;
  displayOutOfService: any;
  passwordList: any;

  reportClassification: any = "";
  constructor(
    _config: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private _toastr: ToastrService,
    private _currentCompanyService: CurrentCompanyService,
    private translate: TranslateService,
    private modals: ModalsService,
    private loader: LoaderService,
    protected utilities: Utilities,
    private layoutService: LayoutService
  ) {
    this.config = _config.getConfig();
    this.baseURL = this.config.rootURL;

    this.paramsSub = route.queryParams.subscribe(params => {


      this.ClientID = params['ClientID'] || params['clientID'] ? params['ClientID'] || params['clientID'] : ""
      this.companyName = params['clientName'] ? params['clientName'] : ""
      this.breadCrumb = [
        {
          "Value": "Dashboard",
          "Internal": true,
          "Icon": "fi flaticon-home",
          "Path": "app/dashboard"
        },
        {
          "Value": "Companies",
          "Internal": true,
          "Icon": "fa fa-company",
          "Path": "app/companies"
        },
        {
          "Value": this.companyName,
          "Internal": true,
          "Icon": "fa fa-company",
          "Path": "app/companies/" + this.ClientID
        }
      ];

    })

    this.currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.initPortalReportElements();
    this.initWMIReportElements();
    this._currentCompanyService.getCurrentCompany().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => this._currentCompany = response);

    //Get Report Option
    this.sharedService.getReportOptions().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.reportOption = response;
    });


    // Remove Password option if current user is not Password Admin
    if (!this.currentUser.PasswordAdmin || this.currentUser.PasswordAdmin === false) {
      this._portalReportElements = this._portalReportElements.filter(r => r.name !== ObjectType.Password);
    }

   this.getPrintCriteria();
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  initWMIReportElements() {
    this.addWMIReportElements("Logo", "lg");
    this.addWMIReportElements("Header", "h");
    this.addWMIReportElements("Tab Delimited", "t", false);
    this.addWMIReportElements("Hide out of service objects", "O", false);
    //this.addWMIReportElements("Document Classification", "c", false);
    this.addWMIReportElements("Disk Usage", "DU", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Serial", value: "1" },
      { label: "Sort by Drive", value: "2" },
      { label: "Sort by LastErrorCode", value: "3" },
      { label: "Sort by Compression", value: "4" },
      { label: "Sort by File System", value: "5" },
      { label: "Sort by Size", value: "6" },
      { label: "Sort by Free Space", value: "7" },
      { label: "Sort by Used Space", value: "8" },
      { label: "Sort by % Free Space", value: "9" }
    ]);

    this.addWMIReportElements("Physical Disks", "PD", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Name", value: "21" },
      { label: "Manufacturer", value: "27" }
    ]);

    this.addWMIReportElements("Software", "SW", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Install Date", value: "1" },
      { label: "Sort by Application Name", value: "2" },
      { label: "Sort by Vendor", value: "3" },
      { label: "Sort by Version", value: "4" },
      { label: "Sort by Processor Type", value: "5" }
    ]);

    this.addWMIReportElements("Shares", "US", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Name", value: "1" },
      { label: "Sort by Caption", value: "2" },
      { label: "Sort by Path", value: "3" },
      { label: "Sort by Maximum Allowed", value: "4" },
      { label: "Sort by Type", value: "5" }
    ]);

    this.addWMIReportElements("Services", "UH", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Service", value: "1" },
      { label: "Sort by State", value: "2" },
      { label: "Sort by Start Mode", value: "3" }
    ]);

    this.addWMIReportElements("USB Devices", "USB", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Description", value: "1" },
      { label: "Sort by PnPDeviceID", value: "2" }
    ]);

    this.addWMIReportElements("Processor", "PC", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by DeviceID", value: "1" },
      { label: "Sort by AddressWidth", value: "2" },
      { label: "Sort by Caption", value: "3" },
      { label: "Sort by Manufacturer", value: "4" },
      { label: "Sort by MaxClockSpeed", value: "5" },
      { label: "Sort by Name", value: "6" },
      { label: "Sort by NumberOfCores", value: "7" },
      { label: "Sort by NumberOfLogicalProcessors", value: "8" },
      { label: "Sort by ConfigManagerErrorCode", value: "9" },
      { label: "Sort by ConfigManagerUserConfig", value: "10" },
      { label: "Sort by CpuStatus", value: "11" },
      { label: "Sort by CreationClassName", value: "12" },
      { label: "Sort by Architecture", value: "13" },
      { label: "Sort by Availability", value: "14" },
      { label: "Sort by CurrentClockSpeed", value: "15" },
      { label: "Sort by CurrentVoltage", value: "16" },
      { label: "Sort by DataWidth", value: "17" },
      { label: "Sort by Description", value: "18" },
      { label: "Sort by ErrorCleared", value: "19" },
      { label: "Sort by ErrorDescription", value: "20" },
      { label: "Sort by ExtClock", value: "21" },
      { label: "Sort by Family", value: "22" },
      { label: "Sort by InstallDate", value: "23" },
      { label: "Sort by L2CacheSize", value: "24" },
      { label: "Sort by L2CacheSpeed", value: "25" },
      { label: "Sort by L3CacheSize", value: "26" },
      { label: "Sort by L3CacheSpeed", value: "27" },
      { label: "Sort by LastErrorCode", value: "28" },
      { label: "Sort by Level", value: "29" },
      { label: "Sort by LoadPercentage", value: "30" },
      { label: "Sort by OtherFamilyDescription", value: "31" },
      { label: "Sort by PNPDeviceID", value: "32" },
      { label: "Sort by PowerManagementCapabilities", value: "33" },
      { label: "Sort by PowerManagementSupported", value: "34" },
      { label: "Sort by ProcessorId", value: "35" },
      { label: "Sort by ProcessorType", value: "36" },
      { label: "Sort by Revision", value: "37" },
      { label: "Sort by Role", value: "38" },
      { label: "Sort by SocketDesignation", value: "39" },
      { label: "Sort by Status", value: "40" },
      { label: "Sort by StatusInfo", value: "41" },
      { label: "Sort by Stepping", value: "42" },
      { label: "Sort by SystemCreationClassName", value: "43" },
      { label: "Sort by SystemName", value: "44" },
      { label: "Sort by UniqueId", value: "45" },
      { label: "Sort by UpgradeMethod", value: "46" },
      { label: "Sort by Version", value: "47" },
      { label: "Sort by VoltageCaps", value: "48" },
    ]);

    this.addWMIReportElements("NICs", "UN", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by NIC Name", value: "1" },
      { label: "Sort by MAC", value: "2" },
      { label: "Sort by Driver", value: "3" }
    ]);

    this.addWMIReportElements("Processes", "PR", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Process Name", value: "1" },
      { label: "Sort by Memory", value: "2" }
    ]);

    this.addWMIReportElements("OS Info", "OS", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by Caption", value: "1" },
      { label: "Sort by Description", value: "2" },
      { label: "Sort by InstallDate", value: "3" },
      { label: "Sort by WindowsDirectory", value: "4" },
      { label: "Sort by Manufacturer", value: "5" },
      { label: "Sort by MaxNumberOfProcesses", value: "6" },
      { label: "Sort by Name", value: "7" },
      { label: "Sort by Organization", value: "8" },
      { label: "Sort by OSProductSuite", value: "9" },
      { label: "Sort by RegisteredUser", value: "10" },
      { label: "Sort by CSDVersion", value: "11" },
      { label: "Sort by BuildNumber", value: "12" },
      { label: "Sort by BootDevice", value: "13" },
      { label: "Sort by BuildType", value: "14" },
      { label: "Sort by Codeset", value: "15" },
      { label: "Sort by CurrentTimeZone", value: "16" },
      { label: "Sort by DataExecutionPrevention_32BitApplications", value: "17" },
      { label: "Sort by DataExecutionPrevention_Available", value: "18" },
      { label: "Sort by DataExecutionPrevention_Drivers", value: "19" },
      { label: "Sort by DataExecutionPrevention_SupportPolicy", value: "20" },
      { label: "Sort by Debug", value: "21" },
      { label: "Sort by EncryptionLevel", value: "22" },
      { label: "Sort by ForegroundApplicationBoost", value: "23" },
      { label: "Sort by MaxProcessMemorySize", value: "24" },
      { label: "Sort by NumberOfLicensedUsers", value: "25" },
      { label: "Sort by OSType", value: "26" },
      { label: "Sort by SizeStoredInPagingFiles", value: "27" },
      { label: "Sort by Status", value: "28" },
      { label: "Sort by SuiteMask", value: "29" },
      { label: "Sort by SystemDevice", value: "30" },
      { label: "Sort by SystemDirectory", value: "31" },
      { label: "Sort by SystemDrive", value: "32" },
      { label: "Sort by TotalVirtualMemorySize", value: "33" },
      { label: "Sort by TotalVisibleMemorySize", value: "34" },
      { label: "Sort by SerialNumber", value: "35" },
      { label: "Sort by ServicePackMajorVersion", value: "36" },
      { label: "Sort by ServicePackMinorVersion", value: "37" },
      { label: "Sort by Version", value: "38" }
    ]);

    this.addWMIReportElements("System Enclosure", "SE", false, [
      { label: "Sort by AudibleAlarm", value: "0" },
      { label: "Sort by BreachDescription", value: "1" },
      { label: "Sort by CableManagementStrategy", value: "2" },
      { label: "Sort by Caption", value: "3" },
      { label: "Sort by ChassisTypes", value: "4" },
      { label: "Sort by CreationClassName", value: "5" },
      { label: "Sort by CurrentRequiredOrProduced", value: "6" },
      { label: "Sort by Depth", value: "7" },
      { label: "Sort by Description", value: "8" },
      { label: "Sort by HeatGeneration", value: "9" },
      { label: "Sort by Height", value: "10" },
      { label: "Sort by HotSwappable", value: "11" },
      { label: "Sort by InstallDate", value: "12" },
      { label: "Sort by LockPresent", value: "13" },
      { label: "Sort by Manufacturer", value: "14" },
      { label: "Sort by Model", value: "15" },
      { label: "Sort by Name", value: "16" },
      { label: "Sort by NumberOfPowerCords", value: "17" },
      { label: "Sort by OtherIdentifyingInfo", value: "18" },
      { label: "Sort by PartNumber", value: "19" },
      { label: "Sort by PoweredOn", value: "20" },
      { label: "Sort by Removable", value: "21" },
      { label: "Sort by Replaceable", value: "22" },
      { label: "Sort by SecurityBreach", value: "23" },
      { label: "Sort by SecurityStatus", value: "24" },
      { label: "Sort by SerialNumber", value: "25" },
      { label: "Sort by ServiceDescriptions", value: "26" },
      { label: "Sort by ServicePhilosophy", value: "27" },
      { label: "Sort by SKU", value: "28" },
      { label: "Sort by SMBIOSAssetTag", value: "29" },
      { label: "Sort by Status", value: "30" },
      { label: "Sort by Tag", value: "31" },
      { label: "Sort by TypeDescriptions", value: "32" },
      { label: "Sort by Version", value: "33" },
      { label: "Sort by VisibleAlarm", value: "34" },
      { label: "Sort by Weight", value: "35" },
    ]);

    this.addWMIReportElements("Memory", "ME", false, [
      { label: "Sort by Device", value: "0" },
      { label: "Sort by BankLabel", value: "1" },
      { label: "Sort by Capacity", value: "2" },
      { label: "Sort by Caption", value: "3" },
      { label: "Sort by CreationClassName", value: "4" },
      { label: "Sort by DataWidth", value: "5" },
      { label: "Sort by Description", value: "6" },
      { label: "Sort by DeviceLocator", value: "7" },
      { label: "Sort by FormFactor", value: "8" },
      { label: "Sort by HotSwappable", value: "9" },
      { label: "Sort by InstallDate", value: "10" },
      { label: "Sort by InterleaveDataDepth", value: "11" },
      { label: "Sort by InterleavePosition", value: "12" },
      { label: "Sort by Manufacturer", value: "13" },
      { label: "Sort by MemoryType", value: "14" },
      { label: "Sort by Model", value: "15" },
      { label: "Sort by Name", value: "16" },
      { label: "Sort by OtherIdentifyingInfo", value: "17" },
      { label: "Sort by PartNumber", value: "18" },
      { label: "Sort by PositionInRow", value: "19" },
      { label: "Sort by PoweredOn", value: "20" },
      { label: "Sort by Removable", value: "21" },
      { label: "Sort by Replaceable", value: "22" },
      { label: "Sort by SerialNumber", value: "23" },
      { label: "Sort by SKU", value: "24" },
      { label: "Sort by Speed", value: "25" },
      { label: "Sort by Status", value: "26" },
      { label: "Sort by Tag", value: "27" },
      { label: "Sort by TotalWidth", value: "28" },
      { label: "Sort by TypeDetail", value: "29" },
      { label: "Sort by Version", value: "30" },
    ]);

  }

  private async initPortalReportElements() {
    this._portalReportElements.forEach(p => {
      this.portalReportOptions.push({
        title: p.title,
        name: p.name,
        checked: p.checked,
        checkforlisting: false,
      });
    });
    this.reportOptions = [
      { title: this.translate.instant('langReportIncludeLogo'), name: PrintableReportsOptions.PortalLogo, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludeHeader'), name: PrintableReportsOptions.Header, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludePasswords'), name: PrintableReportsOptions.IncludePasswords, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludeMFA'), name: PrintableReportsOptions.IncludeMFA, checked: false, checkforlisting: false },
      { title: this.translate.instant('langPrintTableOfContents'), name: PrintableReportsOptions.TableOfContents, checked: false, checkforlisting: false },
      { title: this.translate.instant('langLogoOnPageFooter'), name: PrintableReportsOptions.Footer, checked: false, checkforlisting: false },
      { title: this.translate.instant('langPasswordsSections'), name: PrintableReportsOptions.PasswordSection, checked: false, checkforlisting: false },
      { title: this.translate.instant('langSynopsis'), name: PrintableReportsOptions.Synopsis, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDisplayObjectsInDatagrid'), name: PrintableReportsOptions.Listing, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAccount'), name: PrintableReportsOptions.LinebreakAccount, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAgreement'), name: PrintableReportsOptions.LinebreakAgreement, checked: false, checkforlisting: false },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.LinebreakCabinet, checked: false, checkforlisting: false },
      { title: this.translate.instant('langConfiguration'), name: PrintableReportsOptions.LinebreakConfigObject, checked: false, checkforlisting: false },
      { title: this.translate.instant('langContact'), name: PrintableReportsOptions.LinebreakContact, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.LinebreakDevice, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDocument'), name: PrintableReportsOptions.LinebreakDocument, checked: false, checkforlisting: false },
      { title: this.translate.instant('langFacility'), name: PrintableReportsOptions.LinebreakFacility, checked: false, checkforlisting: false },
      { title: this.translate.instant('langFormInstance'), name: PrintableReportsOptions.LinebreakFormInstance, checked: false, checkforlisting: false },
      { title: this.translate.instant('langKB'), name: PrintableReportsOptions.LinebreakKB, checked: false, checkforlisting: false },
      { title: this.translate.instant('langSite'), name: PrintableReportsOptions.LinebreakSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langIPNetwork'), name: PrintableReportsOptions.LinebreakIPNetwork, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInFacility, checked: true, checkforlisting: true },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.CabinetListingInFacility, checked: true, checkforlisting: true },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInIPNetwork, checked: true, checkforlisting: true },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInCabinet, checked: true, checkforlisting: true },
      { title: this.translate.instant('langAccount'), name: PrintableReportsOptions.AccountListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langContact'), name: PrintableReportsOptions.ContactListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langAgreement'), name: PrintableReportsOptions.AgreementListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langFacility'), name: PrintableReportsOptions.FacilityListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.CabinetListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langIPNetwork'), name: PrintableReportsOptions.IPNetworkListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langConfiguration'), name: PrintableReportsOptions.ConfigListingInSite, checked: true, checkforlisting: true },
      { title: this.translate.instant('langHideOutOfServiceObjects'), name: PrintableReportsOptions.HideOutOfServiceObjects, checked: true, checkforlisting: true }
    ];
   
  }

  addWMIReportElements(title, name, checked: boolean = true, options: any = null) {

    this.wmiReportOptions.push({
      title: title,
      checked: checked,
      name: name,
      nameS: name + "S",
      valueS: "0",
      options: options
    });

  }

  /**
   * Gets the object id from its type.
   * 
   * @param name is the name of the object (from ObjectType)
   * @param object is the object to be obtained the id from
   * @returns the id of the given object
   */
  public getObjectId(name: string, object: any) {
    if (!name || !object) {
      return '';
    }

    switch (name) {
      case ListingType.Accounts:
        return object.accountID || object.AccountID;
      case ListingType.Agreements:
        return object.agreementID || object.AgreementID;
      case ListingType.Contacts:
        return object.contactID || object.ContactID;
      case ListingType.Configurations:
        return object.configObjectID || object.ConfigObjectID;
      case ListingType.Devices:
        return object.deviceID || object.DeviceID;
      case ListingType.DocumentRepositories:
        return object.documentID || object.DocumentID;
      case ListingType.KB:
        return object.KBID || object.kbid || object.KbID;
      case ListingType.FormInstances:
        return object.formInstanceID || object.FormInstanceID;
      case ListingType.Sites:
        return object.siteid || object.SiteID;
      case ListingType.Facilities:
        return object.facilityID || object.FacilityID;
      case ListingType.Cabinets:
        return object.siteID || object.SiteID;
      case ListingType.IPNetworks:
        return object.subnetID || object.SubnetID;
      default:
        console.warn('Object ID was not found. Getting default...');
        return object.ObjectID;
    }
  }

  /**
   * Gets the object id from its type.
   * 
   * @param name is the name of the object (from ObjectType)
   * @param object is the object to be obtained the id from
   * @returns the id of the given object
   */
  public getObjectName(name: string, object: any) {
    if (!name || !object) {
      return '';
    }

    switch (name) {
      case ListingType.Accounts:
        return object.Name || object.name;
      case ListingType.Agreements:
        return object.Name || object.name;
      case ListingType.Contacts:
        return object.FullName || object.fullName;
      case ListingType.Configurations:
        return object.ciName || object.ciname;
      case ListingType.Devices:
        return object.Name || object.name;
      case ListingType.DocumentRepositories:
        return object.DocName || object.docName;
      case ListingType.KB:
        return object.KBName || object.kbName;
      case ListingType.FormInstances:
        return object.Name || object.name;
      case ListingType.Sites:
        return object.Name || object.name;
      case ListingType.Facilities:
        return object.Name || object.name;
      case ListingType.Cabinets:
        return object.Name || object.name;
      case ListingType.IPNetworks:
        return object.SubnetName || object.subnetName;
      default:
        console.warn('Object name was not found. Getting default...');
        return '';
    }
  }

  public getListingObjectName(name: string, object: any): string {
    if (!name || !object) {
      return '';
    }

    switch (name) {
      case ListingType.Accounts:
        return object.item || object.Item;
      case ListingType.Agreements:
        return object.item || object.Item;
      case ListingType.Contacts:
        return object.item || object.Item;
      case ListingType.Configurations:
        return object.ciName || object.ciname;
      case ListingType.Devices:
        return object.Name || object.name;
      case ListingType.DocumentRepositories:
        return object.DocName || object.docName;
      case ListingType.KB:
        return object.KBName || object.kbName;
      case ListingType.FormInstances:
        return object.Name || object.name;
      case ListingType.Sites:
        return object.Name || object.name;
      case ListingType.Facilities:
        return object.Name || object.name;
      case ListingType.Cabinets:
        return object.Name || object.name;
      case ListingType.IPNetworks:
        return object.SubnetName || object.subnetName;
      default:
        console.warn('Object name was not found. Getting default...');
        return '';
    }
  }

  public getTitle(listing) {
    var title = listing.type;
    if (title == "Document Repositories")
      title = "Documents"
    else if (title == "Knowledge Base Articles")
      title = "KBs"
    else if (title == "Form Instances")
      title = "Forms";
    else if (title == "Configurations" || title == "ConfigObjects")
      title = "Configs";

    return title;
  }
  public async submitPortalReport(type?) {
    this.reportOptionModal.hide();
    setTimeout(() => {                       
      this.modalProgress.show();
    }, 1000)
    this.canCancel = true;
    let selectedObjects = this.portalReportOptions.filter(pro => pro.checked === true);
    let selectedOptions = this.reportOptions.filter(o => o.checked === true);

    let shouldGetPasswords = false;
    let shouldGetMFA = false;
    let printTableOfContents = true;

    this.progressReport = 0;
    this.maxElements = 0;
    let sectionsTableOfContents = [];

    let isSyopsisChecked = false;
    let isListingChecked = false;
    let ispasswordListChecked = true;
    let isSynopsisOrListingChecked = false;

    shouldGetPasswords = selectedOptions.some(pro => pro.name === PrintableReportsOptions.IncludePasswords);
    shouldGetMFA = selectedOptions.some(pro => pro.name === PrintableReportsOptions.IncludeMFA);

    printTableOfContents = selectedOptions.some(pro => pro.name === PrintableReportsOptions.TableOfContents);

    const printOptions: PrintOptions = {} as any;

    var hideOutOfServiceObjects = false;

    for (const option of selectedOptions) {
      if (option.name == PrintableReportsOptions.Synopsis)
        isSyopsisChecked = true;
      if (option.name == PrintableReportsOptions.Listing)
        isListingChecked = true;
      if (option.name == PrintableReportsOptions.HideOutOfServiceObjects)
        hideOutOfServiceObjects = true;
      if (option.name == PrintableReportsOptions.PasswordSection)
        ispasswordListChecked = true;
      printOptions[option.name] = option.checked;
    }

    for (const option of selectedObjects) {
      if (isListingChecked)
        option.checkforlisting = true;
    }

    
    if (selectedOptions.some(o => o.name === PrintableReportsOptions.Footer)) {
      var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
      var image = this.layoutService.settings ? this.layoutService.settings.image : setting.image
      const logoSrc = this.baseURL
        + (image ? image : '/img/ITportal-small-v4.png?ID=2');
      printOptions.FooterImageSrc = logoSrc;
    }
    else {
      printOptions.FooterImageSrc = null;
    }

    if (selectedOptions.some(o => o.name === PrintableReportsOptions.Header)) {
      printOptions.HeaderContent = this._currentCompany.companyName;
    }
    else {
      printOptions.HeaderContent = null
    }

    this.passwordList = [];
    if (ispasswordListChecked) {
      this.passwordList = await this.sharedService.getPasswordList(null, Number(this.ClientID), null, true).toPromise();
    }
    if (isSyopsisChecked) {
      var synopsis = await this.sharedService.getSynopsisForPrint(this.ClientID).toPromise();

      this.synposisResult = {
        synopsis: this.utilities.setUpSynopsis(synopsis, this.columns)
      };


    }
    else {
      this.synposisResult = null;
    }

    if (isListingChecked || isSyopsisChecked)
      isSynopsisOrListingChecked = true;

    if (isListingChecked) {

      this.listingResult = {
      };

      if (selectedObjects.length > 0) {
        this._portalReportElements.forEach((item: any) => {
          var existing = selectedObjects.filter(obj => obj.name == item.name);
          if (existing.length > 0) {
            existing[0].checkforlisting = true;
          }
          else {
            selectedObjects.push({
              title: item.title,
              name: item.name,
              checked: item.checked,
              checkforlisting: true
            });
          }
        });
      }
    }

    from(selectedObjects).pipe(
      concatMap((objectType: PortalReportOption) => this.sharedService.getObjectListing(<ObjectType>objectType.name, this.ClientID, hideOutOfServiceObjects)),
      // Avoid trying to generate reports when response is not in correct format
      filter((listing) => listing.name && listing.dataGrid),
      tap((listing) => {
        /*this.isListingSelected = selectedObjects.filter(obj => obj.name == listing.name && obj.checked == true).length > 0 ? false : true;*/
        var isChecked = selectedObjects.filter(obj => obj.title == this.getTitle(listing) && obj.checked == true).length > 0 ? true : false;

        this.currentReportItem = this.translate.instant('langPleaseWait');
        this.reportName = '';

        if (isChecked)
          this.maxElements += listing.dataGrid.length;


        if (printTableOfContents) {
          sectionsTableOfContents.push({
            name: listing.name,
            contents: listing.dataGrid.map(o => this.getListingObjectName(listing.name, o)),
          });

        }

        if (isListingChecked) {
          var name;

          if (listing.name == ListingType.KB) {
            name = 'KBs';
          } else {
            name = listing.name.toString().replace(' ', '_');
          }

          this.listingResult[name] = [];
          this.listingResult[name] = listing.dataGrid;
        }

        //alert(isChecked + " " + listing.name);

        if (!isChecked)
          listing.dataGrid = [];

      }),
      concatMap(listing => from(listing.dataGrid).pipe(
        concatMap((object: any) => this.sharedService.getObjectByDatagridName(
          listing.name,
          this.getObjectId(listing.name, object),
          this.ClientID, selectedObjects.filter(obj => obj.title == this.getTitle(listing) && obj.checked == true).length > 0 ? false : true,shouldGetMFA
        ).pipe(
          delay(1000),
          catchError(error => this.catchAndLogError$(error)),
        )),
        takeUntil(this.reportCancelation),
        concatMap((object: any) => {

          var isChecked = selectedObjects.filter(obj => obj.title == this.getTitle(listing) && obj.checked == true).length > 0 ? true : false;

          const arr = [];

          if (isChecked) {
            if (object && listing.name == ListingType.Sites && object.Synopsis) {
              object.Synopsis = this.utilities.setUpSynopsis(object.Synopsis, this.columns);
            }
            if (listing.name == ListingType.Devices) {
              arr.push(this.sharedService.getNetworkInterfaces(this.getObjectId(listing.name, object), this.ClientID, 'View').pipe(
                map(n => n.NetworkInterfaces),
                map(result => ({ networkInterfaces: result })),
                catchError(error => this.catchAndLogError$(error)),
              ));
            }
            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Folders')) {
              arr.push(this.sharedService.getFolders(
                this.getObjectId(listing.name, object),
                this.ClientID,
                object.ItemType).pipe(
                  map(f => f.Folders.filter(item => !item.Deleted)),
                  map(result => ({ folders: result })),
                  catchError(error => this.catchAndLogError$(error)),
                ));
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Relationships')) {
              arr.push(
                this.sharedService.getRelationShips(
                  this.getObjectId(listing.name, object),
                  this.ClientID,
                  object.ItemType).pipe(
                    map(result => ({ relationships: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
              );
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Interaction')) {
              arr.push(
                this.sharedService.getInteractions(
                  this.getObjectId(listing.name, object),
                  object.ItemType,
                  Number(this.ClientID)).pipe(
                    map(result => ({ interactions: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
              );
            }

            // Also check for UsernameExists and PasswordExists for Account and Device item types.
            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Credentials')) {
              var itemType = object.ItemType;
              if (object.ItemType == "Configuration")
                itemType = "ConfigObject";
              arr.push(
                this.sharedService.getCredentials(
                  this.getObjectId(listing.name, object),
                  itemType,
                  Number(this.ClientID),shouldGetMFA).pipe(
                    concatMap((c: any) => {
                      if (!shouldGetPasswords) {
                        return of(c);
                      }

                      return from(c.LocalCredentials).pipe(
                        concatMap((cred: LocalCredential) =>
                          forkJoin([
                            this.sharedService.getUsername(Number(cred.credentialID), cred.credentialType).pipe(
                              map(res => cred.Username = res.UserName),
                              catchError(error => this.catchAndLogError$(error)),
                            ),
                            this.sharedService.getPassword(Number(cred.credentialID), cred.credentialType).pipe(
                              map(res => cred.Password = res.Password),
                              catchError(error => this.catchAndLogError$(error)),
                            ),
                          ]).pipe(
                            catchError(error => this.catchAndLogError$(error)),
                          )
                        ),
                        catchError(error => this.catchAndLogError$(error)),
                        toArray(),
                        map(res => c),
                      )
                    }),
                    map(c => c.LocalCredentials),
                    map(result => ({ credentials: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
              );
            }

            if (shouldGetPasswords && object && (object.ItemType === 'Account' || object.ItemType === 'Device') && ((object.UsernameExists === true && object.PasswordExists === true) || object.credentialID)
              && object.credentialID && object.credentialType) {
              arr.push(
                // Combine get username and password observables
                forkJoin([
                  this.sharedService.getUsername(object.credentialID, object.credentialType, Number(this.ClientID))
                    .pipe(
                      catchError(err => this.catchAndLogError$(err)),
                    ),
                  this.sharedService.getPassword(object.credentialID, object.credentialType, Number(this.ClientID))
                    .pipe(
                      catchError(err => this.catchAndLogError$(err)),
                    ),
                ]).pipe(
                  map(([userResult, passResult]) => (
                    object.UserName = userResult.UserName,
                    object.UserPassword = passResult.Password)),
                  catchError(error => this.catchAndLogError$(error)),
                ),
              );
            }

            if (object && object.Tabs && object.Tabs.length > 0) {
              var obs = this.getTemplatesObservables(listing, object);
              if (obs.length > 0) {
                arr.push(
                  combineLatest([...obs]).pipe(
                    map(result => ({ customTemplates: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Skills')) {
              arr.push(
                this.sharedService.getSkills(this.getObjectId(listing.name, object), 'Edit').pipe(
                  map(result => ({ skills: result })),
                  catchError(error => this.catchAndLogError$(error)),
                )
              );
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInCabinet).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Devices')
                && listing.name == ListingType.Cabinets) {
                arr.push(
                  this.sharedService.getCabinetDevices(this.getObjectId(listing.name, object), this.ClientID).pipe(
                    map(result => ({ devices: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Assigned Devices')) {
              arr.push(
                this.sharedService.getAssignedDevices(this.getObjectId(listing.name, object), Number(this.ClientID), 'View').pipe(
                  map(assigned => assigned.Devices.length > 0 ? assigned.Devices : null),
                  map(result => ({ contactDevices: result })),
                  catchError(error => this.catchAndLogError$(error)),
                )
              );
            }

            if (object && object.Configurations) {
              arr.push(of({ contactConfigurations: object.Configurations }));
            }
            else {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Assigned Devices')) {
                arr.push(
                  this.sharedService.getAssignedDevices(object.ContactID, Number(this.ClientID), 'View').pipe(
                    map(assigned => assigned && assigned.Configurations.length > 0 ? assigned.Configurations : null),
                    map(result => ({ contactConfigurations: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Detailed Notes')) {
              arr.push(
                this.sharedService.getDetailedNotes(this.getObjectId(listing.name, object), object.ClientID, 'View', "Device").pipe(
                  map(result => ({ notes: result })),
                  catchError(error => this.catchAndLogError$(error)),
                )
              );
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Services')) {
              arr.push(
                this.sharedService.getService(this.getObjectId(listing.name, object), 'View').pipe(
                  map(s => s.Services),
                  map(result => ({ services: result })),
                  catchError(error => this.catchAndLogError$(error)),
                )
              );
            }

            if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Network Interfaces')) {
              arr.push(
                this.sharedService.getNetworkInterfaces(this.getObjectId(listing.name, object), object.ClientID, 'View').pipe(
                  map(n => n.NetworkInterfaces),
                  map(result => ({ networkInterfaces: result })),
                  catchError(error => this.catchAndLogError$(error)),
                )
              );
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.FacilityListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Facilities' && listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getRelatedObjects('FacilityList', object.ClientID, null, this.getObjectId(listing.name, object), true).pipe(
                    map(result => ({ relatedFacilities: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Cabinets') && listing.name == ListingType.Sites) {
                arr.push(
                  this.sharedService.getRelatedObjects('CabinetList', object.ClientID, null, this.getObjectId(listing.name, object), true).pipe(
                    map(result => ({ relatedCabinets: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInFacility).checked == true){
                      if(object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Cabinets')&& listing.name == ListingType.Facilities) {
                        arr.push(
                          this.sharedService.getRelatedObjects('CabinetList', object.ClientID, this.getObjectId(listing.name, object), null, true).pipe(
                            map(result => ({ relatedCabinets: result })),
                            catchError(error => this.catchAndLogError$(error)),
                          )
                        );
              }
        }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInFacility).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Devices' && listing.name == ListingType.Facilities)) {
                arr.push(
                  this.sharedService.getDevices(this.getObjectId(listing.name, object), object.ClientID, 'Facility').pipe(
                    map(result => ({ relatedDevices: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Devices' && listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getDevices(this.getObjectId(listing.name, object), this.ClientID, 'Site').pipe(
                    map(result => ({ relatedDevices: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInIPNetwork).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Devices' && listing.name == ListingType.IPNetworks)) {
                arr.push(
                  this.sharedService.getDevices(this.getObjectId(listing.name, object), this.ClientID, 'IPNetwork').pipe(
                    map(result => ({ relatedDevices: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ConfigListingInSite).checked == true) {
              if (object && object.SiteID && object.Tabs.find((t: Tab) => t.TabName === 'Configurations' &&  listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getConfigs(object.SiteID).pipe(
                    map(result => ({ relatedConfiguration: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IPNetworkListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'IP Networks' && listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getRelatedObjects('IPNetworkList', object.ClientID, null, this.getObjectId(listing.name, object), true).pipe(
                    map(result => ({ relatedIPNetworks: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }

            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AccountListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Accounts' && listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getRelatedObjects('AccountList', null, null, this.getObjectId(listing.name, object), true).pipe(
                    map(result => ({ relatedAccounts: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
            if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ContactListingInSite).checked == true) {
              if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Contacts' && listing.name == ListingType.Sites)) {
                arr.push(
                  this.sharedService.getContacts(this.getObjectId(listing.name, object)).pipe(
                    map(result => ({ relatedContacts: result })),
                    catchError(error => this.catchAndLogError$(error)),
                  )
                );
              }
            }
              if (this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AgreementListingInSite).checked == true) {
                if (object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Agreement' && listing.name == ListingType.Sites)) {
                  arr.push(
                    this.sharedService.getRelatedObjects('AgreementList', null, null, this.getObjectId(listing.name, object), true).pipe(
                      map(result => ({ relatedAgreements: result })),
                      catchError(error => this.catchAndLogError$(error)),
                    )
                  );
                }
              }
          }
          else {
            arr.push(of({ item: "" }));
          }
          if (arr.length > 0) {
            return forkJoin(arr).pipe(
              map(result => {
                // Merge the required objects due to the converstion to array
                const props = {};

                for (const r of result) {
                  const k = Object.keys(r)[0];
                  props[k] = r[k];
                }

                // Return the new object to maintain the same code base with the new functionality
                return { ...props, object };
              }),
              tap(() => {
                this.currentReportItem = this.getObjectName(listing.name, object);
                this.progressReport++;
                this.reportName = listing.name;
              }),
              takeUntil(this.reportCancelation),
              catchError(error => this.catchAndLogError$(error)),
            );
          }
          else {
            return of({ object }).pipe(
              tap(() => {
                this.currentReportItem = this.getObjectName(listing.name, object);
                this.progressReport++;
                this.reportName = listing.name;
              }),
            );
          }
        }),
      )),
      toArray(),
      concatMap((proj: any[]) => {
        if (proj && proj.length === 0 && !isSynopsisOrListingChecked) {
          return of(null);
        }

        this.canCancel = false;
        this.reportName = this.translate.instant('langPreparingForPrinting');
        this.currentReportItem = this.translate.instant('langPreparingForPrinting');

        printOptions.Classification = this.reportClassification;

        return this.printer.printMultiplePDF(proj, printOptions, this.synposisResult, this.listingResult, this.passwordList, this.companyName, type,'CompanyDashboard').pipe(
          takeUntil(this._ngUnsubscribe),
          takeUntil(this.reportCancelation),
          catchError(error => this.catchAndLogError$(error)),
        );
      }),
      takeUntil(this._ngUnsubscribe),
      takeUntil(this.reportCancelation),
      finalize(() => {
        this.loader.hide();
        this.maxElements = 0;
        this.progressReport = 0;
        this.reportName = '';
        this.currentReportItem = '';
        this.modalProgress.close(false);
      }),
    ).subscribe((res: any[]) => {
      if (!res || res.length === 0 && !isSynopsisOrListingChecked) {

        this.modals.enqueue({
          icon: 'question',
          title: this.translate.instant('langReportGeneratedTitleEmpty'),
          text: this.translate.instant('langReportGeneratedTextEmpty'),
        }, DefaultPriorities.GENERATED_REPORT_MESSAGE).subscribe();
      }
    }, error => {
      this._toastr.error('Error while generating Report');
      console.error(error);
      throw error;
    });
  }

  onSubmit() {
   // this.updatePrintableReportSetting();
    this.submitPortalReport();
  }

  /**
   * Generates an array of Observables that contain the request to gather template data.
   * 
   * @param listing is the listing object
   * @param object is the actual object
   * @returns an array of observables from the templates tabs
   */
  getTemplatesObservables(listing, object) {
    let obs = [];
    const templates = object.Tabs.filter(t => t.TabType === 'Templates');
    for (const t of templates) {
      obs.push(
        this.sharedService.getCustomTemplates(
          t.TabID,
          this.getObjectId(listing.name, object),
          object.ItemType, false, 1).pipe(
            map((sections: CustomTemplateSection[]) => {
              const customTemplate: PrintableCustomTemplate = {
                title: t.TabName,
                sections: sections
              };

              return customTemplate;
            }),
            catchError(error => this.catchAndLogError$(error))
          )
      )
    };

    return obs;
  }

  /**
   * Catches and logs an error. Return an Observable with null result.
   * Note: this is intended to be used inside a catchError operator in an Observable stream.
   * 
   * @param error is the error to log
   * @returns an Observable that returns null.
   */
  catchAndLogError$(error) {
    console.log(error);
    return of(null);
  }

  /**
   * Catches and then throws the same error after being logged.
   * Note: this is intended to be used inside a catchError operator in an Observable stream.
   * 
   * @param error is the error to log
   * @returns an Observable that returns null.
   */
  catchAndThrowError$(error) {
    console.log(error);
    return throwError(error);
  }

  onReportCancel() {
    this.reportCancelation.next();
  }

  private getContactConfigurations(object: any): Observable<any> {
    if (!object) {
      return of(null);
    }

    if (object && object.Configurations) {
      return of(object.Configurations);
    }

    return object && object.Tabs && object.Tabs.find((t: Tab) => t.TabName === 'Assigned Devices')
      ? this.sharedService.getAssignedDevices(object.ContactID, Number(this.ClientID), 'View').pipe(
        map(assigned => assigned.Configurations.length > 0 ? assigned.Configurations : null),
        catchError(error => of(null))
      )
      : of(null);
  }

  resetPortalReport() {
    this.portalReportOptions = [];
    this.initPortalReportElements();
    this.allDevices = true;
    this.interaction = false;
    this.fieldChange = false;
    this.deviceTypeId = 0;
  }

  submitWMIReport() {
    var query = "";
    this.wmiReportOptions.forEach((item: any) => {
      if (item.title == "Tab Delimited") {
        if (item.checked)
          query += "&tab=on";
      }
      else if (item.title == "Hide out of service objects") {
        if (item.checked)
          query += "&O=1";
      }
      else {
        if (item.checked) {
          query += "&" + item.name.toUpperCase() + "=1";
          if (item.options != null)
            query += "&" + item.nameS.toUpperCase() + "=" + item.valueS;
        }
      }
    });

    if (this.allDevices)
      query += "&D=1";
    if (this.deviceTypeId != 0)
      query += "&DT=1";
    if (this.interaction)
      query += "&W=1";
    if (this.fieldChange)
      query += "&CL=1";
    if (this.fieldChange)
      query += "&DB=1";

    window.open(this.baseURL + '/portal3/ajax-updates/reports/?rID=WMI2&Menu=NO&Config=YES&ClientID=' + this.ClientID + '&Method=View' + query, '_blank');

  }

  resetWMIReport() {
    this.resetWMI();
  }

  canShowOption(option) {
    if (this.reportOption) {
      if (option.name == 'ConfigObject') {
        return (this.reportOption.hasOwnProperty('Configuration') && (this.reportOption['Configuration'] == true || this.reportOption['Configuration'] == 'true')) ? true : false;
      }
      else if (option.name == 'PasswordSection') {
        return (this.reportOption.hasOwnProperty('Passwords') && (this.reportOption['Passwords'] == true || this.reportOption['Passwords'] == 'true')) ? true : false;
      }
      else {
        if (this.reportOption.hasOwnProperty(option.name)) {
          return (this.reportOption[option.name] == true || this.reportOption[option.name] == 'true') ? true : false;
        }
        else {
          return true;
        }
      }
    }
  }
  getPrintCriteria() {
    this.sharedService.getPrintableReportSetting(this.ClientID, this.currentUser.UserID).subscribe((res) => {
      if (res) {
        if (res && res[0]) {
          this.options = res[0].JSONData;
          if (this.options) {
            if (this.options.hasOwnProperty("ReportClassification"))
              this.reportClassification = this.options["ReportClassification"];
            if (this.options['PortalOptions']) {
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Account).checked = this.options['PortalOptions'][ObjectType.Account] ? this.options['PortalOptions'][ObjectType.Account] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Agreement).checked = this.options['PortalOptions'][ObjectType.Agreement] ? this.options['PortalOptions'][ObjectType.Agreement] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.ConfigObject).checked = this.options['PortalOptions'][ObjectType.Configuration] ? this.options['PortalOptions'][ObjectType.Configuration] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Device).checked = this.options['PortalOptions'][ObjectType.Device] ? this.options['PortalOptions'][ObjectType.Device] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Document).checked = this.options['PortalOptions'][ObjectType.Document] ? this.options['PortalOptions'][ObjectType.Document] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.KB).checked = this.options['PortalOptions'][ObjectType.KB] ? this.options['PortalOptions'][ObjectType.KB] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.FormInstance).checked = this.options['PortalOptions']['Form'] ? this.options['PortalOptions']['Form'] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Site).checked = this.options['PortalOptions'][ObjectType.Site] ? this.options['PortalOptions'][ObjectType.Site] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Facility).checked = this.options['PortalOptions'][ObjectType.Facility] ? this.options['PortalOptions'][ObjectType.Facility] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Cabinet).checked = this.options['PortalOptions'][ObjectType.Cabinet] ? this.options['PortalOptions'][ObjectType.Cabinet] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.IPNetwork).checked = this.options['PortalOptions']['IP Network'] ? this.options['PortalOptions']['IP Network'] : false;
              this.portalReportOptions.find((obj) => obj.name == ObjectType.Contact).checked = this.options['PortalOptions'][ObjectType.Contact] ? this.options['PortalOptions'][ObjectType.Contact] : false;
            }
            if (this.options['SelectedObjects']) {
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PortalLogo).checked = this.options['SelectedObjects'][PrintableReportsOptions.PortalLogo] ? this.options['SelectedObjects'][PrintableReportsOptions.PortalLogo] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Header).checked = this.options['SelectedObjects'][PrintableReportsOptions.Header] ? this.options['SelectedObjects'][PrintableReportsOptions.Header] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludePasswords).checked = this.options['SelectedObjects'][PrintableReportsOptions.IncludePasswords] ? this.options['SelectedObjects'][PrintableReportsOptions.IncludePasswords] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludeMFA).checked = this.options['SelectedObjects'][PrintableReportsOptions.IncludeMFA] ? this.options['SelectedObjects'][PrintableReportsOptions.IncludeMFA] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.TableOfContents).checked = this.options['SelectedObjects'][PrintableReportsOptions.TableOfContents] ? this.options['SelectedObjects'][PrintableReportsOptions.TableOfContents] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PasswordSection).checked = this.options['SelectedObjects'][PrintableReportsOptions.PasswordSection] ? this.options['SelectedObjects'][PrintableReportsOptions.PasswordSection] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Footer).checked = this.options['SelectedObjects'][PrintableReportsOptions.Footer] ? this.options['SelectedObjects'][PrintableReportsOptions.Footer] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Synopsis).checked = this.options['SelectedObjects'][PrintableReportsOptions.Synopsis] ? this.options['SelectedObjects'][PrintableReportsOptions.Synopsis] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Listing).checked = this.options['SelectedObjects'][PrintableReportsOptions.Listing] ? this.options['SelectedObjects'][PrintableReportsOptions.Listing] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAccount).checked = this.options['SelectedObjects']['LineBreakAccount'] ? this.options['SelectedObjects']['LineBreakAccount'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAgreement).checked = this.options['SelectedObjects']['LineBreakAgreement'] ? this.options['SelectedObjects']['LineBreakAgreement'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakCabinet).checked = this.options['SelectedObjects']['LineBreakCabinet'] ? this.options['SelectedObjects']['LineBreakCabinet'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakConfigObject).checked = this.options['SelectedObjects']['LineBreakConfigObject'] ? this.options['SelectedObjects']['LineBreakConfigObject'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakContact).checked = this.options['SelectedObjects']['LineBreakContact'] ? this.options['SelectedObjects']['LineBreakContact'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDevice).checked = this.options['SelectedObjects']['LineBreakDevice'] ? this.options['SelectedObjects']['LineBreakDevice'] : true;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDocument).checked = this.options['SelectedObjects']['LineBreakDocument'] ? this.options['SelectedObjects']['LineBreakDocument'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakKB).checked = this.options['SelectedObjects']['LineBreakKB'] ? this.options['SelectedObjects']['LineBreakKB'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFormInstance).checked = this.options['SelectedObjects']['LineBreakFormInstance'] ? this.options['SelectedObjects']['LineBreakFormInstance'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakIPNetwork).checked = this.options['SelectedObjects']['LineBreakIPNetwork'] ? this.options['SelectedObjects']['LineBreakIPNetwork'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakSite).checked = this.options['SelectedObjects']['LineBreakSite'] ? this.options['SelectedObjects']['LineBreakSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFacility).checked = this.options['SelectedObjects']['LineBreakFacility'] ? this.options['SelectedObjects']['LineBreakFacility'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInFacility).checked = this.options['SelectedObjects']['DeviceListingInFacility'] ? this.options['SelectedObjects']['DeviceListingInFacility'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInFacility).checked = this.options['SelectedObjects']['CabinetListingInFacility'] ? this.options['SelectedObjects']['CabinetListingInFacility'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInIPNetwork).checked = this.options['SelectedObjects']['DeviceListingInIPNetwork'] ? this.options['SelectedObjects']['DeviceListingInIPNetwork'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInCabinet).checked = this.options['SelectedObjects']['DeviceListingInCabinet'] ? this.options['SelectedObjects']['DeviceListingInCabinet'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AccountListingInSite).checked = this.options['SelectedObjects']['AccountListingInSite'] ? this.options['SelectedObjects']['AccountListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ContactListingInSite).checked = this.options['SelectedObjects']['ContactListingInSite'] ? this.options['SelectedObjects']['ContactListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AgreementListingInSite).checked = this.options['SelectedObjects']['AgreementListingInSite'] ? this.options['SelectedObjects']['AgreementListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInSite).checked = this.options['SelectedObjects']['DeviceListingInSite'] ? this.options['SelectedObjects']['DeviceListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.FacilityListingInSite).checked = this.options['SelectedObjects']['FacilityListingInSite'] ? this.options['SelectedObjects']['FacilityListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInSite).checked = this.options['SelectedObjects']['CabinetListingInSite'] ? this.options['SelectedObjects']['CabinetListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IPNetworkListingInSite).checked = this.options['SelectedObjects']['IPNetworkListingInSite'] ? this.options['SelectedObjects']['IPNetworkListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ConfigListingInSite).checked = this.options['SelectedObjects']['ConfigListingInSite'] ? this.options['SelectedObjects']['ConfigListingInSite'] : false;
              this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.HideOutOfServiceObjects).checked = this.options['SelectedObjects']['HideOutOfServiceObjects'] ? this.options['SelectedObjects']['HideOutOfServiceObjects'] : false;
            }
          }
        }
      }
    });
  }

  async updatePrintableReportSetting() {
    const option = {
      PortalOptions: {
        'Account': this.portalReportOptions.find((obj) => obj.name == ObjectType.Account).checked,
        'Agreement': this.portalReportOptions.find((obj) => obj.name == ObjectType.Agreement).checked,
        'Configuration': this.portalReportOptions.find((obj) => obj.name == ObjectType.ConfigObject).checked,
        'Device': this.portalReportOptions.find((obj) => obj.name == ObjectType.Device).checked,
        'Document': this.portalReportOptions.find((obj) => obj.name == ObjectType.Document).checked,
        'KB': this.portalReportOptions.find((obj) => obj.name == ObjectType.KB).checked,
        'Form': this.portalReportOptions.find((obj) => obj.name == ObjectType.FormInstance).checked,
        'Site': this.portalReportOptions.find((obj) => obj.name == ObjectType.Site).checked,
        'Facility': this.portalReportOptions.find((obj) => obj.name == ObjectType.Facility).checked,
        'Cabinet': this.portalReportOptions.find((obj) => obj.name == ObjectType.Cabinet).checked,
        'IP Network': this.portalReportOptions.find((obj) => obj.name == ObjectType.IPNetwork).checked,
        'Contact': this.portalReportOptions.find((obj) => obj.name == ObjectType.Contact).checked,
      },
      ReportClassification: this.reportClassification,
      SelectedObjects: {
        'PortalLogo': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PortalLogo).checked,
        'Header': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Header).checked,
        'IncludePasswords': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludePasswords).checked,
        'IncludeMFA': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludeMFA).checked,
        'TableOfContents': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.TableOfContents)?this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.TableOfContents).checked:false,
        'PasswordSection': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PasswordSection).checked,
        'Footer': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Footer).checked,
        'Synopsis': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Synopsis).checked,
        'Listing': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Listing).checked,
        'LineBreakAccount': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAccount).checked,
        'LineBreakAgreement': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAgreement).checked,
        'LineBreakCabinet': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakCabinet).checked,
        'LineBreakConfigObject': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakConfigObject).checked,
        'LineBreakContact': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakContact).checked,
        'LineBreakDevice': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDevice).checked,
        'LineBreakDocument': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDocument).checked,
        'LineBreakFacility': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFacility).checked,
        'LineBreakFormInstance': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFormInstance).checked,
        'LineBreakIPNetwork': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakIPNetwork).checked,
        'LineBreakKB': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakKB).checked,
        'LineBreakSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakSite).checked,
        'DeviceListingInFacility': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInFacility).checked,
        'CabinetListingInFacility': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInFacility).checked,
        'DeviceListingInIPNetwork': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInIPNetwork).checked,
        'DeviceListingInCabinet': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInCabinet).checked,
        'AccountListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AccountListingInSite).checked,
        'ContactListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ContactListingInSite).checked,
        'AgreementListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AgreementListingInSite).checked,
        'DeviceListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInSite).checked,
        'FacilityListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.FacilityListingInSite).checked,
        'CabinetListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInSite).checked,
        'IPNetworkListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IPNetworkListingInSite).checked,
        'ConfigListingInSite': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ConfigListingInSite).checked,
        'HideOutOfServiceObjects': this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.HideOutOfServiceObjects).checked,

      }
    }

    const data = {
      Data: {
        Value: JSON.stringify(option)
      }
    };
    var res = await this.sharedService.updatePrintableReportSetting(data, this.ClientID, this.currentUser.UserID).toPromise();
    if (res.Success)
    {
      setTimeout(() => {
        this.reportOptionModal.show();
      }, 500)
    }
   
  }

  openOptions() {
    this.printableReportOption.show(this.reportOptions, this.portalReportOptions,null,false,this.reportClassification);
  }

  openWMIOptions() {
    this.printableReportOption.show(null, null, this.wmiReportOptions,true,this.reportClassification);
  }

  onSelectPrintableOptionEvent(reportOptions) {
    this.reportOptions = reportOptions;
  }

  onSelectPortalReportOptionsEvent(portalReportOptions) {
    this.portalReportOptions = portalReportOptions;
  }
  onResetPortalReportEvent() {
    this.resetPortalReport();
  }
  resetWMIReportEvent() {
    this.resetWMIReport();
  }
  submitWMIReportEvent(wmiReportOptions) {
    this.wmiReportOptions = wmiReportOptions;
    this.submitWMIReport();
  }
  resetWMI() {
    var wmiReportOptionsArray = [];
    this.wmiReportOptions.forEach(p => {
      wmiReportOptionsArray.push({
        title: p.title,
        name: p.name,
        checked: false,
        checkforlisting: false,
        options: p.options,
        valueS: null,
        nameS: p.nameS
      });
    });
    this.wmiReportOptions = [];
    this.wmiReportOptions = wmiReportOptionsArray;
  }

  onclassificationEvent(value) {
    this.reportClassification = value;
  }

  progressBarClose() {
    this.modalProgress.close(false);
  }

}
