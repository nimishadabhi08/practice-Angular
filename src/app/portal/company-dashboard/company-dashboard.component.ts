import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, Injector, OnDestroy, AfterViewChecked, HostListener, NgZone } from '@angular/core';
import { Subscription, throwError } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { KEYS } from '../../services/keys';
import { CompanyDashboardService } from './company-dashboard.service';
import { AddEditCompanyModal } from './add-edit-company/add-edit-company.component';
import { Utilities } from './../../services/utilities';
import { HistoryModelComponent } from '../../dashboard/history-model/history-model.component';
import { DeleteObjectModalComponent } from '../../shared/delete-object/delete-object.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { takeUntil, concatMap, finalize, take } from 'rxjs/operators';
import { PortalDetailsBase } from '../base-classes/portal-details-base';
import { DateFormatService } from '../../services/date-format.service';
import { IframeModalomponent } from '../../shared/iframe-modal/iframe-modal.component';
import { SwitchSubscription } from '../../shared/models/switch-subscription.model';
import { CriticalObjectsService } from '../../services/critical-objects.service';
import { CriticalObjectsComponent } from '../../shared/critical-objects/critical-objects.component';
import { Title } from '@angular/platform-browser';
import { CopyCompanyComponent } from './copy-company/copy-company.component';
import { SynopsisSelection } from '../../shared/models/synopsis-selection.model';
import { SynopsisSelectorComponent } from '../../shared/synopsis-selector/synopsis-selector.component';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { CompanyAgentsModal } from './company-agents/company-agents.component';
import { ChangeInfo } from '../../shared/models/change-info.model';
import { ImportType } from '../../layout/portal-import-modal/models/import-type';
import { TranslateService } from '@ngx-translate/core';
import { ScoreboardItem } from '../admin-settings/site-settings/scoreboards/models/scoreboard-response.model';
import { RelationshipDiagramComponent } from '../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../components/loader/loader.service';
import { Store } from '@ngrx/store';
import { setCurrentCompany } from '../../core/store/actions/companies.actions';
import { GlobalConstants } from '../../core/helpers/global-constants';

import { Helpers } from '../../core/helpers/customHelpers';
import { OptionValues } from '../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../shared/models/mark-in-out.model';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { PassportalIntegration } from './passportal-integration/passportal-integration.component';
import { ConnectwiseIntegration } from './connectwise-integration/connectwise-integration.component';
import { AutotaskComponent } from './autotask/autotask.component';
import { GuidedTour, GuidedTourService, Orientation } from 'ngx-guided-tour';
import Swal from 'sweetalert2';

declare const google: any;
declare let moment: any;



export enum Widgets {
  CO,
  UA,
  RA,
  IT,
  RL,
  PW,
  HI
}

