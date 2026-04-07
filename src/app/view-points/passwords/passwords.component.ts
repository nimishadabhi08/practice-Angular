import { Component, OnInit, ViewChild, ViewEncapsulation, ChangeDetectorRef, OnDestroy, AfterViewChecked, Injector, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PasswordsService } from './passwords.service';
import { Subscription, timer } from 'rxjs';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { Utilities } from './../../services/utilities';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { AddPasswordComponent } from './add-edit-password/add-edit-password.component';
import { SharedService } from '../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../app.config';
import { KEYS } from '../../services/keys';
import { finalize } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { CurrentCompanyService } from '../../services/current-company.service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { CheckPasswordModalComponent } from './check-password-modal/check-password-modal.component';
import { PasswordStrengthDataModel } from './models/password-strength.model';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { ColumnTypesEnum, passwordsColumns } from '../../portal/utils/datagrid-columns';
import Swal from 'sweetalert2';
import { DuoAuthComponent } from '../../shared/duo-auth/duo-auth.component';

import {isEmpty} from 'lodash';
import { Helpers } from '../../core/helpers/customHelpers';
import { DateFormatService } from '../../services/date-format.service';

declare let moment: any;

@Component({
  selector: 'app-passwords',
  templateUrl: './passwords.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class PasswordsComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('addEditPasswordModal', { static: true }) public addEditPasswordModal: AddPasswordComponent;
  @ViewChild('checkPasswordModal', { static: true }) public checkPasswordModal: CheckPasswordModalComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;

  private paramsSub: Subscription;
  loading: boolean = false;
  rows: Array<any> = [];
  optionHTML = 'Manage';
  iconHTML = '<i class=\'fi flaticon-user\'></i> ';
  isShowAll: boolean = false;
  isShowPwnedResult: boolean = false;

  columns: Array<any> = passwordsColumns;
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 10;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['contact-table', 'table-striped', 'table-bordered']
  };
  private readonly baseURL = this._config.config.rootURL;
  passwordResponse: any;
  passwordList: any;
  filteredPasswordList: any;
  paginatedPasswordList: any;
  passwordTypeID = null;
  ClientID: number;
  selectedColumns: any = [];
  cols: any[];
  startPage: number = 0;
  isAddAccount: boolean = false;
  isAddDevice: boolean = false;
  deviceTypes: any[] = [];
  deviceTypeId: any;
  actionsByElement = new Map<HTMLElement, Subscription>();
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  relationshipAdd: any;
  isSearch: boolean = false;
  searchValue: any;
  siteList: any[] = [];
  isRelationshipSearch: boolean = false;
  queryprms = '';

  siteId: any;
  deviceName: string = '';
  deviceDescription: string = '';
  deviceUsername: string = '';
  devicePassword: string = '';
  deviceNameError: boolean = false;
  clientIdError: boolean = false;
  accountTypes: any[] = [];
  accountTypeId: any;
  accountName: string = '';
  accountDescription: string = '';
  accountUsername: string = '';
  accountPassword: string = '';
  accountWebsite = '';
  accountNameError: boolean = false;
  accountDescriptionError: boolean = false;
  accountUsernameError: boolean = false;
  accountPasswordError: boolean = false;
  current_user: any;

  hideDescription: boolean = false;
  public displayCredentialColumn: boolean = false;

  language: string = 'en';
  keyPressed = true;
  selectedPasswordCount: number = 0;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  passwordTypes: any[];
  selectedPasswordTypes: any[];

  TwoFAcallBackType: string = "";
  userInfo: any;

  selectedPasswordPwnedCount: number = 0;
  selectedUsernamePwnedCount: number = 0;

  sortData: any;

  showOnlyPwnedCredentials: boolean = false;

  forceReloadGrid: boolean = false;
  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  moment = moment;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected passwordsService: PasswordsService,
    protected utilities: Utilities,
    public sharedService: SharedService,
    public toastr: ToastrService,
    private _config: AppConfig,
    private currentCompanyService: CurrentCompanyService,
    public injector: Injector,
    private sidebarService: SidebarService,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService
  ) {
    super(injector);
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.displayCredentialColumn = this.current_user.DisplayCredentialsInList;

    // if (this.displayCredentialColumn) {
    //   this.columns.push({
    //     field: 'credentials',
    //     header: 'Credentials',
    //     name: 'credentials',
    //     selected: true
    //   });
    // }

    // this.columns = this.columns.map(c => {
    //   if (c.field === 'credentials') {
    //     return { ...c, selected: this.displayCredentialColumn };
    //   }
    //   else {
    //     return c;
    //   }
    // });

    this.sharedService.setTitle('Password List');

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.paramsSub = route.params.subscribe(params => {
      this.passwordTypeID = params['id'] ? params['id'] : 0;
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }

      this.queryprms = this.getQueryParamsString(this.route);

      this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    });

    this.paramsSub = this.route.queryParams
      .subscribe(params => {
        this.forceReloadGrid = true;
        if (params.ClientID) {
          this.ClientID = Number(params.ClientID);
          this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
            this.sidebarService.getLeftMenu(this.ClientID);
          });
        }

        // Update query string parameters
        this.queryprms = this.getQueryParamsString(this.route);

        this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
        this.getPasswordList();
      });

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.setColumns(['passwordCheckPassed']);

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Password);
    this.prepareColumns();

    this.itemsPerPage = sharedService.itemsPerPage;
    this.getDateTimeFormat();
    this.getFilterForPasswordList();
  }

  ngAfterViewInit(): void {
    // this.reorderColumns(this.selectedColumns);
  }

  getpasswordsChunks(page, checkPwned: boolean = false) {
    this.passwordsService.getPasswordList(this.passwordTypeID, this.ClientID, this.queryprms, this.isShowAll, this.showOnlyPwnedCredentials, page, 500)
      .subscribe(response => {
        if (page == 1) {
          this.passwordResponse = response;
        }
        else {
          response.dataGrid.forEach((password: any) => {
            this.passwordResponse.dataGrid.push(password);
          });
        }

        if (response.dataGrid.length > 0) {
          this.getpasswordsChunks(page + 1, checkPwned);
        }
        else {
          this.parsePasswordList(checkPwned);

        }
      }, error => {
        this.toastr.error(this.translate.instant('langPasswordListError'));
        this.loader.hide();
      });
  }

  parsePasswordList(checkPwned: boolean = false) {
    this.passwordList = this.passwordResponse.dataGrid;
    if (this.passwordList) {
      let passwordTypes = new Set();
      this.passwordList.map((col) => {
        col.user = col.userName;
        col.login = col.userName && col.password ? 'True' : 'False';
        col.type = this.iconHTML + ' ' + col.FirstName + ' ' + col.LastName;
        col.optionHTML = this.optionHTML;
        col.detailURL = this.getDetailURL(col);
        col.PwnedStatus = "";
        if (col.IsPasswordPwned === false)
          col.PwnedStatus = "COMPLETED";
        else if (col.IsPasswordPwned === true)
          col.PwnedStatus = "ERROR";
        else
          col.PwnedStatus = "";
        col.PwnedStatusUserName = col.IsUserNamePwned;
        col.PwnedStatusUserNameError = col.IsUserNamePwned;
        // Add itemType to set
        passwordTypes.add(col.itemType);
        //this.helpers.parseUsernamePasswordPwned(col);
      });

      this.passwordTypes = Array.from(passwordTypes).sort().map(t => ({ label: t, value: t }));
      this.passwordList = this.sortDefault(this.selectedColumns, this.passwordList);

      if (!this.lastItemsPerPage) {
        // Set items per page and selection based on the response
        const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(this.passwordResponse);
        this.itemsPerPage = itemsPerPage;
        this.itemsPerPageSelection = itemsPerPageSelection;
        this.lastItemsPerPage = itemsPerPage;
      }

      if (this.paginator)
        this.paginator.changePage(0);

      // In case selection does not exist, add the option to the itemsPerPage
      // This case shouldn't happen, but if it does we can support showing any value here.
      if (this.perPageList.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
        this.perPageList.push(this.itemsPerPage);
      }

      this.paginatedPasswordList = this.passwordList.slice(0, this.itemsPerPage);
      this.filteredPasswordList = this.passwordList;

      if (this.selectedPasswordTypes) {
        this.filteredPasswordList = this.passwordList.filter(p => this.selectedPasswordTypes.includes(p.itemType));
        this.paginatedPasswordList = this.filteredPasswordList.slice(0, this.itemsPerPage);
      }
      this.length = parseInt(this.passwordList.length);
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    }
    else {

    }

    if (this.sortData) {
      this.dataTable.sortField = this.sortData['field'];
      this.dataTable.sortOrder = this.sortData['sortType'] == 'Asc' ? 1 : -1;
      this.changeSort();
    }

    this.loader.hide();
    this.cdref.detectChanges();

    if (checkPwned == true) {
      this.selectedPasswordPwnedCount = 0;
      this.selectedUsernamePwnedCount = 0;
      this.checkHaveIBeenPawned();
      this.checkHaveIBeenPawnedUserName();
    }
  }


  getPasswordList(checkPwned: boolean = false) {
    if (this.dataTable && !this.advanceFilterLoad) {
      if ((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();
        
        if (!this.isShowAll) {
          this.passwordsService.getPasswordList(this.passwordTypeID, this.ClientID, this.queryprms, this.isShowAll, this.showOnlyPwnedCredentials)
            .subscribe(response => {
              this.passwordResponse = response;
              this.parsePasswordList(checkPwned);
              this.forceReloadGrid = false;
              this.loader.hide();
            }, error => {
              this.toastr.error(this.translate.instant('langPasswordListError'));
              this.loader.hide();
            });
        }
        else {
          this.getpasswordsChunks(1, checkPwned);
        }

      }
    }
  }


  ngOnInit() {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else if (isUsernameField == -1 && this.current_user && this.current_user['EnableUsernameSearch'] == 1) {
      const usernameField = passwordsColumns.find(cs => (cs.field === "Username" || cs.field === "userName"));
      this.selectedColumns.push(usernameField);
    }
    this.selectDefaultCompany();
  }

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.cdref.detectChanges();
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.filteredPasswordList)
      this.paginatedPasswordList = this.filteredPasswordList.slice(event.first, end);
  }

  public changeSort(event?): any {
    this.advanceFilterLoad = false;
    if (this.dataTable.sortField) {
      var sortField = this.dataTable.sortField;
      if (!this.sortData) {
        this.sortData = {};
      }
      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Password, this.sortData);
        if (this.dataTable.sortField == "modified") {
          this.filteredPasswordList = Object.assign([], this.filteredPasswordList.sort(this.compareModifiedDateAsc));
        } else {
          this.filteredPasswordList = Object.assign([], this.filteredPasswordList.sort((previous: any, current: any) => {
            if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
              return -1;
            } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
              return 1;
            } else
              return 0;
          }));
        }
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Password, this.sortData);
        if (this.dataTable.sortField == "modified") {
          this.filteredPasswordList = Object.assign([], this.filteredPasswordList.sort(this.compareModifiedDateDesc));
        } else {
          this.filteredPasswordList = Object.assign([], this.filteredPasswordList.sort((previous: any, current: any) => {
            if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
              return 1;
            } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
              return -1;
            } else
              return 0;
          }));
        }
      }
    }
    this.paginatedPasswordList = this.filteredPasswordList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredPasswordList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredPasswordList = this.utilities.searchCombined(config, this.passwordList);
      this.paginatedPasswordList = this.filteredPasswordList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredPasswordList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.PasswordList);

        if (value == "All")
          self.itemsPerPage = self.passwordList.length;
        else
          self.itemsPerPage = value;

        self.lastItemsPerPage = self.itemsPerPage;
        self.paginatedPasswordList = self.filteredPasswordList.slice(0, self.itemsPerPage);
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
        self.page = 1;

        self.loader.hide();

        timerInterval = setInterval(function () {
          var rowCount = $('.ui-table-tbody tr').length;
          if (rowCount >= self.itemsPerPage) {
            clearInterval(timerInterval);
          }
        })
      }, 500)
    }

    if (value == "All") {
      Swal.fire({
        icon: 'info',
        html: 'You are trying to load <b>All</b> items which can affect the loading performance.',
        confirmButtonText: 'Ok',
      }).then((result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {
          doProcess();
        }
      })
    }
    else {
      doProcess();
    }
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });

    const columns = Object.assign([], this.selectedColumns);
    this.saveColumns(ColumnTypesEnum.Password, columns);
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true;
            localStorage.setItem('hideHelp', 'true');
            this.toastr.clear();
            this.toastr.success(this.translate.instant('langEnableHelp'), '', {
              positionClass: 'toast-top-left',
              timeOut: 5000
            });
          } else {
            this.hideDescription = false;
            localStorage.removeItem('hideHelp');
          }
        }
      });
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Passwords.csv');
  }

  visibility(field: string): boolean {

    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;
  }

  private getDetailURL(record): string {
    let url = '/app/';

    switch (record.itemType) {
      case 'Account': url = url + 'accounts/' + record.itemClientID + '/' + record.itemID; break;
      case 'Agreement': url = url + 'agreements/' + record.itemClientID + '/' + record.itemID; break;
      case 'Contact': url = url + 'contacts/' + record.itemClientID + '/' + record.itemID; break;
      case 'ConfigObject': url = url + 'configurations/' + record.itemClientID + '/' + record.itemID; break;
      case 'Device': url = url + 'devices/' + record.itemClientID + '/' + record.itemID; break;
      case 'Document': url = url + 'documents/' + record.itemClientID + '/' + record.itemID; break;
      case 'KBs': url = url + 'kbs/' + record.itemClientID + '/' + record.itemID; break;
      case 'KB': url = url + 'kbs/' + record.itemClientID + '/' + record.itemID; break;
      case 'Site': url = url + 'sites/' + record.itemClientID + '/' + record.itemID; break;
      case 'Form': url = url + 'forms/' + record.itemClientID + '/' + record.itemID; break;
      case 'List': url = url + 'lists/' + record.itemClientID + '/' + record.itemID; break;
      case 'Cabinet': url = url + 'cabinets/' + record.itemClientID + '/' + record.itemID; break;
    }

    return url;
  }

  detail(event, record) {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
      localStorage.removeItem('IsCompanyUrl');
      let url = 'app/';
      switch (record.itemType) {
        case 'Account':
          url = url + 'accounts/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Agreement':
          url = url + 'agreements/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Contact':
          url = url + 'contacts/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Configs':
          url = url + 'configurations/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'ConfigItem':
          url = url + 'configurations/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'ConfigObject':
          url = url + 'configurations/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Device':
          url = url + 'devices/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Document':
          url = url + 'document/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'KBs':
          url = url + 'kbs/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'KB':
          url = url + 'kbs/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Site':
          url = url + 'sites/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'Form':
          url = url + 'forms/' + record.itemClientID + '/' + record.itemID;
          break;
        case 'List':
          url = url + 'lists/' + record.itemClientID + '/' + record.itemID;
          break;
      }

      this.router.navigate([url]);
    }
  }

  showPassword(record, val) {
    this.userInfo = {
      userName: '',
      password: '',
      credentialID: record.credentialID,
      type: record.credentialType,
      itemId: record.itemID,
      itemType: record.itemType,
      record: record,
      val: val
    };
    this.passwordsService.getUsername(record.credentialID, record.credentialType, record.itemClientID)
      .subscribe(response => {
        this.userInfo.userName = response.UserName;
        this.passwordsService.getPassword(record.credentialID, record.credentialType, record.itemClientID)
          // tslint:disable-next-line: no-shadowed-variable
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.TwoFAcallBackType = "showPassword";
                    this.duoAuthModal.show(record.credentialID, record.credentialType, record.clientID, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(record.credentialID, record.credentialType, null, response["2FAType"]).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          this.userInfo.password = responsePassword["Password"];
                          this.addEditPasswordModal.show(this.userInfo, val);
                        }
                        else {
                          this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                          this.loader.hide();
                        }
                      }, (err) => {
                        if (err)
                          this.toastr.error(err);
                        this.loader.hide();
                      });
                  }

                }
              }
              else {
                this.userInfo.password = response.Password;
                this.addEditPasswordModal.show(this.userInfo, val);
              }
            }


          }, error => {
            console.log('error: ', error);
            this.loader.hide();
          });
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });

  }


  copy2faCode(record: any) {
    if (record.credentialType.includes('LocalPassword -') && record.is_2fa_qr_code_available == true) {
      this.generateOTP(record.credentialID)
    } else {
      this.loader.show();
      var self = this;

      const id = record.accountID || record.AccountID;

      var dohandleResponse = function (response) {
        if (response.Success) {
          try {
            var message = response.Message;
            var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            if (message.Error || message.ERROR)
              self.toastr.error(message.Error || message.ERROR);
            else {
              self.utilities.copyToClipboard(message.OTP);
              var copyCodeMessage = self.translate.instant('langCopy2faCodeSuccess') + ' ' + self.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + self.translate.instant('langSeconds');
              self.toastr.success(copyCodeMessage, null, {
                enableHtml: true
              });

              var interval = setInterval(function () {
                timeLeft = timeLeft - 1;
                if (timeLeft == 0)
                  clearInterval(interval);
                $(".timeLeft").html(timeLeft.toString());
              }, 1000)
            }
          }
          catch (e) {
            console.error(e);
            self.toastr.error(self.translate.instant('langCopy2faCodeError'));
          }
        }
        else {
          var message = response.Message;
          if (message.Error || message.ERROR) {
            self.toastr.error(message.Error || message.ERROR);
          }
          else if (typeof response.Message === 'string') {
            self.toastr.error(response.Message);
          }
          else {
            self.toastr.error(self.translate.instant('langCopy2faCodeError'));
          }
        }
      }

      this.sharedService.getOTP(record.itemClientID,record.itemType, record.itemID)
        .subscribe(response => {
          if (response) {
            this.loader.hide();
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "copy2faCode";
                  this.duoAuthModal.show(id, "Account", record.clientID, response["2FAType"], true);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(id, "Account", null, response["2FAType"], true).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        dohandleResponse(responsePassword);
                      }
                      else {
                        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                        this.loader.hide();
                      }
                    }, (err) => {
                      if (err)
                        this.toastr.error(err);
                      this.loader.hide();
                    });
                }

              }
            }
            else {
              dohandleResponse(response);
            }
          }
        });
    }
  }

  export() {
    let url = `${this.baseURL}/portal3/ajax/?jID=PasswordList&Device=PasswordList&Export=1&HideMenu=1`;

    if (this.ClientID)
      url += `&ClientID=${this.ClientID}`;

    try {
      const a = document.createElement('a');
      document.body.appendChild(a);
      a.href = url;
      a.click();
      a.remove();
    } catch (error) {
      this.toastr.error(this.translate.instant('langUnableExport'));
      throw error;
    }
    this.loader.hide();
  }


  addAccount(event) {
    this.isAddDevice = false;
    this.isAddAccount = !this.isAddAccount;
    if (this.isAddAccount) {
      this.getAccountTypes();
      this.selectDefaultCompany();
    }
  }

  getAccountTypes() {
    this.loader.show();
    this.accountTypes = [];
    this.sharedService.getTypes('Account')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.accountTypes.push({ label: x.AccountType, value: +x.AccountTypeID });
          });
          this.accountTypeId = this.accountTypes.length > 0 ? this.accountTypes[0].value : '';
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  addDevice() {
    this.isAddAccount = false;
    this.isAddDevice = !this.isAddDevice;
    if (this.isAddDevice) {
      this.getDeviceTypes();
      this.selectDefaultCompany();
    }
  }

  getDeviceTypes() {
    this.loader.show();
    this.sharedService.getTypes('Device')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.deviceTypes.push({ label: x.DeviceType, value: +x.DeviceTypeID });
          });
          this.deviceTypeId = this.deviceTypes.length > 0 ? this.deviceTypes[0].value : '';
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  search(val) {
    // setting value to undefined
    if (!this.keyPressed) {
      if (val.indexOf('Company-') >= 0)
        val = val.replace('Company-', '');
    }

    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.companySearch(val).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        if (!this.keyPressed) {
          if (response.length == 0)
            this.toastr.error(this.translate.instant('langNoCompanyFound'));
          else
            this.selectcompany(response[0], '');
        } else {
          this.searchResult = response;
        }
      }
    }, error => {
      console.log('error', error);
    });
  }

  selectcompany(result, val) {
    this.selectedRelation = result;
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
    this.getSites();
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.clientIdError = false;
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
  }

  getSites() {
    this.siteList = [];
    this.sharedService.getLists('SiteList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.siteList.push({ label: x.Name, value: +x.SiteID });
          });
          this.siteId = this.siteList[0].value;
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  onAddDeviceSubmit(deviceForm) {
    if (this.deviceName && this.selectedRelation) {
      this.loader.show();
      this.deviceNameError = false;
      this.clientIdError = false;

      const body: any = new URLSearchParams();
      body.set('device', this.deviceName);
      body.set('description', this.deviceDescription);
      body.set('User', this.deviceUsername);
      body.set('Pass', this.devicePassword);
      body.set('clientID', this.selectedRelation.clientId);
      body.set('siteID', this.siteId);
      body.set('deviceTypeID', this.deviceTypeId);

      this.passwordsService.addObject(this.selectedRelation.clientId, body, 'AddDevice')
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else {
              if (response['Save'] == 'Success') {
                this.toastr.success(this.translate.instant('langDeviceAddedSuccess'));
                deviceForm.resetForm();
              } else if (response['Error']) {
                this.toastr.error(response['Error']);
              } else {
                this.toastr.error(this.translate.instant('langDeviceAddingError'));
              }
            }
          }
          this.loader.hide();
        }, error => {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langDeviceAddingError'));
        });

    } else {
      if (!this.deviceName) {
        this.deviceNameError = true;
      } else {
        this.deviceNameError = false;
      }

      if (!this.selectedRelation) {
        this.clientIdError = true;
      } else {
        this.clientIdError = false;
      }
    }
  }

  onAddAccountSubmit(accountForm) {

    if (this.accountName && this.selectedRelation) {
      this.loader.show();
      this.accountNameError = false;
      this.clientIdError = false;
      this.accountDescriptionError = false;
      this.accountUsernameError = false;
      this.accountPasswordError = false;

      const body: any = new URLSearchParams();
      body.set('account', this.accountName);
      body.set('description', this.accountDescription);
      body.set('User', this.accountUsername);
      body.set('Pass', this.accountPassword);
      body.set('clientID', this.selectedRelation.clientId);
      body.set('accountTypeID', this.accountTypeId);
      body.set('Website', this.accountWebsite);

      this.passwordsService.addObject(this.selectedRelation.clientId, body, 'AddAccount')
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else {
              if (response['Save'] == 'Success') {
                this.toastr.success(this.translate.instant('langAccountAddSuccess'));
                this.accountName = '';
                this.accountDescription = '';
                this.accountUsername = '';
                this.accountPassword = '';
              } else if (response['Error']) {
                this.toastr.error(response['Error']);
              } else {
                this.toastr.error(this.translate.instant('langAccountAddError'));
              }
              if (document.getElementById('accountName')) {
                setTimeout(() => {
                  const ele = $('#accountName').focus();
                  document.getElementsByName('form')[0].classList.remove('ng-invalid');
                }, 0);
              }
            }
          }
          this.loader.hide();
        }, error => {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langAccountAddError'));
        });

    } else {
      if (!this.accountName) {
        this.accountNameError = true;
      } else {
        this.accountNameError = false;
      }

      if (!this.selectedRelation) {
        this.clientIdError = true;
      } else {
        this.clientIdError = false;
      }
    }
  }

  isPasswordAdmin() {
    if (this.current_user == null)
      return false;
    else {
      return this.current_user.PasswordAdmin;
    }
  }

  setColumns(ignoredColumns?: string[]) {
    // Note: I didn't found this array structure inside the login data, the 
    // array that is used for saved columns is called SelectedColumnsPassword and
    // it is used already for restoring the columns state. The else case should be called.
    if (localStorage.getItem('SelectedPasswordColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedPasswordColumns'));

      if (GlobalConstants.clientId) {
        this.columns = this.columns.filter(x => x.field != 'itemCompany');
      }

      // Remove ignored columns
      if (ignoredColumns) {
        this.columns = this.columns.filter(c => !ignoredColumns.find(ic => ic === c.field));
      }
    } else
      this.cols = this.columns;
    // User and Password removed if not password admin
    if (!this.isPasswordAdmin() || !this.isShowAll) {
      this.cols = this.cols.filter(x => (x.field != 'user' && x.field != 'password'));
      this.columns = this.columns.filter(x => (x.field != 'user' && x.field != 'password'));
    }

    //if (!this.isPasswordAdmin() || !this.isShowPwnedResult) {
    //  this.cols = this.cols.filter(x => (x.field != 'PwnedStatus' && x.field != 'PwnedStatusUsername'));
    //  this.columns = this.columns.filter(x => (x.field != 'PwnedStatus' && x.field != 'PwnedStatusUsername'));
    //}

    // Remove credentials column from cols and columns array
    if (this.isShowAll) {
      this.cols = this.cols.filter(x => (x.field != 'credentials'));
      this.columns = this.columns.filter(x => (x.field != 'credentials'));
    }

    // Update the selected status of user, password and credentials accordingly
    this.cols.forEach((column: any) => {
      if (this.isShowAll) {
        if (column.field == 'user' || column.field == 'password') {
          column.selected = true;
        }
      } else {
        if (column.field == 'credentials') {
          column.selected = true;
        }
      }

      if (this.isShowPwnedResult) {
        if (column.field == 'PwnedStatus' || column.field == 'PwnedStatus') {
          column.selected = true;
        }
        if (column.field == 'PwnedStatusUsername' || column.field == 'PwnedStatusUsername') {
          column.selected = true;
        }
      }
    });

    if (!this.cols.find(c => c.field === 'password') && this.isShowAll) {
      const passwordCol = { field: 'password', header: 'Password', name: 'Password', sort: 'asc', selected: true, langKey: "langPassword" };
      this.cols.push(passwordCol);
    }

    if (!this.cols.find(c => c.field === 'user') && this.isShowAll) {
      const userCol = { field: 'user', header: 'Username', name: 'UserName', sort: 'asc', selected: true, langKey: "langUsername" };
      this.cols.push(userCol);
    }

    //if (!this.cols.find(c => c.field === 'PwnedStatus') && this.isShowPwnedResult) {
    //  const userCol = { field: 'PwnedStatus', header: 'Check Password', name: 'PwnedStatus', selected: true, langKey: 'langIsPasswordPwned', order: 7 }
    //  this.cols.push(userCol);
    //  const pwnedUsername = { field: 'PwnedStatusUsername', header: 'Check Username', name: 'PwnedStatusUsername', selected: true, langKey: 'langIsUsernamePwned', order: 8 }
    //  this.cols.push(pwnedUsername);
    //}

    for (const c of this.columns) {
      if (this.isShowAll) {
        if (c.field == 'user' || c.field == 'password') {
          c.selected = true;
        }
      }
      //else if (this.isShowPwnedResult) {
      //  if (c.field == 'PwnedStatus') {
      //    c.selected = true;
      //  }
      //  if (c.field == 'PwnedStatusUsername') {
      //    c.selected = true;
      //  }
      //}
      else {
        if (c.field == 'credentials') {
          c.selected = true;
        }
      }
    }

    this.selectedColumns = this.cols.filter(col => col.selected === true);
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey);
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Password, this.columns);

    // Case for user has configured the credentials not to be shown
    this.columns = this.columns.map(c => {
      if (c.field === 'credentials') {
        return { ...c, selected: this.displayCredentialColumn };
      }
      else {
        return c;
      }
    });

    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  showHideAll() {
    this.isShowAll = !this.isShowAll;
    this.setColumns(['options']);
    this.forceReloadGrid = true;
    this.getPasswordList();
  }

  public copyUserName(record) {
    this.passwordsService.getUsername(record.credentialID, record.credentialType, record.clientID).pipe(
      finalize(() => this.loader.hide())
    )
      .subscribe(response => {
        if (this.utilities.copyToClipboard(response.UserName))
          this.toastr.success(this.translate.instant('langUsernameCopied'));
        else
          this.toastr.error(this.translate.instant('langErrorWhileCopyUsername'));
      }, error => {
        this.toastr.error(this.translate.instant('langErrorWhileCopyUsername'));
        throw error;
      });
  }

  public copyPassword(record) {
    this.passwordsService.getPassword(record.credentialID, record.credentialType, record.clientID).pipe(
      finalize(() => this.loader.hide())
    )
      .subscribe(response => {
        if (this.utilities.copyToClipboard(response.Password))
          this.toastr.success(this.translate.instant('langPasswordCopied'));
        else
          this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
      }, error => {
        this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
        throw error;
      });
  }

  onSearchKeyup(event: KeyboardEvent): void {
    if (event.keyCode)
      this.keyPressed = true;
    else
      this.keyPressed = false;
  }

  selectDefaultCompany() {
    const selectedCompany = GlobalConstants.companyName;
    if (selectedCompany) {
      this.sharedService.companySearch(selectedCompany).subscribe(response => {
        if (response) {
          this.searchResult = response;
          this.selectcompany(response[0], null);
          if (document.getElementById('accountName')) {
            setTimeout(() => {
              const ele = $('#accountName').focus();
            }, 0);
          }
        }
      }, error => {
        console.log('error', error);
      });
    }
  }
  public stopPropagation(event) {
    event.stopPropagation();
  }

  applyAccountGeneratePassword(password) {
    this.accountPassword = password;
  }

  applyDeviceGeneratePassword(password) {
    this.devicePassword = password;
  }

  checkPasswordStrength() {
    this.checkPasswordModal.show();
  }

  //runPasswordCheck(passwordPolicy: PasswordStrengthDataModel) {
  //  this.loader.show();

  //  const obs = this.passwordList.map(p => {
  //    const data = {
  //      ItemType: p.itemType,
  //      ItemID: p.itemID,
  //      Data: {
  //        ...passwordPolicy,
  //        CredentialType: p.credentialType,
  //        CredentialID: p.credentialID,
  //      },
  //    };

  //    return this.passwordsService.checkPasswordStrength(data).pipe(
  //      map(result => ({
  //        data,
  //        result,
  //      }))
  //    );
  //  });

  //  zip(...obs).subscribe((result: { data: any, result: any }[]) => {
  //    for (const r of result) {
  //      const password = this.passwordList.find(p => p.itemID === r.data.ItemID && p.credentialID === r.data.Data.CredentialID);
  //      const index = this.passwordList.indexOf(password);
  //      if (password) {
  //        password.passwordCheckPassed = r.result.Success;
  //        this.passwordList.splice(index, 1, password);
  //      }
  //    }

  //    // Add new column if does not exist
  //    if (!this.columns.find(c => c.field === 'passwordCheckPassed')) {
  //      console.log('column not found, adding');
  //      const passwordCheckPassedCol = { field: 'passwordCheckPassed', header: 'Password Check Passed', name: 'passwordCheckPassed', selected: true, langKey: 'langPasswordCheckPassed' };
  //      this.columns.push(passwordCheckPassedCol);
  //      this.cols.push(passwordCheckPassedCol);
  //      this.selectedColumns.push(passwordCheckPassedCol);
  //    }

  //    this.loader.hide();
  //    this.checkPasswordModal.close();
  //  },
  //    (err) => {
  //      console.error(err);
  //      this.loader.hide();
  //      this.checkPasswordModal.close();
  //    });
  //}

  public async doCheckPasswordStrength(passwordPolicy: PasswordStrengthDataModel) {

    if (this.selectedPasswordCount < this.passwordList.length) {
      const passwordObj = this.passwordList[this.selectedPasswordCount]

      const data = {
        ItemType: passwordObj.itemType,
        ItemID: passwordObj.itemID,
        Data: {
          ...passwordPolicy,
          CredentialType: passwordObj.credentialType,
          CredentialID: passwordObj.credentialID,
        },
      };

      const response = await this.passwordsService.checkPasswordStrength(data).toPromise();

      const password = this.passwordList.find(p => p.itemID === passwordObj.itemID
        && p.credentialID === passwordObj.credentialID);

      const index = this.passwordList.indexOf(password);

      if (password) {
        password.passwordCheckPassed = response["Success"];
        this.passwordList.splice(index, 1, password);
      }

      // Add new column if does not exist
      if (!this.columns.find(c => c.field === 'passwordCheckPassed')) {
        console.log('column not found, adding');
        const passwordCheckPassedCol = { field: 'passwordCheckPassed', header: 'Password Check Passed', name: 'passwordCheckPassed', selected: true, langKey: 'langPasswordCheckPassed' };
        this.columns.push(passwordCheckPassedCol);
        this.cols.push(passwordCheckPassedCol);
        this.selectedColumns.push(passwordCheckPassedCol);
      }

      this.selectedPasswordCount++;
      this.doCheckPasswordStrength(passwordPolicy);
    }
    else {
      this.loader.hide();
      this.checkPasswordModal.close();
    }
  }

  public runPasswordCheck(passwordPolicy: PasswordStrengthDataModel) {
    try {

      this.selectedPasswordCount = 0;

      if (this.passwordList.length == 0) {
        this.toastr.error(this.translate.instant('langNoPasswordFound'));
        this.checkPasswordModal.close();
      }
      else {
        this.loader.show();
        this.doCheckPasswordStrength(passwordPolicy);
      }
    }
    catch (error) {
      this.loader.hide();
      this.checkPasswordModal.close();
    } finally {

    }
  }

  onColumnReorder(event: any) {
    const orderedColumns = event.columns;
    // Update order property in columns
    for (let order = 0; order < orderedColumns.length; order++) {
      const element = orderedColumns[order];
      element.order = order + 1;
    }

    // Save into database
    this.selectedColumns = orderedColumns;
    this.saveColumns(ColumnTypesEnum.Password, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  /**
   * Callback called when password filtering types is changed.
   * 
   * @param event is the object associated with this event
   */
  onChangePasswordTypes(event) {
    try {
      if (this.selectedPasswordTypes.length > 0) {
        this.filteredPasswordList = this.passwordList.filter(p => this.selectedPasswordTypes.includes(p.itemType));
        this.updateFilterForPasswordList(this.selectedPasswordTypes.join(', '));
      }
      else {
        this.filteredPasswordList = [...this.passwordList];
        this.updateFilterForPasswordList();
      }
      this.paginatedPasswordList = this.filteredPasswordList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredPasswordList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "showPassword") {
      if (response) {
        this.userInfo.password = response["Password"];
        this.addEditPasswordModal.show(this.userInfo, this.userInfo.val);
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
      }
    }
    else if (this.TwoFAcallBackType == "copy2faCode") {
      if (response.Success) {
        try {
          var message = response.Message;
          var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
          if (message.Error || message.ERROR)
            this.toastr.error(message.Error || message.ERROR);
          else {
            this.utilities.copyToClipboard(message.OTP);
            var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
            this.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.error(e);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
      else {
        var message = response.Message;
        if (message.Error || message.ERROR) {
          this.toastr.error(message.Error || message.ERROR);
        }
        else if (typeof response.Message === 'string') {
          this.toastr.error(response.Message);
        }
        else {
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
    }
  }

  checkPasswordPwned() {
    if (!this.isShowAll) {
      return Swal.fire({
        title: this.translate.instant('langShowAllPasswordWarning'),
        showCancelButton: true,
      }).then((result) => {
        if (result.isConfirmed) {
          this.isShowPwnedResult = true;
          this.isShowAll = !this.isShowAll;
          this.setColumns(['options']);
          this.getPasswordList(true);
        }
      })
    }
    else {
      this.isShowPwnedResult = true;
      this.selectedPasswordPwnedCount = 0;
      this.selectedUsernamePwnedCount = 0;
      this.checkHaveIBeenPawned();
      this.checkHaveIBeenPawnedUserName();
    }
  }

  checkHaveIBeenPawnedUserName() {
    var self = this;
    if (self.selectedUsernamePwnedCount < self.passwordList.length) {
      const item = self.passwordList[self.selectedUsernamePwnedCount];

      if (item.IsUserNamePwned == null || item.IsUserNamePwned != "PWNED") {

        item.PwnedStatusUserName = "STARTED";
        self.updatePagingItem(item);

        if (item.userName == '') {
          item.IsUserNamePwned = "NO";
          item.PwnedStatusUserName = "NO";
          item.PwnedStatusUserNameError = "NO";
          self.selectedUsernamePwnedCount++;
          self.checkHaveIBeenPawnedUserName();
          self.updatePagingItem(item);
        }
        else {
          self.passwordsService.checkUsernamePwned(item.itemType, item.itemID, item.credentialID, item.credentialType, item.userName).subscribe(response => {

            item.IsUserNamePwned = response.Message;
            item.PwnedStatusUserNameError = response.Message;

            if (response.Status === true) {
              item.PwnedStatusUserName = response.Message;
            }
            else {
              item.PwnedStatusUserName = "ERROR";
            }

            self.updatePagingItem(item);
            self.selectedUsernamePwnedCount++;
            self.checkHaveIBeenPawnedUserName();

          }, error => {
            item.IsUserNamePwned = "ERROR";
            item.PwnedStatusUserNameError = "ERROR";
            item.PwnedStatusUserName = "ERROR";
            self.updatePagingItem(item);
            self.selectedUsernamePwnedCount++;
            self.checkHaveIBeenPawnedUserName();

          });
        }
      }
      else {
        self.selectedUsernamePwnedCount++;
        self.checkHaveIBeenPawnedUserName();
      }
    }
    else {
      self.selectedUsernamePwnedCount = 0;
    }
  }

  checkHaveIBeenPawned() {
    var self = this;
    if (self.selectedPasswordPwnedCount < self.passwordList.length) {
      const item = self.passwordList[self.selectedPasswordPwnedCount]


      if (item.IsPasswordPwned == null) {
        item.PwnedStatus = "STARTED";

        self.updatePagingItem(item);
        if (item.passowrd == '') {
          item.IsPasswordPwned = false;
          item.PwnedStatus = "COMPLETED";
          self.updatePagingItem(item);
          //self.helpers.parseUsernamePasswordPwned(item);
          self.selectedPasswordPwnedCount++;
          self.checkHaveIBeenPawned();
        }
        else {
          self.passwordsService.checkPasswordPwned(item.itemType, item.itemID, item.credentialID, item.credentialType, item.password).subscribe(response => {

            if (response.Status === true) {
              item.IsPasswordPwned = response.Pwned;
              if (response.Pwned === false)
                item.PwnedStatus = "COMPLETED";
              else
                item.PwnedStatus = "ERROR";
            }
            else
              item.PwnedStatus = response.Message;

            self.updatePagingItem(item);
            self.selectedPasswordPwnedCount++;
            //self.helpers.parseUsernamePasswordPwned(item);
            self.checkHaveIBeenPawned();
          }, error => {
            item.IsPasswordPwned = false;
            item.PwnedStatus = "ERROR";
            self.updatePagingItem(item);
            self.selectedPasswordPwnedCount++;
            self.checkHaveIBeenPawned();

          });


        }
      }
      else {
        self.updatePagingItem(item);
        self.selectedPasswordPwnedCount++;
        self.checkHaveIBeenPawned();
      }
    }
    else {
      self.selectedPasswordPwnedCount = 0;
    }
  }


  compareModifiedDateAsc(a, b) {
    // nulls sort after anything else
    if (a.modified == undefined || a.modified == null || a.modified === "") {
      return -1;
    }
    else if (b.modified == undefined || b.modified == null || b.modified === "") {
      return 1;
    }
    else {
      let aDate = new Date(a.modified);
      let bDate = new Date(b.modified);
      return aDate.getTime() - bDate.getTime()
    }
  }


  compareModifiedDateDesc(a, b) {
    if (a.modified == undefined || a.modified == null || a.modified === "") {
      return 1;
    }
    else if (b.modified == undefined || b.modified == null || b.modified === "") {
      return -1;
    }
    else {
      let aDate = new Date(a.modified);
      let bDate = new Date(b.modified);
      return bDate.getTime() - aDate.getTime()
    }
  }

  showOnlyPwned() {
    this.showOnlyPwnedCredentials = !this.showOnlyPwnedCredentials;
    this.getPasswordList();
  }

  updatePagingItem(item) {
    var index = this.paginatedPasswordList.findIndex((p) => p.itemID === item.ItemID && p.credentialID === item.credentialID);

    if (index >= 0) {
      this.paginatedPasswordList[index] = JSON.parse(JSON.stringify(item));
    }
    
  }
  onFilter(event, dt) {
    try {
      this.filteredPasswordList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.passwordList,'password');
      this.paginatedPasswordList = this.filteredPasswordList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredPasswordList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  generateOTP(credentialID) {
    this.loader.show();
    this.sharedService.getAdditionalCredentialOTP(credentialID)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Success) {
            try {
              var message = response.Message;
              var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
              if (message.Error || message.ERROR)
                this.toastr.error(message.Error || message.ERROR);
              else {
                this.utilities.copyToClipboard(message.OTP);
                var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
                this.toastr.success(copyCodeMessage, null, {
                  enableHtml: true
                });
              }
            }
            catch (e) {
              console.error(e);
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
          else {
            var message = response.Message;
            if (message.Error || message.ERROR) {
              this.toastr.error(message.Error || message.ERROR);
            }
            else if (typeof response.Message === 'string') {
              this.toastr.error(response.Message);
            }
            else {
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
        }
      },
        (err) => {
          this.loader.hide();
          console.error(err);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      );
  }

  get2faRecoveryCodes(record: any) {
    this.loader.show();

    if (record.credentialType.includes('LocalPassword -') && record.is_2fa_qr_recovery_codes_available == true) {
      this.sharedService.getAdditionalCredentialTwoFARecoveryCodes(record.credentialID)
        .subscribe(response => {
          if (response) {
            if (response.Success) {
              Swal.fire({
                icon: 'info',
                title: this.translate.instant('lang2faRecoveryCodes'),
                html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
                confirmButtonText: 'Ok',
                showCancelButton: false,
              });
              this.loader.hide();
            }
            else {
              this.toastr.error(response.Message);
              this.loader.hide();
            }
          }
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    } else {
      this.sharedService.getTwoFARecoveryCodes(record.itemID, record.itemType)
        .subscribe(response => {
          if (response) {
            if (response.Success) {
              Swal.fire({
                icon: 'info',
                title: this.translate.instant('lang2faRecoveryCodes'),
                html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
                confirmButtonText: 'Ok',
                showCancelButton: false,
              });
              this.loader.hide();
            }
            else {
              this.toastr.error(response.Message);
              this.loader.hide();
            }
          }
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    }
  }

  onChangePasswordColumns(selectedColumns) {
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.toastr.warning(this.translate.instant('langUsernameColumnDisplayPolicy'));
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else
      this.reorderColumns(selectedColumns);
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  updateFilterForPasswordList(filterValue = '') {
    const user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const data = {
      Data: {
        Value: filterValue
      }
    };
    this.sharedService.updateSetting('PasswordListFilter-' + user.username, data).subscribe(response => {
    }, error => {
      console.log('Error: ', error);
    });
  }

  getFilterForPasswordList() {
      const user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.sharedService.getSetting('PasswordListFilter-' + user.username).subscribe(resSetting => {
        if (resSetting && resSetting.length >= 0 && resSetting[0].JSONData!='') {
          this.selectedPasswordTypes = resSetting[0].JSONData.split(', ');
        }
      }, error => {
        console.log('Error: ', error);
      });
    }
}
