import { Component, OnInit, ViewChild, ViewEncapsulation, ChangeDetectorRef, AfterViewChecked, OnDestroy, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RecoveryAndPurgeService } from './service/recovery-and-purge.service';
import { Utilities } from '../../../services/utilities';
import { Table } from 'primeng/table';
import { PrintListModalComponent } from '../../../shared/print-list/print-list.component';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { map, flatMap, takeUntil, concatMap, finalize } from 'rxjs/operators';
import { DateFormatService } from '../../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs/internal/Subject';
import { from } from 'rxjs/internal/observable/from';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { LoaderService } from '../../../components/loader/loader.service';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SharedService } from '../../../shared/shared.service';
declare let moment: any;

@Component({
  selector: 'app-recovery-and-purge',
  templateUrl: './recovery-and-purge.component.html',
  styleUrls: ['../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RecoveryAndPurgeComponent implements OnInit, AfterViewChecked, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('filter') filter: ElementRef;
  /**
   * The object name we're getting in the route.
   */
  object: string;

  /**
   * Computed header name based on the object we're getting in the route.
   */
  objectHeader: string;

  /**
   * Computed name of the object in singular.
   */
  objectNameInSingular: string;

  /**
   * Computed css class based on the object we're getting in the route.
   */
  objectIcon: string;

  /**
   * The object list we're getting from the service.
   */
  objectList: any;

  /**
   * Computed type name based on the object we're getting in the route, passed to the service.
   */
  typeToService: string;

  /**
   * Computed type2 name based on the object we're getting in the route, passed to the service.
   */
  type2: string;

  /**
   * The actual user (from localStorage).
   */
  current_user: any;

  // Table related variables.
  cols: any[];
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
    { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
    { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
    { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
    { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
  ];
  paginatedObjectList: any;
  setObjectList: any;
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any;
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered'] // TODO are we using these?
  };
  numPages: number = 1;
  length: number = 0;
  perPageList: any = [10, 25, 50, 100];

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  ClientID = 0;

  dateFormatForMoment: string;

  isMassDelete: boolean = false;
  language: string = "en"
  isPaginator: boolean = true;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    private service: RecoveryAndPurgeService,
    private utilities: Utilities,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private cdRef: ChangeDetectorRef,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.loader.show();
    this.getDateTimeFormat();

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getObjects();

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

  }

  getObjects() {
    if (this.dataTable && !this.dataTable.sortField) {
      this.route.paramMap.pipe(
        map(paramMap => this.handleRouteParams(paramMap)),
        flatMap(() => this.service.getObjects(this.typeToService, this.type2, this.objectNameInSingular)))
        .subscribe(
          objects => this.handleObjects(objects),
          error => {
            this.toastr.error(this.translate.instant('langErrorWhileRecoveryAndPurge'));
            this.loader.hide();
            throw error;
          });
    }
  }

  ngOnInit() {
  }

  ngAfterViewChecked() {
    this.cdRef.detectChanges();
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  handleRouteParams(paramMap): any {
    const clientId = GlobalConstants.clientId;
    if (clientId) {
      this.ClientID = +clientId;
      this.columns = this.columns.filter(x => x.field != 'Company');
    }

    this.object = paramMap.get('object');
    this.getObjectHeader();
  }

  handleObjects(objects: any): void {
    this.filter.nativeElement.value = null;
    if (objects) {
      if (objects.Message === 'Invalid JSON Data.') {
        this.toastr.error(this.translate.instant('langErrorWhileRecoveryAndPurge'));
      } else {
        this.objectList = objects;
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = parseInt(this.objectList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        
        if (this.config.filtering.filterString) {
          this.filter.nativeElement.value = this.config.filtering.filterString;
          this.changeFilter(this.config);
        }
      }
    } else {
      this.objectList = [];
      this.paginatedObjectList = [];
      this.filteredObjectList = [];
      this.length = 0;
      this.numPages = 1;
    }

    this.loader.hide();
  }

  private getObjectHeader(): void {
    switch (this.object) {
      case 'templates':
        this.objectHeader = 'Templates';
        this.typeToService = 'invTemplates';
        this.type2 = 'TemplateID';
        this.objectNameInSingular = 'Template';
        this.objectIcon = 'fa fa-template';
        this.columns = [
          { field: 'TemplateName', header: 'Name', name: 'TemplateName', sort: 'asc', selected: true, langKey: 'langName' },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: 'langDescription' },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: 'langModifiedDate' },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: 'langDeletedBy' },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: 'langOptions' }
        ];
        this.cols = this.columns;

        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'accounts':
        this.objectHeader = 'Accounts';
        this.typeToService = 'invAccounts';
        this.type2 = 'AccountID';
        this.objectNameInSingular = 'Account';
        this.objectIcon = 'fa fa-account';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;

        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'agreements':
        this.objectHeader = 'Agreements';
        this.typeToService = 'invAgreements';
        this.type2 = 'AgreementID';
        this.objectNameInSingular = 'Agreement';
        this.objectIcon = 'fas fa-file-certificate';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'cabinets':
        this.objectHeader = 'Cabinets';
        this.typeToService = 'invSites';
        this.type2 = 'SiteID';
        this.objectNameInSingular = 'Cabinet';
        this.objectIcon = 'fa fa-cabinet';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'companies':
        this.objectHeader = 'Companies';
        this.typeToService = 'Clients';
        this.type2 = 'ClientID';
        this.objectNameInSingular = 'Company';
        this.objectIcon = 'fa fa-company';
        this.columns = [
          { field: 'ClientName', header: 'Company Name', name: 'ClientName', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Slogan', header: 'Description', name: 'Slogan', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'contacts':
        this.objectHeader = 'Contacts';
        this.typeToService = 'invContacts';
        this.type2 = 'ContactID';
        this.objectNameInSingular = 'Contact';
        this.objectIcon = 'fa fa-contact';
        this.columns = [
          { field: 'FirstName', header: 'First Name', name: 'FirstName', sort: 'asc', selected: true, langKey: "langFirstname" },
          { field: 'LastName', header: 'Last Name', name: 'LastName', sort: 'asc', selected: true, langKey: "langLastname" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'configurations':
        this.objectHeader = 'Configurations';
        this.typeToService = 'invConfigObjects';
        this.type2 = 'ConfigObjectID';
        this.objectNameInSingular = 'Configuration';
        this.objectIcon = 'fa fa-configitem';
        this.columns = [
          { field: 'ciName', header: 'Name', name: 'ciName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'HostName', header: 'Device', name: 'HostName', sort: 'asc', selected: true, langKey: "langDevice" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'ciDescription', header: 'Description', name: 'ciDescription', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'devices':
        this.objectHeader = 'Devices';
        this.typeToService = 'invDevices';
        this.type2 = 'DeviceID';
        this.objectNameInSingular = 'Device';
        this.objectIcon = 'icon-host';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'documents':
        this.objectHeader = 'Documents';
        this.typeToService = 'invDocuments';
        this.type2 = 'DocumentID';
        this.objectNameInSingular = 'Document';
        this.objectIcon = 'fa fa-document';
        this.columns = [
          { field: 'DocName', header: 'Name', name: 'DocName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'FileName', header: 'File Name', name: 'FileName', sort: 'asc', selected: true, langKey: "langFilename" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'facilities':
        this.objectHeader = 'Facilities';
        this.typeToService = 'invFacilities';
        this.type2 = 'FacilityID';
        this.objectNameInSingular = 'Facility';
        this.objectIcon = 'fa fa-facility';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'forms':
        this.objectHeader = 'Forms';
        this.typeToService = 'invForms';
        this.type2 = 'FormID';
        this.objectNameInSingular = 'Form';
        this.objectIcon = 'fi flaticon-note';
        this.columns = [
          { field: 'FormName', header: 'Name', name: 'FormName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Count', header: 'Filled Forms', name: 'Count', sort: 'asc', selected: true, langKey: "langFilledForms" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'form-instances':
        this.objectHeader = 'Form Instances';
        this.typeToService = 'invFormInstances';
        this.type2 = 'FormInstanceID';
        this.objectNameInSingular = 'Form Instance';
        this.objectIcon = 'fi flaticon-note';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'formname', header: 'Form', name: 'formname', sort: 'asc', selected: true, langKey: "langForm" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'kbs':
        this.objectHeader = 'KB Articles';
        this.typeToService = 'invKBs';
        this.type2 = 'KBID';
        this.objectNameInSingular = 'KB';
        this.objectIcon = 'fa fa-kb';
        this.columns = [
          { field: 'KBName', header: 'Name', name: 'KBName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'ipnetworks':
        this.objectHeader = 'IP Networks';
        this.typeToService = 'invSubnets';
        this.type2 = 'SubnetID';
        this.objectNameInSingular = 'IP Network';
        this.objectIcon = 'fa fa-ipnetwork';
        this.columns = [
          { field: 'SubnetName', header: 'Name', name: 'SubnetName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'lists':
        this.objectHeader = 'Lists';
        this.typeToService = 'invLists';
        this.type2 = 'ListID';
        this.objectNameInSingular = 'List';
        this.objectIcon = 'fa fa-list';
        this.columns = [
          { field: 'ListName', header: 'Name', name: 'ListName', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'RGDescription', header: 'Description', name: 'RGDescription', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'sites':
        this.objectHeader = 'Sites';
        this.typeToService = 'invSites';
        this.type2 = 'SiteID';
        this.objectNameInSingular = 'Site';
        this.objectIcon = 'fa fa-building';
        this.columns = [
          { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'Company', header: 'Company Name', name: 'Company', sort: 'asc', selected: true, langKey: "langCompanyName" },
          { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'DeletedByName', header: 'Deleted By', name: 'DeletedByName', sort: 'asc', selected: true, langKey: "langDeletedBy" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];
        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      case 'users':
        this.objectHeader = 'Users';
        this.typeToService = 'Users';
        this.type2 = 'UserID';
        this.objectNameInSingular = 'User';
        this.objectIcon = 'fa fa-contact';
        this.columns = [
          { field: 'username', header: 'Name', name: 'username', sort: 'asc', selected: true, langKey: "langName" },
          { field: 'mod_date', header: 'Modified Date', name: 'mod_date', sort: 'asc', selected: true, langKey: "langModifiedDate" },
          { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
        ];

        this.cols = this.columns;
        this.selectedColumns = this.cols.filter(col => col.selected === true);
        break;

      default:
        break;
    }

    this.objectHeader = Helpers.renameObject(this.objectHeader);
    this.sharedService.setAdminSettingsTitle(null, "Recovery and Purge - " + this.objectHeader);
    this.prepareColumns();
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this.utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this.utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedRecoveryandPurgeColumns', JSON.stringify(columns));
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }


    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.setObjectList = this.filteredObjectList;
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredObjectList = this.utilities.searchCombined(config, this.objectList);
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this.toastr.error(this.translate.instant('langErrorWhileChangeFilter'));
      throw err;
    }
  }

  printList() {
    this.utilities.printList();
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  selectAll(val?) {
    this.filteredObjectList.filter(x => {
      x.checked = val ? true : false;
    });
  }

  public deleteSelected(): void {
    this.loader.show();
    this.isPaginator = false;
    const selectedObjects: any[] = this.filteredObjectList.filter(d => d.checked);

    from(selectedObjects).pipe(
      takeUntil(this._ngUnsubscribe),
      concatMap(obj =>
        this.service.deleteObject(obj.ClientID
          ? obj.ClientID
          : 0, this.typeToService,
          this.type2,
          obj[this.type2],
          this.objectNameInSingular).pipe(map(response => {
            if (response.Deleted) {
              this.objectList = this.objectList.filter(i => i[this.type2] != obj[this.type2]);
              this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
              this.filteredObjectList = this.objectList;
              this.length = parseInt(this.objectList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
              this.changePage({ page: 0, first: 0, rows: this.itemsPerPage, pageCount: this.numPages })
              this.isPaginator = true;

              if (this.config.filtering.filterString) {
                this.filter.nativeElement.value = this.config.filtering.filterString;
                this.changeFilter(this.config);
              }
            }
          })),

      ),
      finalize(() => this.loader.hide())
    ).subscribe(() => {
      this.toastr.success(`${Helpers.renameObject(this.objectNameInSingular)} ` + this.translate.instant('langDeleteSuccessfully'));
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDelete') + ` ${Helpers.renameObject(this.objectNameInSingular)}`);
    });
  }

  public recoverAll(): void {
    this.loader.show();
    const selectedObjects: any[] = this.filteredObjectList.filter(d => d.checked);

    from(selectedObjects).pipe(
      takeUntil(this._ngUnsubscribe),
      concatMap(obj =>
        this.service.recoverObject(
          this.ClientID,
          this.typeToService,
          this.type2,
          obj[this.type2],
          this.objectNameInSingular
        ).pipe(map(response => {
          if (response.Recovered) {
            this.objectList = this.objectList.filter(i => i[this.type2] != obj[this.type2]);
            this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
            this.filteredObjectList = this.objectList;
            this.length = parseInt(this.objectList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);
            }
          }
        })),

      ),
      finalize(() => this.loader.hide())
    ).subscribe(() => {
      if (this.objectNameInSingular == 'User') {
        this.toastr.success(
          this.translate.instant('langEditUserTurnOnAccessTab'),
          '',
          { timeOut: 10000 });
      } else {

        this.toastr.success(`${Helpers.renameObject(this.objectNameInSingular)} ` + this.translate.instant('langRecoveredSuccess'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileRecover') + `${Helpers.renameObject(this.objectNameInSingular)}`);
    });
  }

  getObjectName(objectNameInSingular: string, object: any): string {
    switch (objectNameInSingular) {
      case 'Company':
        return object.ClientName;

      case 'Contact':
        return object.FullName;

      case 'Configuration':
        return object.ciName;

      case 'Document':
        return object.DocName;

      case 'KB':
        return object.KBName;

      case 'Form':
        return object.FormName;

      case 'IP Network':
        return object.SiteName;

      case 'List':
        return object.ListName;

      case 'User':
        return object.username;

      default:
        return object.Name;
    }
  }

  deleteObject(object) {
    this.objectID = object[this.type2];
    this.ClientID = object.ClientID ? object.ClientID : 0;
    this.confirmDeleteObject(object[this.type2]);
  }

  recoverObject(object) {
    this.objectID = object[this.type2];
    this.ClientID = object.ClientID ? object.ClientID : 0;
    this.confirmRecoverObject(object[this.type2]);
  }

  DeleteAll() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.objectHeader}?`;
    this.confirmationMessageHeader = `Delete ${this.objectHeader}`;
    this.confirmationType = 'DeleteAll';
    this.ClientID = this.current_user.MyClientID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'DeleteAll': this.confirmDeleteAllObject();
        break;
    }
  }

  confirmDeleteObject(val: number) {
    if (val) {
      this.isPaginator = false;

      this.service.deleteObject(this.ClientID, this.typeToService, this.type2, this.objectID, this.objectNameInSingular)
        .subscribe(res => {
          if (res.Deleted) {
            this.toastr.success(`${Helpers.renameObject(this.objectNameInSingular)} ` + this.translate.instant('langDeleteSuccessfully'));
            if (this.setObjectList)
              this.objectList = this.setObjectList.filter(i => i[this.type2] != this.objectID);
            else
              this.objectList = this.objectList.filter(i => i[this.type2] != this.objectID);

            this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
            this.filteredObjectList = this.objectList;
            this.length = parseInt(this.objectList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
            this.changePage({ page: 0, first: 0, rows: this.itemsPerPage, pageCount: this.numPages })
            this.isPaginator = true;
            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);
            }
          } else {
            this.toastr.error(this.translate.instant('langErrorWhileDelete') + ` ${Helpers.renameObject(this.objectNameInSingular)}`);
            this.isPaginator = true;
          }

          this.closeConfirmation();

        }, error => {
          this.closeConfirmation();
          this.toastr.error(this.translate.instant('langErrorWhileDelete') + ` ${this.objectNameInSingular}`);
          this.isPaginator = true;
          throw error;
        });
    } else {
      this.closeConfirmation();
    }
  }

  confirmRecoverObject(val: number) {
    if (val) {
      this.service.recoverObject(this.ClientID, this.typeToService, this.type2, this.objectID, this.objectNameInSingular)
        .subscribe(res => {

          if (res.Recovered) {
            if (this.objectNameInSingular == 'User') {
              this.toastr.success(this.translate.instant('langEditUserTurnOnAccessTab'), '', { timeOut: 10000 });
            } else {
              this.toastr.success(`${Helpers.renameObject(this.objectNameInSingular)} ` + this.translate.instant('langRecoveredSuccess'));
            }
            if (this.setObjectList)
              this.objectList = this.setObjectList.filter(i => i[this.type2] != this.objectID);
            else
              this.objectList = this.objectList.filter(i => i[this.type2] != this.objectID);
            this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
            this.filteredObjectList = this.objectList;
            this.length = parseInt(this.objectList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);
            }

          } else {
            this.toastr.error(this.translate.instant('langErrorWhileRecover') + ` ${Helpers.renameObject(this.objectNameInSingular)}`);
          }

          this.closeConfirmation();

        }, error => {
          this.closeConfirmation();
          this.toastr.error(this.translate.instant('langErrorWhileRecover') + ` ${Helpers.renameObject(this.objectNameInSingular)}`);
        });
    } else {
      this.closeConfirmation();
    }
  }

  confirmDeleteAllObject() {
    this.loader.show();
    this.service.deleteAllObject(this.ClientID, this.typeToService, this.type2, this.objectNameInSingular)
      .subscribe(res => {

        if (res.Deleted) {
          this.toastr.success(`${this.objectHeader}` + this.translate.instant('langDeleteSuccessfully'));
          this.objectList = null;
          this.paginatedObjectList = null;
          this.filteredObjectList = this.objectList;
          this.length = 0;
          this.numPages = 1;


          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }

        } else {
          this.toastr.error(this.translate.instant('langErrorWhileDelete')`${this.objectHeader}`);
        }

        this.loader.hide();
        this.closeConfirmation();

      }, error => {
        this.loader.hide();
        this.closeConfirmation();
        this.toastr.error(this.translate.instant('langErrorWhileDelete')`${this.objectHeader}`);
        throw error;
      });
  }


  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }
  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }
  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

}