@Component({
  selector: 'app-company',
  styleUrls: ['./../portal.style.scss'],
  templateUrl: './company-dashboard.template.html',
  encapsulation: ViewEncapsulation.None
})
export class CompanyDashboardComponent extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @Output() openPortalImport: EventEmitter<ImportType> = new EventEmitter<ImportType>();
  @ViewChild('passportalIntegrationModal', { static: true }) passportalIntegrationModal: PassportalIntegration;
  @ViewChild('connectwiseIntegrationModal', { static: true }) connectwiseIntegrationModal: ConnectwiseIntegration;
  @ViewChild('addEditCompanyModal', { static: true }) addEditCompanyModal: AddEditCompanyModal;
  @ViewChild('historyModel', { static: true }) HistoryModelComponent: HistoryModelComponent;
  @ViewChild('followUpModel', { static: true }) FollowUpModelComponent: HistoryModelComponent;
  @ViewChild('expirationModel', { static: true }) ExpirationModelComponent: HistoryModelComponent;
  @ViewChild('deleteObjectModalComponent', { static: true }) deleteObjectModalComponent: DeleteObjectModalComponent;
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('CriticalObjectsComponent') CriticalObjectsComponent: CriticalObjectsComponent;
  @ViewChild(CopyCompanyComponent, { static: true }) public copyCompanyComponent: CopyCompanyComponent;
  @ViewChild(SynopsisSelectorComponent) synopsisSelector: SynopsisSelectorComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('companyAgentsModal', { static: true }) companyAgentsModal: CompanyAgentsModal;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('autoTaskModal', { static: true }) autoTaskModal: AutotaskComponent;

  moment = moment;
  ClientID: any;
  private paramsSub: Subscription;
  current_user: any;
  isError: boolean = true;
  errorMessage: any;
  company: any;
  templateTabs: any;
  notes: any;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  isHttp: boolean = false;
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
  private readonly baseURL = this._config.config.rootURL;
  templates: any;
  isTemplateTab: boolean = false;
  templateTabId: number;
  title: string;
  zoom: number = 17;
  protected map: any;
  geocoder: any;
  locations: any[] = [];
  allSitesLocations: any[] = [];
  filteredItems: any[] = [];
  lat: number;
  lng: number;
  info: string = ' ';
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectClientId: string = '';
  criticalObjects: any;
  widgetSettings: any;
  _widgets: any = {
    CO: 3,
    UA: 3,
    RA: 3,
    IT: 2,
    RL: 3,
    PW: 2,
    HI: 3
  };
  _minimumValue: number = 3;
  _minimumPW: number = 2;
  WIDGETS = Widgets;
  synopsis: any;
  expirations: any;
  outOfService: any;
  followUp: any;
  historyUserList: any;
  dashboardTemplates: any;
  history: any;
  CurrentDate: any;
  month: any;
  year: any;
  userActivity: any;
  recentActivity: any;
  passwords: any;
  interactions: any;
  recentLogins: any;
  columns: number = 4;
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  currentCompany: any;
  recentCompanyList: any[] = [];
  accessedCompanyList: any[] = [];
  iconUrl: string;
  dateFormatForMoment: string;
  inactiveStatusIndex: number = -1;
  isSynopsis: boolean = false;
  relatedForms: any;
  scoreboard: ScoreboardItem;
  objectKeys = Object.keys;
  accessDeniedResponse: any = null;
  MinimizeCompanyGeneral: boolean;
  public changeInfo: ChangeInfo;
  groupMembers: any = null;
  loadingEngTeamMembers: boolean = false;
  showDiv: boolean = true;
  folderValue: any;
  activeTabId: any;
  mainContacts: any[] = [];


  canShowUserActivity: boolean = false;
  canShowRecentActivity: boolean = false;
  canShowPwdChanges: boolean = false;
  canShowInteractions: boolean = false;
  canShowRecentLogins: boolean = false;
  canShowTemplates: boolean = false;

  allClientLocations: any[] = [];
  fitbound: boolean = true;
  isExpand: boolean = true;
  isCollapse: boolean = false;
  configData: any;
  isChangeTab: boolean = false;
  logs: any;
  isHideUserActivity: boolean = false;
  constructor(
    injector: Injector,
    private _config: AppConfig,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected companyServices: CompanyDashboardService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    private _criticalObjectsService: CriticalObjectsService,
    private _titleService: Title,
    private translate: TranslateService,
    private loader: LoaderService,
    private store: Store,
    private helpers: Helpers,
    private ngZone: NgZone,
    private guidedTourService: GuidedTourService,
  ) {
    super(injector);

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.currentCompany = { Company: '', CompanyID: 0, UserID: 0 };
    this.MinimizeCompanyGeneral = this.current_user.MinimizeCompanyGeneral;
    const location = window.location.pathname.split("/");
    this.configData = _config;

    if (location.length) {
      this.isSynopsis = location[2] == "synopsis" ? true : false;
    }

    this.route.params.subscribe(param => {
      this.resetTabs();
      if (param['id']) {
        this.ClientID = param['id'];
        //this.currentCompanyService.setCurrentCompany(param['id']).subscribe(response => {
          this.fetchData();
       // });
      }
    });
    setTimeout(() => {
      var isTour = localStorage.getItem('Tour') ? JSON.parse(localStorage.getItem('Tour')) : null;
      if (!isTour) {
        if (this.baseURL.toLowerCase().includes("demo.itportal.com") || this.baseURL.toLowerCase().includes("demo.it-portal.com")) {
          this.tourStart();
        }
        this.sharedService.getSetting('Tour-' + this.current_user.username).subscribe(resSetting => {
          localStorage.setItem('Tour', JSON.stringify(resSetting));
          if (resSetting && resSetting.length <= 0) {
            this.tourStart();
          } else if (resSetting && resSetting.length > 0) {
            if (resSetting[0].JSONData != 'True')
              this.tourStart();
          }
        });
      }
      else {
        if (this.baseURL.toLowerCase().includes("demo.itportal.com") || this.baseURL.toLowerCase().includes("demo.it-portal.com")) {
          this.tourStart();
        }
        if (isTour && isTour.length <= 0) {
          this.tourStart();
        } else if (isTour && isTour.length > 0) {
          if (isTour[0]['JSONData'] != 'True')
            this.tourStart();
        }
      }
    }, 1000);

    const hideUserActivity = this.sharedService.hideUserActivity();
    if (hideUserActivity && (this.current_user.AccessLevel == 10 || this.current_user.AccessLevel == 0))
      this.isHideUserActivity = true;
  }

  fetchData() {
    const now = new Date();
    this.month = now.getMonth() + 1;
    this.year = now.getFullYear();
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    this.CurrentDate = mm + '/' + dd + '/' + yyyy;
    this.loader.show();
    this.clearRelationShipsData();
    this.getCompany();
    this.getDateTimeFormat();
    this.getRecentCompanyList();
  }

  async getCompany(val?) {
    try {
      const companyResponse = await this.companyServices.getCompany(this.ClientID, 'View').toPromise();
      this.handleCompanyResponse(companyResponse);
      this.currentCompanyService.setCompany(this.ClientID, companyResponse);
      // Add default variables if object is not present on response.
      const dropdown = await this.getDropdown(this.ClientID, companyResponse);

      if (this.company && this.company.hasOwnProperty('InOut')) {
        if (this.company.InOut === null || this.company.InOut === undefined || this.company.InOut === true) {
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

      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      this.handleDropdownResponse(dropdown, 'Company');

      if (this.current_user.addpermissions) {
        this.options.push({
          option: 'Copy Company',
          icon: 'far fa-copy'
        });
      }

      this.checkNoteBit();
      this.MinimizeCompanyGeneral = this.current_user.MinimizeCompanyGeneral;
      if (val)
        this.resetTabs();
    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingCompanyError'));

      this.router.navigate(['app/companies']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.company && (this.company.notebit || this.company.NoteBit) && this.shouldDisplayNoteBitWarning('company', this.ClientID)) {
      this.displayNoteBitWarning();
    }
  }

  handleCompanyResponse(response: any): any {
    if (response) {
      this.isChangeTab = false;
      if (response.AccessError) {
        this.errorMessage = response.AccessError;
      } else {
        this.company = response;

        if (this.company && this.company.Breadcrumb) {
          this.company.Breadcrumb.push({ Icon: "", Internal: true, Path: "app/companies/" + this.ClientID, Value: this.company.clientname });
        }

        if (response.AccessDenied) {
          this.isError = true;
          this.errorMessage = response.Message;
          localStorage.setItem('clientId', this.ClientID.toString());
          this.refreshCompanyName.emit();
          this.accessDeniedResponse = response;
        }
        else {

          let title = 'Synopsis';
          if (response.clientname) {
            title += ` - ${response.clientname}`;
          }

          this._titleService.setTitle(title);

          this.isError = false;
          this.currentCompany.CompanyID = this.ClientID;
          this.currentCompany.UserID = Helpers.getUserID(this.current_user);
          this.currentCompany.Company = response.clientname;
          localStorage.setItem(KEYS.CURRENT_COMPANY, JSON.stringify(this.currentCompany));
          this.widgetSettingsDashboard();
          this.addCurrentCompany();

          this.recentCompanyList = this.recentCompanyList.filter(x => x.CompanyID != this.currentCompany.CompanyID);

          this.handleAlert(response);

          if (response.clientname) {
            //localStorage.setItem('company', response.clientname);
            //localStorage.setItem('clientId', this.ClientID.toString());
            this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.clientname);
            this.sharedService.setTitle(title);
            this.refreshCompanyName.emit();
          }

          const re = new RegExp('^(http|https)://', 'i');
          const str = this.company.website;
          this.isHttp = re.test(str);

          this.company.website2 = this.company.website ? this.isHttp ? this.company.website : `//${this.company.website}` : '';
          if (this.company.ScoreBoard) {
            this.company.ScoreBoard.scoreboardPointsPercentage =
              ((this.company.ScoreBoard.ScoreboardPoints / this.company.ScoreBoard.ScoreboardTotalPossiblePoints) * 100).toFixed(0);
          }

          const generalTab = document.getElementById('tab-General-detail');
          const generalTabContent = document.getElementById('tab-General');
          if (generalTab && generalTabContent) {
            generalTab.className = 'nav-link active';
            generalTabContent.className = 'tab-pane show active';
          }

          if (this.company.Tabs) {
            //this.company.Tabs = this.company.Tabs.filter(x => x.TabName != 'Logs');

            this.company.Tabs.filter(x => {
              if (document.getElementById('tab-' + x.TabName)) {
                document.getElementById('tab-' + x.TabName).className = 'tab-pane';
              }
            });

            this.templateTabs = this.company.Tabs.filter(x => x.TabType === 'Templates');
            this.company.Tabs = this.company.Tabs.filter(x => x.TabType !== 'Templates');
            this.isSheetTab = false;
            this.isDrawTab = false;

            this.resetRelations();
            if (this.utilities.shouldDisplayRelationships(this.current_user) && this.company.Tabs.find(x => x.TabName === 'Relationships')) {
              this.getRelationShips({ TabName: 'Relationships' });
            }

            if (this.company.Changes) {
              this.company.Tabs.push({ Count: this.company.ChangeCount, TabName: "Changes", TabType: "Tab" })
            }

            const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
            if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
              this.company.Tabs = this.company.Tabs.filter((tab) => tab.TabName != 'Changes');

          }
          this.helpers.handleInOutResponse(response);
          const isScoreBoard = localStorage.getItem('isScoreBoard');
          if (isScoreBoard) {
            const interval = setInterval(() => {
              if (document.querySelector("#nav-Scoreboard")) {
                // tab-pane active show
                document.querySelector("#nav-Scoreboard").classList.add('active')
                document.querySelector("#tab-General-detail").classList.remove('active')
              }

              if (document.querySelector("#tab-Scoreboard")) {
                document.querySelector("#tab-Scoreboard").classList.add('active')
                document.querySelector("#tab-General").classList.remove('active')
              }

              if (document.querySelector("#nav-Scoreboard") && document.querySelector("#tab-Scoreboard")) {
                localStorage.removeItem('isScoreBoard')
                clearInterval(interval)
              }
            })
          }

          if (this.company.notes)
            this.company.notes = this.company.notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>");

          this.company.MainContacts.forEach((mainContact) => {
            mainContact.selectedContact = null;
            var options = mainContact.Options ? JSON.parse(mainContact.Options) : [];
            options.forEach((contact) => {
              if (contact.selected)
                mainContact.selectedContact = contact;
            })
          });

          this.mainContacts = this.company.MainContacts;
        }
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

  private getChanges(tab: any): void {
    this.loader.show();
    this.sharedService.getChanges(this.ClientID, this.ClientID, 'Company').subscribe(response => {
      this.changeInfo = response;
      this.loader.hide();
      this.saveLoadedTab(tab.TabName);
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Company', this.ClientID, this.ClientID)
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

  private getScoreboard(scoreboardId: string) {
    this.loader.show();
    this.sharedService.getRelatedScoreboard(scoreboardId).pipe(
      take(1),
    ).subscribe(response => {
      if (response) {
        this.scoreboard = response;
      }
      this.loader.hide();
    }, (err) => {
      console.error(err);
      this.loader.hide();
    })
  }

  handleAlert(response) {
    if (response['Status']) {
      const companyInactiveStatuses = localStorage.getItem('companyInactiveStatuses') ? JSON.parse(localStorage.getItem('companyInactiveStatuses')) : [];

      this.inactiveStatusIndex = companyInactiveStatuses.findIndex(x => x['InactiveStatus'] == response['Status']);
      if (this.inactiveStatusIndex > -1) {
        this.toastr.error(this.translate.instant('langCompanyStatus') + `: ${response['Status']}`, '', {
          positionClass: 'toast-top-left',
          timeOut: 5000
        })
      }
    }
  }

  ngOnInit() {

  }

  ngAfterViewChecked() {
  }

  setGeneralTabVisibility(generalTabVisible) {
    this.current_user.MinimizeCompanyGeneral = this.MinimizeCompanyGeneral = generalTabVisible;
    var minCompanyGeneralFlag = "0";
    if (generalTabVisible) {
      minCompanyGeneralFlag = "1";
    }
    else {
      minCompanyGeneralFlag = "0";
    }
    this.companyServices.setMinimizeCompanyGeneral(minCompanyGeneralFlag).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      localStorage.setItem('current_user', JSON.stringify(response));
    }, error => {
      this.toastr.error(this.translate.instant('langSettingCompanyGeneralTab'));
      throw error;
    });
  }
  setGeneralTabVisibilityFromHeader() {
    if (this.current_user.MinimizeCompanyGeneral) {
      this.setGeneralTabVisibility(false);
    }
    else {
      this.setGeneralTabVisibility(true);
    }
  }
  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  onMouseOver(title, gm) {
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');
  }

  // tslint:disable-next-line: no-shadowed-variable
  protected mapReady(map) {
    this.map = map;
  }

  mapZoom(isAllSiteMap: boolean) {
    setTimeout(() => {
      this.zoom = 20;
      if (isAllSiteMap) {
        if (this.allSitesLocations.length == 0) {
          this.zoom = 2;
        }
      }
      else {
        if (this.allClientLocations.length == 0) {
          this.zoom = 2;
        }
      }
    }, 1000);
  }

  getRevisions() {
    this.companyServices.getRevisions(this.ClientID)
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
    this.revisedText = val;
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.companyServices.getRelationShips(this.ClientID).subscribe(response => {
      if (response) {
        const sanitizedJson = this.sanitizeJSON(response);
        this.relationshipInfo = typeof response === 'string' ? JSON.parse(sanitizedJson) : response;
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
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  editModal(template) {
    const record = {
      clientID: this.ClientID,
      page: 'detail', 
      template: template
    };
    this.addEditCompanyModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage("company", this.ClientID, this.company.notes);

    this.isConfirmation = true;
    this.confirmationMessage = this.company.notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;//this.company.NotesHTML ? true : false;
    this.noteCreator = this.company.notename;
    this.showUpOnceADay = "Company Popup is displayed once per day";
    this.noteDate = this.company.notedate;
  }

  deleteCompany(company) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + company.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Company';
    this.confirmationId = this.ClientID;
    this.confirmationType = 'Company';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Company': this.confirmDeleteCompany(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteCompany(val: number) {
    if (val) {
      this.closeConfirmation();
      this.deleteObjectModalComponent.show('Company', val);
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

  getPasswordListings() {
    this.router.navigate(['/app/passwords']);
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getCompanyMap(tab: any) {
    this.canShowCompanyMap = true;
    this.loader.show();
    this.sharedService.getMaps(null, 'Client', this.ClientID).subscribe(response => {
      if (response) {
        this.allClientLocations = response.Locations;
        if (this.allClientLocations.length > 0) {
          if (this.allClientLocations[0].latitude == '0' &&
            this.allClientLocations[0].longitude == '0') {
            this.geocodeAddress(this.allClientLocations[0].address, this.allClientLocations[0].addressid, this.allClientLocations[0]);
          }
        }
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getAllSitesMap(tab: any) {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(null, 'Site', this.ClientID).subscribe(response => {
      if (response) {
        this.allSitesLocations = response.Locations;
        if (this.allSitesLocations.length > 0) {
          this.allSitesLocations.forEach((location) => {
            if (location.latitude == '0' &&
              location.longitude == '0') {
              this.geocodeAddress(location.address, location.addressid, location);
            }
          });
        }
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  geocodeAddress(address, addressID, location) {
    if (!this.geocoder) this.geocoder = new google.maps.Geocoder();
    this.geocoder.geocode({
      'address': address
    }, (results, status) => {

      if (status == 'OK') {
        // decompose the result
        if (results[0].geometry) {
          location.latitude = results[0].geometry.location.lat();
          location.longitude = results[0].geometry.location.lng();
          this.updateAddressgeocode(addressID, results[0].geometry.location, status);
        }
      } else if (status === google.maps.GeocoderStatus.OVER_QUERY_LIMIT) {
        console.log('Geocode was not successful for the following reason: ' + status);
        this.restartGeocoding();
      } else {
        console.log('Geocode was not successful for the following reason: ' + status);
        this.updateAddressgeocode(addressID, '(0,0)', status);
        this.locations.shift();
      }
    });
  }

  restartGeocoding() {
    setTimeout(() => {
      // this.getMap();
    }, 5000);
  }

  updateAddressgeocode(addressID, addressGeocode, geocodeStatus) {
    this.sharedService.updateLatLong(addressID, addressGeocode, geocodeStatus).subscribe(response => {
      if (response) {

      }
    }, error => {
      console.log('error', error);
    });
  }

  getLists(type) {
    switch (type.RID) {
      case 'AccountList':
        if (type.Count !== 0)
          this.router.navigate([`/app/accounts`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/accounts`]);
        break;
      case 'AgreementList':
        if (type.Count !== 0)
          this.router.navigate([`/app/agreements`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/agreements`]);
        break;
      case 'ConfigList':
        if (type.Count !== 0)
          this.router.navigate([`/app/configurations`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/configurations`]);
        break;
      case 'CabinetsList':
        if (type.Count !== 0)
          this.router.navigate([`/app/cabinets`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/cabinets`]);
        break;
      case 'ContactList':
        if (type.Count !== 0)
          this.router.navigate([`/app/contacts`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/contacts`]);
        break;
      case 'DeviceList':
        if (type.Count !== 0)
          this.router.navigate([`/app/devices`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/devices`]);
        break;
      case 'DocumentList':
        if (type.Count !== 0)
          this.router.navigate([`/app/documents`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/documents`]);
        break;
      case 'FacilityList':
        if (type.Count !== 0)
          this.router.navigate([`/app/facilities`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/facilities`]);
        break;
      case 'FormInstanceList':
        if (type.Count !== 0)
          this.router.navigate([`/app/forms`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/forms`]);
        break;
      case 'IPNetworkList':
        if (type.Count !== 0)
          this.router.navigate([`/app/ipnetworks`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/ipnetworks`]);
        break;
      case 'KBList':
        if (type.Count !== 0)
          this.router.navigate([`/app/kbs`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/kbs`]);
        break;
      case 'SiteList':
        if (type.Count !== 0)
          this.router.navigate([`/app/sites`], { queryParams: { Expire: 1 } });
        else
          this.router.navigate([`/app/sites`]);
        break;
    }
  }

  goToSite() {
    return ['/app/sites/' + this.ClientID + '/' + this.company.SiteID];
  }

  goToCompany() {
    return ['/app/companies/' + this.company.ParentClientID];
  }

  goToContact() {
    return ['/app/contacts/' + this.ClientID + '/' + this.company.ContactID];
  }

  widgetSettingsDashboard() {
    if (!this.isError) {
      if (this.current_user.widgetSettings) {
        try {
          const widgetSettings = typeof this.current_user.widgetSettings == 'string' ? JSON.parse(this.current_user.widgetSettings) : this.current_user.widgetSettings
          if (Object.keys(widgetSettings).length)
            this.widgetSettings = widgetSettings;
        } catch {
          this.toastr.error(this.translate.instant('langSettingWidgetError'));
        }
      }

      if (this.widgetSettings) {
        if (this.widgetSettings.outOfService)
          this.getOutOfService();
        if (this.widgetSettings.followUps && !this.isDisable('WorkHistory'))
          this.getFollowUp();
        if (this.widgetSettings.templates)
          this.canShowTemplates = true;
        if (this.widgetSettings.recentActivity)
          this.canShowRecentActivity = true;
        // if (this.widgetSettings.recentItems)
        //   this.getRecentItems();
        if (this.widgetSettings.userActivity) {
          this.canShowUserActivity = true;
        }
        // if (this.widgetSettings.scoreboard)
        //   this.getScoreboard();
        if (this.widgetSettings.interactions)
          this.canShowInteractions = true;
        if (this.widgetSettings.recentLogins)
          this.canShowRecentLogins = true
        if (this.widgetSettings.pwdChanges)
          this.canShowPwdChanges = true;
        if (this.widgetSettings.criticalObjects)
          this.getCriticalObjects();
        if (this.widgetSettings.changeHistory)
          this.getHistory();
        if (this.widgetSettings.expirations)
          this.helpers.extractExpirationData.subscribe(res => {
            this.getExpirations();
          })
        if (this.widgetSettings.synopsis)
          this.getSynopsis();
      } else {
        // this.getCriticalObjects();
        // this.getHistory();
        // this.getExpirations();
        this.getSynopsis();
      }
    }
  }


  getCriticalObjects() {
    this._criticalObjectsService.getCriticalObjects(this.ClientID)
      .subscribe(response => {
        this.criticalObjects = response;
        this._widgets.CO = this.criticalObjects.length;
      });
  }


  seeAll(widget, count) {
    this._widgets[widget] = (this._widgets[widget] === this._minimumValue && count) ? count : this._minimumValue;
  }

  getSynopsis() {
    const key = this.utilities.getSynopsisSelectorKeyByClientId(this.ClientID);
    const selection = this.storageManager.getDataObject<SynopsisSelection>(key);
    this.onselectSynopsisEvent(selection);
  }

  /**
   * Callback when a synopsis event is emitted.
   * 
   * It will set up the synopsis and can be used for saving the selection into database
   * for persistence.
   * 
   * @param selection is the selection to be saved/requested
   * @param saveToDatabase indicates if the selection should be saved into the database
   */
  public onselectSynopsisEvent(selection: SynopsisSelection, saveToDatabase = false): void {
    if (selection) {
      const key = this.utilities.getSynopsisSelectorKeyByClientId(this.ClientID);
      localStorage.setItem(key, JSON.stringify(selection));

      if (saveToDatabase) {
        this.sharedService.setSynopsisSelection(selection)
          .subscribe(response => {
            if (response && response.status != "success") {
              this.toastr.error(this.translate.instant('langSaveSynopsisSelectionSetting'), this.translate.instant('langSomethingWentWrong'));
            }
          }, (error) => {
            console.log("Error: ", error)
          });
      }
    }

    this.loader.show();
    this.sharedService.getSynopsis(selection, this.ClientID).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize((() => this.loader.hide()))
    ).subscribe(response => {
      this.synopsis = this.utilities.setUpSynopsis(response, this.columns);

      if (Object.keys(this.synopsis).length == 0)
        this.synopsis = null;

      this.synopsisSelector.close();
    }, error => {
      this.toastr.error(this.translate.instant('langGettingSynopsisError'));
      throw error;
    });
  }

  private getExpirations() {
    if (!this.isDisable('WorkHistory')) {
      this.getFollowUp();
    }
    let response = this.sharedService.getExpirationData();
    if (response?.length) {
      let param = [];
      response.map(x => {
        if (x.link) {
          param = this.getUrlParam(x.link);
          this.getlink(x);
        }
      });
      this.expirations = response;
      this.expirations.newItems = [];
      let count = 0;
      for (let row = 0; row < this.expirations.length / this.columns; row++) {
        const arr = [];
        for (let i = count; i < this.columns + count; i++) {
          arr.push(this.expirations[i]);
        }
        count += this.columns;
        this.expirations.newItems.push(arr);
      }
    }
  }

  getUrlParam(url): any[] {
    const params = [];

    try {
      url.split('&').map((val) => {
        const p = val.split('=');
        params.push({ id: p[0], value: p[1] });
      });
    } catch (ex) { }

    return params;

  }

  getlink(x) {
    switch (x.title) {
      case 'Accounts':
        // _ac = param.find(x => x.id == "AccountTypeID");
        x.link = '/app/accounts';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Agreements':
        x.link = '/app/agreements';
        // x = param.find(x => x.id == "AgreementTypeID");
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Contacts':
        // _ac = param.find(x => x.id == "ContactTypeID");
        x.link = '/app/contacts';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Configs':
        // _ac = param.find(x => x.id == "ConfigObjectTypeID");
        x.link = '/app/configurations';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Devices':
        // _ac = param.find(x => x.id == "DeviceTypeID");
        x.link = '/app/devices';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Documents':
        // _ac = param.find(x => x.id == "DocumentTypeID");
        x.link = '/app/documents';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'Lists':
        // _ac = param.find(x => x.id == "ListTypeID");
        x.link = '/app/lists';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      case 'KBs':
        // _ac = param.find(x => x.id == "ListTypeID");
        x.link = '/app/kbs';
        if (+x.typeId)
          x.link += '/' + +x.typeId;
        break;
      default: break;
    }
  }

  redirect(type, expire) {
    const Url = this.utilities.getUrl(expire);
    if (Url) {
      switch (type) {
        case 1: this.router.navigate([Url.link], { queryParams: { Expire: 1 } }); break;
        case 2: this.router.navigate([Url.link], { queryParams: { O: 1 } }); break;
        case 3: break; // Follow Ups
        case 4: break; // Templates
        case 5: this.router.navigate([Url.link], { queryParams: { New: 1 } }); break; // History
      }
    } else {
      return;
    }
  }

  private getOutOfService() {
    this.companyServices.getOutOfService(this.ClientID)
      .subscribe(response => {
        let param = [];
        response.map(x => {
          if (x.link) {
            param = this.getUrlParam(x.link);
            this.getlink(x);
          }
        });
        this.outOfService = response;
        this.outOfService.newItems = [];
        let count = 0;
        for (let row = 0; row < this.outOfService.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {
            arr.push(this.outOfService[i]);
          }
          count += this.columns;
          this.outOfService.newItems.push(arr);
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  private getFollowUp() {
    this.companyServices.getFollowUp(this.ClientID, Helpers.getUserID(this.current_user))
      .subscribe(response => {
        this.followUp = response.Items;
        this.historyUserList = response.Dropdowns[0];
        this.followUp.newItems = [];
        let count = 0;
        for (let row = 0; row < this.followUp.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {
            if (this.followUp[i]) {
              this.followUp[i].link = this.followUp[i].title.toLowerCase();
              if (this.followUp[i].link === 'ip networks')
                this.followUp[i].link = 'ipnetworks';
              else if (this.followUp[i].link === 'form instances')
                this.followUp[i].link = 'forms';
            }
            arr.push(this.followUp[i]);
          }
          count += this.columns;
          this.followUp.newItems.push(arr);
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  private getTemplates() {
    this.loader.show();
    this.companyServices.getTemplates(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        let param = [];
        response.map(x => {
          if (x.link) {
            param = this.getUrlParam(x.link);
            this.getlink(x);
          }
        });
        this.templates = response;
        this.templates.newItems = [];
        let count = 0;
        for (let row = 0; row < this.templates.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {
            arr.push(this.templates[i]);
          }
          count += this.columns;
          this.templates.newItems.push(arr);
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  getHistory() {
    this.CurrentDate = null;
    this.companyServices.getHistory(this.CurrentDate, this.ClientID)
      .subscribe(response => {
        this.history = response;
        this.history.newItems = [];
        let count = 0;
        for (let row = 0; row < this.history.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {

            if (this.history[i])
              this.history[i].link = this.history[i].title.toLowerCase();
            arr.push(this.history[i]);
          }
          count += this.columns;
          this.history.newItems.push(arr);
        }
      });
  }

  openHistory() {
    this.HistoryModelComponent.show(this.history, 'History', null);
  }
  openFollowUp() {
    this.FollowUpModelComponent.show(this.followUp, 'In Review', JSON.parse(JSON.stringify(this.historyUserList)));
  }

  getUserActivity() {
    this.loader.show();
    this.companyServices.getUserActivity(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        this.userActivity = response;
      });
  }

  getRecentActivity() {
    this.loader.show();
    this.companyServices.getRecentActivity(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        this.recentActivity = response;
      });
  }

  getChangePassword() {
    this.loader.show();
    this.companyServices.getChangePassword(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        this.passwords = response;
      });
  }

  getInteractions() {
    this.loader.show();
    this.companyServices.getInteractions(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        this.interactions = response;
      });
  }

  getRecentLogins() {
    this.loader.show();
    this.companyServices.getRecentLogins(this.ClientID)
      .subscribe(response => {
        this.loader.hide();
        this.recentLogins = response;
      });
  }

  getGeneralSynopsisLink(obj) {
    switch (obj.LinkType) {
      case 'AccountList':
        obj.link = '/app/accounts';
        break;

      case 'AgreementList':
        obj.link = '/app/agreements';
        break;

      case 'ContactList':
        obj.link = '/app/contacts';
        break;

      case 'SiteList':
        obj.link = '/app/sites';
        break;

      case 'FacilityList':
        obj.link = '/app/facilities';
        break;

      case 'IPNetworkList':
        obj.link = '/app/ipnetworks';
        break;

      case 'EstimatedUsersList':
        obj.link = '/app/contacts';
        break;

      case 'ConfigList':
        obj.link = '/app/configurations';
        break;

      case 'DeviceList':
        obj.link = '/app/devices';
        break;

      case 'DocumentList':
        obj.link = '/app/documents';
        break;

      case 'CompanyList':
        break;

      case 'CabinetList':
        obj.link = '/app/cabinets';
        break;

      default:
        break;
    }

    return obj.link;
  }

  private clearData() {
    this.relationshipInfo = [];
    this.locations = [];
    this.allSitesLocations = [];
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
  }

  getRecentCompanyList() {
    if (localStorage.getItem(KEYS.RECENT_COMPANY_LIST))
      this.accessedCompanyList = JSON.parse(localStorage.getItem(KEYS.RECENT_COMPANY_LIST));

    this.recentCompanyList = this.accessedCompanyList.filter(x => x.UserID == Helpers.getUserID(this.current_user));
  }

  addCurrentCompany() {
    this.accessedCompanyList = this.accessedCompanyList.filter(x => x.CompanyID != this.currentCompany.CompanyID || x.UserID != this.currentCompany.UserID);
    this.accessedCompanyList.push(this.currentCompany);

    if (this.accessedCompanyList.length > 10) {
      this.accessedCompanyList = this.accessedCompanyList.slice(-10);
    }

    localStorage.setItem(KEYS.RECENT_COMPANY_LIST, JSON.stringify(this.accessedCompanyList));

    //this.sharedService.updateRememberRecentCompanies(this.accessedCompanyList)
    //  .subscribe(response => {
    //    if (response.Status !== 'Success') {
    //      this.toastr.error(this.translate.instant('langSavingRecentCompanyListError'));
    //    }
    //  });
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  public removeAddress(companyId: number) {
    this.company.address1 = null;
    this.company.address2 = null;
    this.company.city = null;
  }

  accessList(company, option) {
    switch (option.option) {
      case 'Passportal Integration':
        this.passportalIntegrationModal.show(this.ClientID);
        break;
      case 'ConnectWise Integration':
        this.connectwiseIntegrationModal.show(this.ClientID, this.company.clientname, this.company.ForeignClientID,true);
        //this.iframeModal.show(this.baseURL + `/portal4/admin/integrations/?rID=ConnectwiseCustomerImportSettings&ClientID==${this.ClientID}&ForeignClientName==${this.company.clientname}`);
        break;
      case 'AutoTask Integration':
        this.autoTaskModal.show(this.ClientID, this.company.clientname, this.company.ForeignClientID);
        //this.iframeModal.show(this.baseURL + `/portal3/?ClientID=${this.ClientID}&HideMenu=1#ajax-import/?rID=AT&ClientID=${this.ClientID}&HideMenu=1&RDM=587565`);
        break;
      case 'Printable Reports':
        this.router.navigate(['app/printable-reports'], { queryParams: { clientID: this.ClientID, clientName: this.company.clientname } });
        break;
      case 'Turn Subscription on!':
        this.switchSubscription(company, option);
        break;
      case 'Turn Subscription off!':
        this.switchSubscription(company, option);
        break;
      case 'Add Facility':
        this.addFacility(company);
        break;
      case 'Download Agent':
        this.openPortalImport.emit({
          Description: '',
          Icon: 'fa fa-device',
          Title: 'Device',
          Type: 'Device'
        });
        break;
      case 'Manage Services':
        this.router.navigate(['app/manageServices/' + this.ClientID]);
        break;
      case 'Agents':
        this.companyAgentsModal.show(this.ClientID, this.currentCompany.Company);
        break;
      case 'Company Security':
        this.iframeModal.show(this.baseURL + "/" + option.itemLink);
        break;
      //default:
      //  this.iframeModal.show(this.baseURL + "/" + option.itemLink);
      //  break;

      case 'Print':
        this.printPDF();
        break;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.company.InOut === null || this.company.InOut === undefined || this.company.InOut === true ? false : true,
        id: this.company.ClientID,
        clientID: this.company.ClientID,
      });
    }
  }

  public async printPDF() {
    this.loader.show();

    this.companyServices.printReport([{ ClientID: this.ClientID }]).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
      finalize(() => {
        this.loader.hide();
      })
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingCompanyError'));
      this.loader.hide();
      throw error;
    });
  }

  addFacility(company) {
    var url = '/app/add-facility?clientID=' + this.ClientID;
    this.router.navigateByUrl(url);
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, this.ClientID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
         // return this.sharedService.getDropdownOptions(this.ClientID, null, 'Company');
         var subscriptionIndex = this.options.findIndex((option) => option.option.includes('Turn Subscription'));
          if (subscriptionIndex != -1) {
            if (status == 1) 
              this.options[subscriptionIndex].option = 'Turn Subscription off!';
            else
              this.options[subscriptionIndex].option = 'Turn Subscription on!';
            }
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  public redirectToObjectList(objectType: string, query: string) {
    const queryArr = query.split("&");
    let queryString = queryArr[queryArr.length - 1];

    if (!queryString) {
      this.toastr.error(this.translate.instant('langRedirectingError'));
      return;
    }

    queryString = `?${queryString}&Scoreboard=1`;

    // Append ClientID parameter if it is not present on the queryString
    if (!queryString.includes('&ClientID=')) {
      queryString += `&ClientID=${this.ClientID}`;
    }

    const url = this.utilities.getURL(objectType) + queryString;

    this.router.navigateByUrl(url);
  }

  /**
   * Gets the router link ready object for a scoreboard item.
   * 
   * @param objectType is the object type
   * @param query is the query of this link
   * @returns an object containing the url string and queryParams object for routerLink redirection.
   */
  getScoreboardLink(objectType: string, query: string) {
    try {
      const queryArr = query.split("&");
      let queryString = queryArr[queryArr.length - 1];
      let queryParams = {};

      if (!queryString) {
        this.toastr.error(this.translate.instant('langBuildingObjectRedirectionError'));
        return {
          url: '/',
          queryParams,
        };
      }

      queryString = `?${queryString}&Scoreboard=1`;

      // Append ClientID parameter if it is not present on the queryString
      if (!queryString.includes('&ClientID=')) {
        queryString += `&ClientID=${this.ClientID}`;
      }

      const url = this.utilities.getURL(objectType);

      // Obtain the object of query parameters
      if (queryString && queryString.length > 0 && queryString.indexOf('?') === 0) {
        const parts = queryString.replace('?', '').split('&');
        for (const q of parts) {
          const splitted = q.split('=');
          if (splitted && splitted.length === 2) {
            queryParams[splitted[0]] = splitted[1];
          }
        }
      }

      return {
        url,
        queryParams,
      };
    }
    catch (err) {
      console.error('Error while building routerlink object for scoreboard item: ' + err);
      return {
        url: '/',
        queryParams: {},
      };
    }
  }

  updateScoreBoard(scoreBoard) {
    this.company.ScoreBoard.Items = scoreBoard.Items;
  }

  public deleteCriticalObject(id: string) {
    this._criticalObjectsService.deleteCriticalObject(id).pipe(
      takeUntil(this._ngUnsubscribe))
      .subscribe(response => {
        if (response && response.Status === 'success') {
          this.toastr.success(this.translate.instant('langFavoritesDeleteSuccess'));
          this.CriticalObjectsComponent.criticalObjects =
            this.CriticalObjectsComponent.criticalObjects.filter(i => i.CriticalObjectID !== Number(id));
          this.CriticalObjectsComponent.closeConfirmation();
        } else {
          this.toastr.error(this.translate.instant('langFavoritesDeleteError'));
        }
      });
  }

  public refreshCriticalObjects() {
    this.getCriticalObjects();
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  public copyCompany() {
    this.copyCompanyComponent.show(this.company.CopyCompany.Header, this.company.CopyCompany.Description);
  }

  public onCopyCompany(newCompanyName: string) {
    this.loader.show();
    this.companyServices.copyCompany(newCompanyName, this.ClientID).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.AccessError) {
        this.toastr.error(response.AccessError);
      } else if (response.Status === true) {
        this.copyCompanyComponent.close();
        this.router.navigate([`app/companies/${response.NewID}`]);
      } else {
        this.toastr.error(this.translate.instant('langCopingCompanyError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCopingCompanyError'));
      throw error;
    });
  }

  public openSynopsisSelector(): void {
    this.synopsisSelector.show(this.ClientID);
  }

  private getOutOfServiceURL(title: string): string {
    let result = '/app/';

    switch (title) {
      case "Accounts":
        result += 'accounts';
        break;

      case 'Contacts':
        result += 'contacts';
        break;

      case 'Documents':
        result += 'documents';
        break;

      case "Agreements":
        result += 'agreements';
        break;

      case 'Configurations':
        result += 'configurations';
        break;

      case "Cabinets":
        result += 'cabinets';
        break;

      case 'Devices':
        result += 'devices';
        break;

      case 'Facilities':
        result += 'facilities';
        break;

      case 'KBs':
        result += 'kbs';
        break;

      case 'Sites':
        result += 'sites';
        break;

      default:
        break;
    }

    return result;
  }

  copyToClipboard(event: MouseEvent) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
  }

  getEngineeringTeamMembers(ClientContactTypeId) {
    this.loadingEngTeamMembers = true;
    this.companyServices.getEngineeringTeamMembers(this.ClientID, ClientContactTypeId).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loadingEngTeamMembers = false)
    ).subscribe(response => {
      if (response) {
        if (response.length > 0) {
          this.groupMembers = response;
        }
        else {
          this.toastr.error(this.translate.instant('langNoMemberFound'));
        }
      } else {
        this.toastr.error(this.translate.instant('langGettingTeamMemberError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingTeamMemberError'));
      throw error;
    });
  }

  expandAll() {
    this.showDiv = !this.showDiv;
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(
      this.ClientID, this.ClientID, 'Client').subscribe(response => {
        response.Folders = response.Folders.filter(x => !x.Deleted);
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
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

  get childrenCompaniesLabel() {
    if (this.company) {
      if (this.company.Children === 1) {
        return this.translate.instant('langChildCompany');
      }
      else if (this.company.Children > 1) {
        return this.translate.instant('langChildrenCompanies');
      }
    }
  }

  clearRelationShipsData() {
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

  showDiagram() {
    this.relationShipDiagram.show(this.ClientID, "Company", this.company.Title);
  }

  checkCount(count) {
    if (!count)
      return false;
    else if (count === '')
      return false;
    else if (count == 0)
      return false;
    else
      return true;
  }


  openExpirations() {
    this.ExpirationModelComponent.show(this.expirations, 'Expirations', JSON.parse(JSON.stringify(this.historyUserList)));
  }
  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.isChangeTab = false;
    if (tab.TabName == "Folders" && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Scoreboards' && this.shouldLoadTab(tab.TabName) && this.company.ScoreboardID !== null && this.company.ScoreboardID !== undefined) {
      this.getScoreboard(this.company.ScoreboardID.toString());
    }
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Changes') {
      if (this.shouldLoadTab(tab.TabName))
        this.getChanges(tab);
      else if (this.changeInfo && (this.company.ChangeCount > this.changeInfo.Changes.length))
        this.getChanges(tab);

      this.isChangeTab = true;
    }
    else if (tab.TabName == 'All Sites Map')
      this.getAllSitesMap(tab);
    else if (tab.TabName == 'Map')
      this.getCompanyMap(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName)) {
      this.getLogs(tab);
    }
  }

  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.company.notes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }

  loadUserActivity() {
    this.getUserActivity();
  }

  loadRecentActivity() {
    this.getRecentActivity();
  }

  loadPwdChanges() {
    this.getChangePassword();
  }

  loadInteractions() {
    this.getInteractions();
  }

  loadRecentLogins() {
    this.getRecentLogins();
  }

  loadTemplates() {
    this.getTemplates();
  }

  expandCollapse() {
    this.isExpand= !this.isExpand;
  }

  toogleClickEvent(templateID) {
    this.editModal(templateID);
  }

  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'Company');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.company.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.company.AlertActive = response.AlertActive;
    const option = this.company.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.company.ObjectOptions);
  }

  tourStart() {
    var serviceArea = localStorage.getItem("serviceArea");
    if (serviceArea && serviceArea.toLowerCase() == "demo") {
      var self = this;
      Helpers.tourStart(this.configData, function (tourArray) {
        self.guidedTourService.startTour(tourArray);
        self.updateTourInSetting();
      })
  }
  }
 
  updateTourInSetting() {
    const data = {
      Data: {
        Value: 'True'
      }
    };
    this.sharedService.updateSetting('Tour-' + this.current_user.username, data).subscribe(response => {
      if (response)
        this.getTourSetting();
    }, error => {
      throw error;
    });
  }

  getTourSetting() {
    this.sharedService.getSetting('Tour-' + this.current_user.username).subscribe(resSetting => {
      localStorage.setItem('Tour', JSON.stringify(resSetting));
    });
  }


  getLogs(tab: any) {
    this.loader.show();
    this.companyServices.getLogs(this.ClientID, this.ClientID).subscribe(response => {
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

  isDisable(type) {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    var generalDisableFeatures = "";

    if (currentUser && currentUser.GeneralDisabledFeatures)
      generalDisableFeatures = currentUser.GeneralDisabledFeatures;

    if (generalDisableFeatures.includes(type))
      return true;

    return false;
  }

  parseJson(jsonString: string, fallback = null) {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('Failed to parse JSON:', error);
      return fallback;
    }
  }

}
