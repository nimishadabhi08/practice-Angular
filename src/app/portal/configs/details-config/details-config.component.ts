import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigsService } from './../configs.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { interval, Subscription, throwError } from 'rxjs';
import { KEYS } from '../../../services/keys';
import { AddEditConfigModal } from '../add-edit-config/add-edit-config.component';
import { AppConfig } from '../../../app.config';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap, takeUntil } from 'rxjs/operators';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';
import Swal from 'sweetalert2';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';

declare let moment: any;

@Component({
  selector: 'details-config',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-config.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsConfigModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'config-edit';
  @ViewChild('detailsConfigModal') public detailsConfigModal: ModalDirective;
  @ViewChild('addEditConfigModal') addEditConfigModal: AddEditConfigModal;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  ConfigID = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  interactionCount: number = 0;
  services: any;
  logs: any;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];
  agreementRelations: any[] = [];
  configObjectRelations: any[] = [];
  contactRelation: any[] = [];
  facilityRelation: any[] = [];
  ipNetworkRelation: any[] = [];
  kbRelation: any[] = [];
  deviceRelation: any[] = [];
  documentRelation: any[] = [];
  siteRelation: any[] = [];
  cabinetRelation: any[] = [];
  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    // matcher: true,
    // allowClear: true,
    // multiple: true,
    // closeOnSelect: false,
    openOnEnter: true,
    // tslint:disable-next-line: no-shadowed-variable
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
    // data: [{ id: 0, text: 'story' }, { id: 1, text: 'bug' }, { id: 2, text: 'task' }]
  };
  current_user: any;
  errorMessage: string;
  isError: boolean = false;
  configObject: any;
  configObjectValue: any;
  templateTabs: any;
  options: any[] = [];
  showRevisedText: boolean = false;
  revisedText: any;
  folderValue: any;
  showDiv: boolean = true;
  credentialValue: any;
  public changeInfo: ChangeInfo;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: number;
  showRevision: boolean = false;
  notes: any;
  private readonly baseURL = this._config.config.rootURL;
  relatedForms: any;
  objectKeys = Object.keys;
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  dateFormatForMoment: string;
  accessDeniedResponse: any = null;
  activeTabId: any;
 activeTabName: any;
  showUsername: boolean = false;
  showPassword: boolean = false;
  PasswordSpelling: any;
  UserSpelling: any;
  spellUserName: boolean = false;
  spellUserPassword: boolean = false;
  is_2fa_qr_code_available: boolean = false;
  _2FACode: string;
  showOTP: boolean = false;
  TwoFAcallBackType: string = "";
  twoFARecoveryCodes: any;
  userAgent: boolean;
  timeLeft: number = 30;
  interval;
  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected configsService: ConfigsService,
    private _config: AppConfig,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    private loader: LoaderService,
    private translate: TranslateService,
    private ngZone: NgZone,
    private modals: ModalsService
  ) {
    super(injector);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    this.userAgent = isSafari;
    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.ConfigID = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.loader.show();
      this.getDateTimeFormat();
      this.getConfig();
    });



    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  ngOnInit(): void {
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Configuration') {
      this.getConfig();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  async getConfig(val?) {
    try {
      const configResponse = await this.configsService.getConfig(+this.ConfigID, this.ClientID, 'View').toPromise();
      this.handleConfigResponse(configResponse);

      const dropdown = await this.getDropdown(this.ClientID, configResponse, this.ConfigID, 'ConfigObject');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.configObject && this.configObject.hasOwnProperty('InOut')) {
        if (this.configObject.InOut === null || this.configObject.InOut === undefined || this.configObject.InOut === true) {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkOut'),
            ItemIcon: 'fa fa-toggle-off',
            ItemValue: OptionValues.MarkOut,
          });
        }
        else {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkIn'),
            ItemIcon: 'fa fa-toggle-on',
            ItemValue: OptionValues.MarkIn,
          });
        }
      }

      this.handleDropdownResponse(dropdown);
      this.checkNoteBit();
      if (val)
        this.resetTabs();

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingConfigError'));

      this.router.navigate(['app/configurations']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.configObject) {
      if (this.configObject.notebit || this.configObject.NoteBit && this.shouldDisplayNoteBitWarning('configValue', this.ConfigID)) {
        this.displayNoteBitWarning();
      }
    }
  }


  handleConfigResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      } else {
        this.isError = false;
        this.configObject = response;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        this.configObject.Expires = this.configObject.Expires ? this.dateConversion(this.configObject.Expires) : '';
        this.configObject.CINotes = this.configObject.CINotes == 'null' ? '' : this.configObject.CINotes;
        this.configObject.InstallDate = this.configObject.InstallDate ? this.dateConversion(this.configObject.InstallDate) : '';
        this.configObjectValue = response;

        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.clientname).subscribe(res => {
            this.refreshCompanyName.emit();
          });
        }
        this.is_2fa_qr_code_available = this.configObject.is_2fa_qr_code_available;
        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.configObject.Tabs) {
          this.configObject.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.templateTabs = this.configObject.Tabs.filter(x => x.TabType === 'Templates');
          this.configObject.Tabs = this.configObject.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.configObject.Changes) {
            this.configObject.Tabs.push({ Count: this.configObject.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.configObject.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.configObject.Tabs = this.configObject.Tabs.filter((tab) => tab.TabName != 'Changes');

        }
        this.sharedService.setTitle(response.HTMLTitle);
        this.helpers.handleInOutResponse(response);

        this.objectsToBreadcrumb = parseBreadcrumbObjects(response);

        this.CheckPasswordAccess(response, this.current_user);
      }
    }
  }

  resetRelations() {
    this.relationshipInfo = [];
    this.relationshipInfo = [];
    this.accountRelations = [];
    this.companyRelations = [];
    this.agreementRelations = [];
    this.configObjectRelations = [];
    this.contactRelation = [];
    this.facilityRelation = [];
    this.ipNetworkRelation = [];
    this.kbRelation = [];
    this.deviceRelation = [];
    this.documentRelation = [];
    this.siteRelation = [];
    this.cabinetRelation = [];
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;

      });
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  editModal(template) {
    const record = {
      configID: this.configObject.ConfigObjectID,
      clientID: this.configObject.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditConfigModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('configValue', this.ConfigID,this.configObject.CINotes);
    this.isConfirmation = true;
    this.confirmationMessage = this.configObject['CINotes'];
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.configObject.notename;
    this.showUpOnceADay = "Config Popup is displayed once per day";
    this.noteDate = this.configObject.notedate;
  }

  deleteAccount(configObject) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + configObject.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Config';
    this.confirmationId = configObject.ConfigObjectID;
    this.confirmationType = 'ConfigObject';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'ConfigObject': this.confirmDeleteAccount(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.ConfigID, this.ClientID, 'ConfigObject').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langConfigDeletedSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langConfigDeletedSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langdeletingConfigError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langdeletingConfigError'));
        this.closeConfirmation();
      });
    } else {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  add() {
  }

  edit() {
  }

  getRevisions() {
    this.configsService.getRevisions(this.ClientID, this.ConfigID, 'note')
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
        }
      }, error => {
        console.log(error);
      });
  }

  getImgRevisions() {
    this.configsService.getRevisions(this.ClientID, this.ConfigID, 'image')
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
        }
      }, error => {
        console.log(error);
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(
      this.ConfigID, this.ClientID, 'ConfigObject').subscribe(response => {
        response.Folders = response.Folders.filter(x => !x.Deleted);
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  expandAll() {
    this.showDiv = !this.showDiv;
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.ConfigID, 'ConfigObject', this.ClientID).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionsCount;
          this.interactions = response.Interactions;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getServices(tab: any) {
    this.loader.show();
    this.configsService.getServices(this.ConfigID.toString()).subscribe(response => {
      if (response) {
        this.services = response.Services;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getLogs(tab: any) {
    this.loader.show();
    this.configsService.getLogs(this.ConfigID, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.ConfigID, this.ClientID, 'ConfigObject').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        if (this.relationshipInfo) {
          this.accountRelations = this.relationshipInfo.filter(x => x.ItemType == 'Account');
          this.companyRelations = this.relationshipInfo.filter(x => x.ItemType == 'Company');
          this.agreementRelations = this.relationshipInfo.filter(x => x.ItemType == 'Agreement');
          this.configObjectRelations = this.relationshipInfo.filter(x => x.ItemType == 'ConfigObject');
          this.contactRelation = this.relationshipInfo.filter(x => x.ItemType == 'Contact');
          this.facilityRelation = this.relationshipInfo.filter(x => x.ItemType == 'Facility');
          this.ipNetworkRelation = this.relationshipInfo.filter(x => x.ItemType == 'IPNetwork');
          this.kbRelation = this.relationshipInfo.filter(x => x.ItemType == 'KB');
          this.deviceRelation = this.relationshipInfo.filter(x => x.ItemType == 'Device');
          this.documentRelation = this.relationshipInfo.filter(x => x.ItemType == 'Document');
          this.siteRelation = this.relationshipInfo.filter(x => x.ItemType == 'Site');
          this.cabinetRelation = this.relationshipInfo.filter(x => x.ItemType == 'Cabinet');
        }
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.ConfigID, 'ConfigObject', this.ClientID).subscribe(response => {
        this.credentialValue = response;
        if (this.credentialValue['LocalCredentials'].length > 10) {
          this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
            return [item.Type];
          });
        }
        if (tab)
            this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  checkHaveIBeenPawned(credentials) {
    this.sharedService.getUsername(credentials.credentialID, credentials.credentialType, this.ClientID)
      .subscribe(response => {
        // tslint:disable-next-line: no-shadowed-variable
        this.sharedService.getPassword(credentials.credentialID, credentials.credentialType, this.ClientID).subscribe(response => {
          // tslint:disable-next-line: no-shadowed-variable
          this.configsService.checkHaveIBeenPawned(response.PasswordEncrypted).subscribe(response => {
            this.loader.hide();
          }, error => {
            if (error.error) {
              if (error.error.text) {
                const password = error.error.text;
                // tslint:disable-next-line: no-shadowed-variable
                this.configsService.pawnedPassword(password.substring(0, 5)).subscribe(response => {
                  this.loader.hide();
                  // tslint:disable-next-line: no-shadowed-variable
                }, error => {
                  if (error.error) {
                    if (error.error.text) {
                      const pwndList = error.error.text.split('\n');
                      const pwndLen = pwndList.length;
                      let pwnfPwd = '';
                      let pwnd = false;
                      for (let idx = 0; idx < pwndLen; idx++) {
                        pwnfPwd = password.substr(0, 5) + pwndList[idx].split(':')[0];
                        if (pwnfPwd.toLowerCase() == password) {
                          pwnd = true;
                          break;
                        }
                      }
                      if (pwnd) {
                        this.toastr.error(this.translate.instant('langChooseDifferentPassword'));
                      } else {
                        this.toastr.success(this.translate.instant('langPasswordNotCompromised'));
                      }
                    }
                  }
                  this.loader.hide();
                });
              }
            }
          });
        }, error => {
          console.log('error', error);
          this.loader.hide();
        });
      }, error => {
        console.log('error', error);
        this.loader.hide();
      });
  }

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.ConfigID, this.ClientID, 'ConfigObject').subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  templateTab(tab) {
    this.activeTabId = tab.TabID;
    this.activeTabName = tab.TabName;
  }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('ConfigObject', this.configObject.ConfigObjectID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  setFolderTab(tab: 'list' | 'gallery') {
    this.activeFolderTab = tab;
  }

  fetchFolderGallery(folder) {
    if (!folder.gallery) {
      this.loader.show();
      this.sharedService.getFolderGallery(folder.ItemID, this.ClientID, folder.ItemType, folder.FolderID).subscribe(res => {
        if (res.files) {
          folder.gallery = res.files;
          this.loader.hide();
        }
      });
    }
  }

  public navigateToO365Event(link: string) {
    this.loader.show();
    this.sharedService.getO365Link(link).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === true && response.link) {
        window.open(response.link, '_blank');
      } else {
        if (response.hasOwnProperty("Message"))
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      throw error;
    });
  }

  public accessList(object, option) {
    switch (option.option) {
      case 'Turn Subscription on!':
        this.switchSubscription(object, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(object, option);
        return;
      case 'Copy Configuration':
        this.copyObject(ObjectType.Configuration, object.ConfigObjectID, this.ClientID);
        return;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(object)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.configObject.InOut === null || this.configObject.InOut === undefined || this.configObject.InOut === true ? false : true,
        id: this.configObject.ConfigObjectID,
        clientID: this.configObject.ClientID,
      });
    }
  }

  public async printPDF(event?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.configsService.printPdf([{ ConfigID: this.ConfigID, ClientID: this.ClientID }], event).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhilePrintingConfig'));
      this.loader.hide();
      throw error;
    });
  }

  private copyObject(objectType: ObjectType, objectId: number, clientId: number) {
    this.sharedService.copyObject(objectType, objectId, clientId).subscribe(response => {
      if (response.Success === false) this.toastr.error(response.Message);
      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.router.navigate([`app/configurations/${this.ClientID}/${response.ConfigObjectID}`]);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCopyingObjectError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.ConfigObjectID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.ConfigID, 'ConfigObject');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Credentials' && this.shouldLoadTab(tab.TabName))
      this.getCredentials(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Services' && this.shouldLoadTab(tab.TabName)) {
      this.getServices(tab);
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName))
      this.getLogs(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.ConfigID, this.ClientID, "ConfigObject");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
  }

  showDiagram() {
    this.relationShipDiagram.show(this.ConfigID, "ConfigObject", this.configObject.HTMLTitle);
  }


  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.configObject.CINotes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }
  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'ConfigObject');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.configObject.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.configObject.AlertActive = response.AlertActive;
    const option = this.configObject.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
    if (response.inOut === null || response.inOut === undefined || response.inOut === true) {
      option.ItemName = this.translate.instant('langMarkOut');
      option.ItemIcon = 'fa fa-toggle-off';
      option.ItemValue = OptionValues.MarkOut;
    }
    else {
      option.ItemName = this.translate.instant('langMarkIn');
      option.ItemIcon = 'fa fa-toggle-on';
      option.ItemValue = OptionValues.MarkIn;
    }
    this.handleDropdownResponse(this.configObject.ObjectOptions);
  }

  pwdChangeList() {
    const obj = {
      type: 'ConfigObject',
      itemID: this.ConfigID,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  getIcon(record) {
    if (record) {
      let icon = record.itemImage || record.img;
      if (icon) {
        if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
          return this.getIconFAS(icon);
        } else {
          return "fas " + this.getIconFAS(icon);
        }
      }
    }

    return "";
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  gotTo(type, id) {
    return [`/app/${type}/${this.ClientID}/${id}`];
  }


  toogleClickEvent(template) {
    this.editModal(template);
  }

  displayUser() {
    this.sharedService.getUsername(this.configObject.credentialID, this.configObject.credentialType)
      .subscribe(response => {
        if (response) {
          this.configObject.UserName = response.UserName;
          this.showUsername = !this.showUsername;
          this.spellUserName = false;

          if (this.configObject.CredentialSharing !== true) {
            setTimeout(() => {
              this.utilities.preventCopyOn('.prevent-copy');
            }, 100);
          }
        }
      });
  }

  copyConfigUserName() {
    this.sharedService.getUsername(this.configObject.credentialID, this.configObject.credentialType)
      .subscribe(response => {
        if (response) {
          this.copyToClipboard(response.UserName);
          this.toastr.success(this.translate.instant('langUsernameCopied'));
        }
      });
  }

  copyToClipboard(value: string) {
    const copiedBox = document.createElement('textarea');
    copiedBox.style.position = 'fixed';
    copiedBox.style.left = '0';
    copiedBox.style.top = '0';
    copiedBox.style.opacity = '0';
    copiedBox.value = value;
    document.body.appendChild(copiedBox);
    copiedBox.focus();
    copiedBox.select();
    document.execCommand('copy');
    document.body.removeChild(copiedBox);
  }


  displayPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.configObject.credentialID, this.configObject.credentialType)
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.TwoFAcallBackType = "displayPassword";
                    this.duoAuthModal.show(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          this.configObject.UserPassword = responsePassword["Password"];
                          this.showPassword = !this.showPassword;
                          this.spellUserPassword = false;

                          if (this.configObject.CredentialSharing !== true) {
                            setTimeout(() => {
                              this.utilities.preventCopyOn('.prevent-copy');
                            }, 100);
                          }

                          this.loader.hide();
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
                this.configObject.UserPassword = response.Password;
                this.showPassword = !this.showPassword;
                this.spellUserPassword = false;

                if (this.configObject.CredentialSharing !== true) {
                  setTimeout(() => {
                    this.utilities.preventCopyOn('.prevent-copy');
                  }, 100);
                }
              }
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);

        this.loader.hide();
      }
    );
  }

  copyUserPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.configObject.credentialID, this.configObject.credentialType)
          .subscribe(response => {
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "copyUserPassword";
                  this.duoAuthModal.show(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        this.copyToClipboard(responsePassword["Password"]);
                        this.toastr.success(this.translate.instant('langPasswordCopied'));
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
              this.copyToClipboard(response.Password);
              this.toastr.success(this.translate.instant('langPasswordCopied'));
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );

  }

  spellUser() {
    this.sharedService.getUsername(this.configObject.credentialID, this.configObject.credentialType)
      .subscribe(response => {
        if (response) {
          this.configsService.spellPassword(this.configObject.ClientID, response.UserNameEncrypted)
            // tslint:disable-next-line: no-shadowed-variable
            .subscribe(response => {
              if (response) {
                this.UserSpelling = response;
                this.spellUserName = !this.spellUserName;
                this.showUsername = false;
              }
            });
        }
      });
  }

  spellPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.configObject.credentialID, this.configObject.credentialType)
          .subscribe(response => {
            var self = this;

            var doSpellPassword = function (response) {
              self.configsService.spellPassword(self.configObject.ClientID, response.PasswordEncrypted)
                // tslint:disable-next-line: no-shadowed-variable
                .subscribe(response => {
                  if (response) {
                    self.PasswordSpelling = response;
                    self.spellUserPassword = !self.spellUserPassword;
                    self.showPassword = false;
                  }
                  self.loader.hide();
                });
            }

            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "spellPassword";
                  this.duoAuthModal.show(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(this.configObject.credentialID, this.configObject.credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        doSpellPassword(responsePassword);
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
              doSpellPassword(response);
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );

  }


  shareCredential(credential?) {
    this.shareCredentialModal.show('', this.configObject.ObjectID, "ConfigObject", credential);
  }


  copyConfigObject2FACode() {
    this.loader.show();

    var self = this;

    var dohandleResponse = function (response) {
      if (response.Success) {
        try {
          var message = response.Message;
          if (message.Error)
            self.toastr.error(message.Error);
          else {
            var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            var copyCodeMessage = self.translate.instant('langCopy2faCodeSuccess') + ' ' + self.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + self.translate.instant('langSeconds');
            self.copyToClipboard(message.OTP);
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
          console.log(e);
          self.toastr.error(self.translate.instant('langErrorInOTPGenerate'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            self.toastr.error(parsedMessage.ERROR)
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            self.toastr.error(response.Message);
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }

    this.sharedService.getOTP(this.ClientID, "ConfigObject", this.configObject.ObjectID)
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
                this.TwoFAcallBackType = "copyConfiguration2FACode";
                this.duoAuthModal.show(this.ConfigID, "ConfigObject", null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(this.ConfigID, "ConfigObject", null, response["2FAType"], true).then(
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

  get2faRecoveryCodes() {
    this.loader.show();
    this.configsService.getTwoFARecoveryCodes(this.configObject.ObjectID).subscribe(response => {
      if (response) {
        if (response.Success) {
          this.twoFARecoveryCodes = response.Message;
          this.showOTP = false;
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


  promptCredentialAccessReason() {

    var self = this;
    var promise = new Promise((resolve, reject) => {
      if (this.current_user.Prompt == "1") {
        this.modals = new ModalsService();
        this.modals.enqueue({
          title: 'Specify why you need this password.',
          input: 'text',
          inputAttributes: {
            autocapitalize: 'off'
          },
          showCancelButton: false,
          confirmButtonText: 'Submit',
          showLoaderOnConfirm: true,
          preConfirm: (reason) => {
            return new Promise(function (resolve, reject) {
              if (reason) {
                self.sharedService.submitPasswordAccessReason(reason, self.ConfigID, 'ConfigObject')
                  .subscribe(response => {
                    if (response.Save == 'Success') {
                      resolve(true);
                    } else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else
                reject("Please input reason");
            }).catch(error => {
              Swal.showValidationMessage(error)
            });
          },
          allowOutsideClick: () => !Swal.isLoading()
        }, DefaultPriorities.ACCESS_PASSWORD_REASON).subscribe(({ result }) => {
          if (result.isConfirmed) {
            resolve(result.value);
          }
          else
            reject("");
        });
      }
      else
        resolve(true);
    })

    return promise;

  }

  startOTPExpireTimer() {
    this.interval = interval(1000).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(() => {
      if (this.timeLeft > 1) {
        this.timeLeft--;
      } else {
        this.generateOTP();
      }
    });
  }

  stopOTPExpireTimer() {
    if (this.interval) {
      this.interval.unsubscribe();
    }
  }


  public async generateOTP() {
    this._2FACode = "";
    //this.showOTP = false;
    this.stopOTPExpireTimer();
    this.loader.show();

    var self = this;

    var dohandleResponse = function (response) {
      if (response.Success) {
        try {
          const message = response.Message;
          if (message.Error)
            self.toastr.error(message.Error);
          else {
            // Modified formula to obtain the time left, according to the changes in the message structure
            // Counter: is the current time provided in the message
            // ExpiresIn: a little bit confusing, it provides the time it was previously updated
            // Formula is as next: 30 seconds - (current time - previous update time)
            self.timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            self.startOTPExpireTimer();
            self.showOTP = true;
            self._2FACode = message.OTP;
            self.configObject.TwoFactorCode = message.OTP;
            self.twoFARecoveryCodes = '';
          }
        }
        catch (e) {
          console.log(e);
          self.toastr.error(self.translate.instant('langGenerateOtpError'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            self.toastr.error(parsedMessage.ERROR)
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            self.toastr.error(response.Message);
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }

    this.sharedService.getOTP(this.ClientID, "ConfigObject", this.configObject.ObjectID)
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
                this.TwoFAcallBackType = "generateOTP";
                this.duoAuthModal.show(this.configObject.ObjectID, "ConfigObject", null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(this.configObject.ObjectID, "ConfigObject", null, response["2FAType"], true).then(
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
