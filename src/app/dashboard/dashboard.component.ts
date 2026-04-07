import { Component, OnInit, ViewChild, EventEmitter, Output, OnDestroy, AfterViewInit } from '@angular/core';
import { AppConfig } from '../app.config';
import { DashboardService } from './dashboard.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HistoryModelComponent } from './history-model/history-model.component';
import { Utilities } from './../services/utilities';
import { KEYS } from '../services/keys';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { CurrentCompanyService } from '../services/current-company.service';
import { CriticalObject } from '../shared/models/critical-object.model';
import { CriticalObjectsComponent } from '../shared/critical-objects/critical-objects.component';
import { CriticalObjectsService } from './../services/critical-objects.service';
import { Subject } from 'rxjs';
import { finalize, take, takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { UpdateModelComponent } from './updates-model/updates-model.component';
import { IframeModalomponent } from '../shared/iframe-modal/iframe-modal.component';
import { SharedService } from '../shared/shared.service';
import { SynopsisSelectorComponent } from '../shared/synopsis-selector/synopsis-selector.component';
import { SynopsisSelection } from '../shared/models/synopsis-selection.model';
import { UpdateAvailableComponent } from './update-available/update-available.component';
import { CheckUpdateService } from '../services/check-update.service';
import { ErrorStatusComponent } from '../shared/error-status/error-status.component';
import { ModalsService } from '../core/services/modals/modals.service';
import { LoaderService } from '../components/loader/loader.service';
import { SearchType } from '../shared/models/enums/search-type.enum';
import { CLISearchResult } from '../layout/models/navbar/cli-search-result';
import { LayoutService } from '../layout/layout.service';
import { SidebarService } from '../layout/sidebar/sidebar.service';
import { Helpers } from '../core/helpers/customHelpers';
import { GuidedTourService } from 'ngx-guided-tour';

declare let jQuery: any;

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
  selector: 'dashboard',
  templateUrl: './dashboard.template.html',
  styleUrls: ['./dashboard.style.scss'],

  //  encapsulation: ViewEncapsulation.None
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private _updateIsAvailable: boolean = false;

  @Output() modalEmit: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild(UpdateAvailableComponent, { static: true }) updateAvailableComponent: UpdateAvailableComponent;
  @ViewChild('historyModel', { static: true }) HistoryModelComponent: HistoryModelComponent;
  @ViewChild('followUpModel', { static: true }) FollowUpModelComponent: HistoryModelComponent;
  @ViewChild('expirationModel', { static: true }) ExpirationModelComponent: HistoryModelComponent;
  @ViewChild('updatesModel', { static: true }) UpdateModelComponent: UpdateModelComponent;
  @ViewChild('CriticalObjectsComponent') CriticalObjectsComponent: CriticalObjectsComponent;
  @ViewChild('iframeModal') iframeModal: IframeModalomponent;
  @ViewChild(SynopsisSelectorComponent) synopsisSelector: SynopsisSelectorComponent;
  @ViewChild('errorMessage', { static: true }) errorMessage: ErrorStatusComponent;

  config: any;
  private readonly rootURL;
  month: any;
  year: any;
  loading: boolean = true;
  notes: any;
  expirations: any;
  outOfService: any;
  followUp: any;
  historyUserList: any;
  templates: any;
  criticalObjects: CriticalObject[];
  history: any;
  recentActivity: any;
  recentItems: any;
  userActivity: any;
  WIDGETS = Widgets;
  _widgets: any = {
    CO: 3,
    UA: 3,
    RA: 3,
    IT: 3,
    RL: 3,
    PW: 3,
    HI: 3,
    LF: 3
  };
  _minimumValue: number = 3;
  _minimumPW: number = 2;
  scoreboards: any;
  interactions: any;
  recentLogins: any;
  passwords: any;
  widgetSettings: any;
  synopsis: any;
  CurrentDate: any;
  user: any;
  accessLevel: number;
  showNotesWidget: boolean = true;
  columns: number = 4;
  userActivityHistoryDateOptions: any[] = [];
  userActivityTypeOptions: any[] = [];

  userActivityHistoryDate: any = "";
  userActivityType: any = "0";
  showUserActivityForAllUsers: boolean = false;
  canShowUserActivity: boolean = false;
  canShowRecentActivity: boolean = false;
  canShowPwdChanges: boolean = false;
  canShowInteractions: boolean = false;
  canShowRecentLogins: boolean = false;
  canShowTemplates: boolean = false;
  canShowlogsFeed: boolean = false;
  logsFeed: any;
  configData: any;
  private readonly baseURL;
  isHideUserActivity: boolean = false;
  ExpireDays: any;
  isHideScoreboard: boolean = false;

  constructor(
    public translate: TranslateService,
    config: AppConfig,
    private dashboardService: DashboardService,
    private route: Router,
    private storageManager: LocalStoreManager,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private _criticalObjectsService: CriticalObjectsService,
    private _toastr: ToastrService,
    private sharedService: SharedService,
    private _checkUpdateService: CheckUpdateService,
    private loader: LoaderService,
    private activatedRoute: ActivatedRoute,
    private layoutService: LayoutService,
    private _sidebarService: SidebarService,
    private helpers: Helpers,
    private guidedTourService: GuidedTourService
  ) {
    this.configData = config;
    this.config = config.getConfig();
    this.rootURL = config.config.rootURL
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.sharedService.setTitle('Dashboard')
    this.baseURL = config.config.rootURL;

    var generalDisableFeatures = "";
    var objDisabledFeatures = "";

    if (this.user && this.user.GeneralDisabledFeatures)
      generalDisableFeatures = this.user.GeneralDisabledFeatures;

    if (this.user && this.user.DisabledFeatures)
      objDisabledFeatures = this.user.DisabledFeatures;

    var serviceArea = localStorage.getItem("serviceArea");
    if (((serviceArea && serviceArea.toLowerCase() == "kb")
      || this.config.rootURL.toLowerCase().includes("kb.siportal.com"))) {
      this.route.navigate(['/app/kbs'], { queryParams: { ClientID: 0, All: 1 } });
    }
    else {
      if (this.user.hasOwnProperty("ClientCount") && this.user.ClientCount == 1 && !this.user.Inventory === false) {
        if (this.user.ClientID) {
          this.route.navigate(['/app/companies/' + this.user.ClientID]);
        }
        if (this.user.CompanyID) {
          this.route.navigate(['/app/companies/' + this.user.CompanyID]);
        }
      }
    }

    const hideUserActivity = this.sharedService.hideUserActivity();
    if (hideUserActivity && (this.user.AccessLevel == 10 || this.user.AccessLevel == 0))
      this.isHideUserActivity = true;

    this.currentCompanyService.removeCurrentCompany();

    var isTourDone = localStorage.getItem('tour_demo');

    if ((!isTourDone || isTourDone != 'true') && (this.baseURL.toLowerCase().includes("demo.itportal.com") || this.baseURL.toLowerCase().includes("demo.it-portal.com"))) {
      this.tourStart();
    }


    var days = (this.user && this.user.ExpiationWidgetExpiryPeriod) ? this.user.ExpiationWidgetExpiryPeriod : 30;
    this.ExpireDays = +days;
    this.isHideScoreboard = this.sharedService.hideScoreboard();
  }

  ngOnInit(): void {
    if (this.user.Inventory === true) {
      if (this.user.AccessLevel === 0) {
        this.currentCompanyService.setCurrentCompany(this.user.AccessLevelIntValue).subscribe(res => {
          this.route.navigate(['/app/companies/' + this.user.AccessLevelIntValue]);
        });
      }
      else {
        this.currentCompanyService.setCurrentCompany("0", "");
      }
      const date = new Date();
      this.userActivityHistoryDate = (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();

      this.loader.show();
      const now = new Date();
      this.month = now.getMonth() + 1;
      this.year = now.getFullYear();
      const d = new Date();
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      this.CurrentDate = mm + '/' + dd + '/' + yyyy;

      this.widgetSettingsDashboard();

      this.SetUpDisplayingNotesWidget();

      // Display messages for ConnectWise and Autotask
      this.showCWWarnings();
      this.showATWarnings();

      this.showIsSystemLocaleValidWarning();

      if (this.user.ReIndexRequired) {
        this.showToastForReindexingRequired();
      }
      if (this.user.P5SetupRequired) {
        this.showToastForP5SetupRequired();
      }
      if (this.user.hasOwnProperty("PPNewTokenNeeded") && this.user.PPNewTokenNeeded == true) {
        this.showToastForPPNewTokenNeeded();
      }
      this._checkUpdateService.getUpdateIsAvailable().pipe(
        takeUntil(this._ngUnsubscribe)
      ).subscribe(updateIsAvailable => {
        if (updateIsAvailable) {
          this._updateIsAvailable = updateIsAvailable;
        }
      });

      // If Company parameter is provided, then try to find and redirect to that company
      if (this.activatedRoute.snapshot.queryParams
        && (this.activatedRoute.snapshot.queryParams['Company'] || this.activatedRoute.snapshot.queryParams['company'])) {
        const companyName = this.activatedRoute.snapshot.queryParams['Company'] || this.activatedRoute.snapshot.queryParams['company'];
        this.layoutService.search(`company\\${companyName}`, 'ALL', SearchType.QUICK)
          .pipe(
            take(1),
          )
          .subscribe((results: CLISearchResult[]) => {
            if (results && results.length > 0) {
              // Redirect company list if search value 
              const first = results[0];
              if (first.redirectType === 'CompanyList' && first.redirectSearchValue) {
                this.route.navigate([`/${first.url}`], { queryParams: { Search: first.redirectSearchValue } });
              }
              else {
                this.route.navigate([`/${first.url}`]);
              }
            }
            else {
              this._toastr.error(`${this.translate.instant('langCompanyNotFoundParam')} ${companyName}`);
            }
          },
            err => {
              console.warn(err);
            });
      }
    }
    this.loader.hide();
  }

  showToastForReindexingRequired() {
    // tslint:disable-next-line:max-line-length
    const toastMessage = 'Reference <B><u><a href=http://kb.siportal.com/portal3/kb/#article/?rID=KB&KBID=7289&Method=View&Permalink=3F28241D407B7F585D46515D6A69635546465B5D6669002242DAEB97C0010BBF52FA9B37BB3409835A690911D3EF4C4C5675A4A6E8CF3A6F17C4E9868F1F324F0081 target="_blank">KB - Indexing</a></u></B> to schedule indexing. If you just setup your portal, just confirm that the scheduled task runs. <B><u><a href=/?rID=UpdateIndex>Click here to index manually</a></B></u> ';

    this._toastr.error(toastMessage, 'ReIndexingRequired',
      {
        timeOut: 10 * 1000,
        enableHtml: true,
        positionClass: 'toast-bottom-right'
      });
  }


  showToastForP5SetupRequired() {
    // tslint:disable-next-line:max-line-length
    //const toastMessage = 'Login to your portal server and reference:<BR><B><u><a href=https://kb.itportal.com/?U=6VoiAJXJ target="_blank">KB - Portal 5 - .net core support</a></u></B></a>';

    //this._toastr.warning(toastMessage, 'Portal 5 Setup Required',
    //  {
    //    timeOut: 10 * 1000,
    //    enableHtml: true,
    //    positionClass: 'toast-bottom-right'
    //  });
  }

  seeUpdates() {
    this.UpdateModelComponent.show().subscribe(result => {

    }, error => {
      localStorage.setItem('errorMessage', error);
      this.errorMessage.show();
    });
  }

  ngAfterViewInit() {
    if (this._updateIsAvailable) {
      this.updateAvailableComponent.show();
    }
  }

  ngOnDestroy() {
    this._checkUpdateService.setUpdateIsAvailable(false);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private SetUpDisplayingNotesWidget() {
    this.accessLevel = this.user.AccessLevel;
    if (this.accessLevel == 0) {
      this.showNotesWidget = false;
    }
  }

  seeAll(widget, count) {
    this._widgets[widget] = (this._widgets[widget] === this._minimumValue && count) ? count : this._minimumValue;
  }


  private getExpirations() {
    if (!this.isDisable('WorkHistory')) {
      this.getFollowUp();
    }

    var days = (this.user && this.user.ExpiationWidgetExpiryPeriod) ? this.user.ExpiationWidgetExpiryPeriod : 30;

    this.sharedService.getNavigationMenu(days)
      .subscribe(menu => {
        let response = menu && menu?.find(res => res?.SQLData?.Expirations)?.SQLData?.Expirations || [];
        let param = [];
        response.map(x => {
          x.routerLink = "";
          switch (x.title) {
            case "Accounts":
              x.routerLink = "/app/accounts";
              break;
            case "Configurations":
              x.routerLink = "/app/configurations";
              break;
            case "Documents":
              x.routerLink = "/app/documents";
              break;
            case "Devices":
              x.routerLink = "/app/devices";
              break;
            case "KBs":
              x.routerLink = "/app/kbs";
              break;
            case "Agreements":
              x.routerLink = "/app/agreements";
              break;
            default:
              x.routerLink = "/app/accounts";
              break;
          }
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
      }, error => {
        console.log('error: ', error);
      });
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
        obj.link = '/app/companies';
        break;

      case 'CabinetList':
        obj.link = '/app/cabinets';
        break;

      default:
        break;
    }

    return obj.link;
  }

  private getOutOfService() {
    this.dashboardService.getOutOfService()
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
    this.dashboardService.getFollowUp(null, this.user.UserID)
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
    this.dashboardService.getTemplates()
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

  getNotes(showAll: boolean = false) {
    this.dashboardService.getNotes(showAll)
      .subscribe(response => {
        this.notes = response;

      }, error => {
        console.log('error: ', error);
      });
  }

  getCriticalObjects() {
    this._criticalObjectsService.getCriticalObjects().pipe(
      takeUntil(this._ngUnsubscribe))
      .subscribe(response => {
        this.criticalObjects = response;
        this._widgets.CO = this.criticalObjects.length;


      });
  }

  getScoreboards() {
    this.dashboardService.getScoreboards()
      .subscribe(response => {
        const ungroupedScoreboards = response;
        this.scoreboards = this.getScoreboardGroups(ungroupedScoreboards);

      });
  }

  getScoreboardGroups(scoreboards) {
    let groups = {};
    for (const s of scoreboards) {
      if (groups.hasOwnProperty(s.scoreboardid)) {
        groups[s.scoreboardid].push(s);
      }
      else {
        groups[s.scoreboardid] = [s];
      }
    }

    // Convert to appropriate format
    let groupsArray = [];
    for (const k of Object.keys(groups)) {
      groupsArray.push({
        ScoreboardID: k,
        ScoreboardName: groups[k][0]['scoreboardname'],
        Data: groups[k]
      });
    }

    return groupsArray;
  }

  getHistory(historyDate?) {
    var date = historyDate ?historyDate:null;
    this.dashboardService.getHistory(date)
      .subscribe(response => {
        this.history = response;
        this.history.newItems = [];
        let count = 0;
        for (let row = 0; row < this.history.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {

            //if (this.history[i])
            //  this.history[i].link = this.history[i].title.toLowerCase();
            arr.push(this.history[i]);
          }
          count += this.columns;
          this.history.newItems.push(arr);

        }
      });
  }

  getRecentActivity() {
    this.loader.show();
    this.dashboardService.getRecentActivity()
      .subscribe(response => {
        this.loader.hide();
        this.recentActivity = response;

      });
  }

  getRecentItems() {
    this.dashboardService.getRecentItems()
      .subscribe(response => {
        this.recentItems = response;


      });
  }

  getRecentLogins() {
    this.loader.show();
    this.dashboardService.getRecentLogins()
      .subscribe(response => {
        this.loader.hide();
        this.recentLogins = response;

      });
  }

  getInteractions() {
    this.loader.show();
    this.dashboardService.getInteractions()
      .subscribe(response => {
        this.loader.hide();
        this.interactions = response;

      });
  }

  getUserActivity() {
    this.loader.show();
    this.dashboardService.getUserActivity(this.userActivityType, this.userActivityHistoryDate, this.showUserActivityForAllUsers)
      .subscribe(response => {

        if (this.userActivityHistoryDateOptions.length == 0) {
          response.ActivityHistoryDates.Options[0].RadioOptions.forEach(item => {
            this.userActivityHistoryDateOptions.push({
              label: item.ActivityHistoryDate,
              value: item.ActivityHistoryDateValue
            });
          });


          this.userActivityTypeOptions = [];
          response.UserActivityTypes.Options[0].RadioOptions.forEach(item => {
            this.userActivityTypeOptions.push({
              label: item.UserActivityType,
              value: item.UserActivityTypeValue
            });
          });
        }

        this.userActivity = response;

        this.loader.hide();
      });
  }

  getChangePassword() {
    this.loader.show();
    this.dashboardService.getChangePassword()
      .subscribe(response => {
        this.loader.hide();
        this.passwords = response;

      });
  }

  getSynopsis() {
    const key = this.utilities.getSynopsisSelectorKeyByClientId(this.user.CompanyID);
    const selection = this.storageManager.getDataObject<SynopsisSelection>(key);
    this.onselectSynopsisEvent(selection);

  }

  widgetSettingsDashboard() {

    if (this.user.widgetSettings) {
      try {
        const widgetSettings = typeof this.user.widgetSettings == 'string' ? JSON.parse(this.user.widgetSettings) : this.user.widgetSettings
        if (Object.keys(widgetSettings).length)
          this.widgetSettings = widgetSettings
      }
      catch {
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
      if (this.widgetSettings.recentItems)
        this.getRecentItems();
      if (this.widgetSettings.userActivity) {
        this.canShowUserActivity = true;
      }
      if (this.widgetSettings.logsFeed)
        this.canShowlogsFeed = true;

      if (this.widgetSettings.scoreboard)
        this.getScoreboards();
      if (this.widgetSettings.interactions)
        this.canShowInteractions = true;
      if (this.widgetSettings.recentLogins)
        this.canShowRecentLogins = true
      if (this.widgetSettings.pwdChanges)
        this.canShowPwdChanges = true;
      if (this.widgetSettings.criticalObjects)
        this.getCriticalObjects();
      if (this.widgetSettings.changeHistory) {
        this.sharedService.getSetting('history').subscribe(response => {
          if (response && response.length > 0 && response[0].JSONData)
            this.getHistory(response[0].JSONData);
          else if (response && response.length > 0 && response[0].JSONData == null)
            this.getHistory('');
        }, error => {
          throw error;
        });
        this.getHistory();
      }
      if (this.widgetSettings.expirations)
        this.getExpirations();
      if (this.widgetSettings.synopsis)
        this.getSynopsis();
      if (this.widgetSettings.notes)
        this.getNotes();
    } else {
      this.getNotes();
      this.getSynopsis();
      // this.getCriticalObjects();
      // this.getHistory();
      // this.getExpirations();
    }


  }

  redirect(type, expire) {
    const Url = this.utilities.getUrl(expire);
    if (Url) {
      switch (type) {
        case 1: this.route.navigate([Url.link], { queryParams: { Expire: 1 } }); break;
        case 2: this.route.navigate([Url.link], { queryParams: { O: 1 } }); break;
        case 3: break; // Follow Ups
        case 4: break; //  Templates
        case 5: this.route.navigate([Url.link], { queryParams: { New: 1 } }); break; // History
      }
    } else {
      return;
    }
  }

  openHistory() {
    this.HistoryModelComponent.show(this.history, 'History', null);
  }

  openFollowUp() {
    this.FollowUpModelComponent.show(this.followUp, 'In Review', JSON.parse(JSON.stringify(this.historyUserList)));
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

      case 'IP Networks':
        result += 'ipnetworks';
        break;

      default:
        break;
    }

    return result;
  }

  private getURL(itemType: string): string {
    let result = '/app/';

    switch (itemType) {
      case 'Account':
        result += 'accounts';
        break;

      case 'Contact':
        result += 'contacts';
        break;

      case 'Document':
        result += 'documents';
        break;

      case 'Agreement':
        result += 'agreements';
        break;

      case 'Configuration':
        result += 'configurations';
        break;

      case 'Cabinet':
        result += 'cabinets';
        break;

      case 'Device':
        result += 'devices';
        break;

      case 'Facility':
        result += 'facilities';
        break;

      case 'Form Instance':
        result += 'forms';
        break;

      case 'IP Network':
        result += 'ipnetworks';
        break;

      case 'KB':
        result += 'kbs';
        break;

      case 'Site':
        result += 'sites';
        break;

      default:
        break;
    }

    return result;
  }

  search(title) {
    this.modalEmit.emit(title);
  }

  public deleteCriticalObject(id: string) {
    this._criticalObjectsService.deleteCriticalObject(id).pipe(
      takeUntil(this._ngUnsubscribe))
      .subscribe(response => {
        if (response && response.Status === 'success') {
          this._toastr.success('Favorite deleted successfully');
          this.CriticalObjectsComponent.criticalObjects =
            this.CriticalObjectsComponent.criticalObjects.filter(i => i.CriticalObjectID !== Number(id));
          this._sidebarService.forceLeftMenuRefresh();
          this.CriticalObjectsComponent.closeConfirmation();
        } else {
          this._toastr.error('Error while deleting Favorite');
        }
      });
  }

  public refreshCriticalObjects() {
    this.getCriticalObjects();
  }

  getScoreBoard(score) {
    localStorage.setItem('isScoreBoard', 'true');
    this.route.navigate([`/app/companies/${score.companyid}`])
  }

  getTemplate(template) {
    console.log(template);
    this.route.navigate(['/app/template-fields']);
    // this.iframeModal.show(this.rootURL + `/portal3/?HideMenu=1#ajax/?rID=TemplateItems&TemplateID=${template.templateid}&ClientID=&RDM=865634`);
  }

  public openSynopsisSelector(): void {
    this.synopsisSelector.show(this.user.CompanyID);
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
      const key = this.utilities.getSynopsisSelectorKeyByClientId(this.user.CompanyID);
      localStorage.setItem(key, JSON.stringify(selection));

      if (saveToDatabase) {
        this.sharedService.setSynopsisSelection(selection)
          .subscribe(response => {
            if (response && response.status != "success") {
              this._toastr.error("Unable to save synopsis selection setting", "Something went wrong");
            }
          }, (error) => {
            console.log("Error: ", error)
          });
      }
    }

    this.loader.show();
    this.sharedService.getSynopsis(selection).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize((() => this.loader.hide()))
    ).subscribe(response => {
      this.synopsis = this.utilities.setUpSynopsis(response, this.columns, true);
      console.log(this.synopsis)
      this.synopsisSelector.close();
    }, error => {
      this._toastr.error('Error while getting Synopsis');
      this.loader.hide();
      throw error;
    });
  }

  showIsSystemLocaleValidWarning() {
    if (this.user.hasOwnProperty("IsSystemLocaleValid")) {
      if (this.user.IsSystemLocaleValid == false || this.user.IsSystemLocaleValid == "false") {
        this._toastr.error('Please update your Portal Server to use the latest SQL Driver.<br><u><a target="_blank" href="http://kb.siportal.com/?U=UvjSSn09"> Reference KB7434 </a></u>', 'Error',
          {
            disableTimeOut: true,
            enableHtml: true,
            positionClass: 'toast-bottom-right'
          });
      }
    }
  }

  /**
   * Check if the login data contains property to show Autotask sync message.
   */
  showATWarnings() {
    if (localStorage.getItem("ATCheckOnce") == null
      || localStorage.getItem("ATCheckOnce") == "true") {
      if (this.user.hasOwnProperty("AT")) {
        if (this.user.AT == "on") {
          if (this.user.ATSyncNeeded == true) {
            this._toastr.error(
              this.translate.instant('langATSyncNeeded'),
              this.translate.instant('langATSyncNeededTitle'),
              { timeOut: 0, extendedTimeOut: 0, positionClass: 'toast-bottom-right', tapToDismiss: true, enableHtml: true }
            );
          }

          if (this.user.ATVersionChangeNeeded == true) {
            this._toastr.error(
              this.translate.instant('langATVersionWarning'),
              this.translate.instant('langATVersionWarningTitle'),
              { timeOut: 0, extendedTimeOut: 0, positionClass: 'toast-bottom-right', tapToDismiss: true, enableHtml: true }
            );
          }

          localStorage.setItem("ATCheckOnce", "false");
        }
      }
    }
  }

  /**
   * Check if the login data contains property to show ConnectWise sync message.
   */
  showCWWarnings() {
    if (localStorage.getItem("CWCheckOnce") == null
      || localStorage.getItem("CWCheckOnce") == "true") {
      if (this.user.hasOwnProperty("CW")) {
        if (this.user.CW == "on") {
          if (this.user.CWBasicAuthState == false) {
            this._toastr.error(this.translate.instant("langCWRestAuthWarningSynopsis"), 'Error',
              {
                disableTimeOut: true,
                enableHtml: true,
                positionClass: 'toast-bottom-right'
              });
          }

          if (this.user.CWComTypesInitState == false) {
            this._toastr.error(this.translate.instant("langCWComTypesWarningSynopsis"), 'Error',
              {
                disableTimeOut: true,
                enableHtml: true,
                positionClass: 'toast-bottom-right'
              });
          }

          if (this.user.CWSyncNeeded == true) {
            this._toastr.error(
              this.translate.instant('langCWSyncNeeded'),
              this.translate.instant('langCWSyncNeededTitle'),
              { timeOut: 0, extendedTimeOut: 0, positionClass: 'toast-bottom-right', tapToDismiss: true, enableHtml: true }
            );
          }

          localStorage.setItem("CWCheckOnce", "false");
        }
      }
    }
  }

  getLink(link: string) {
    return link.replace(' ', '');
  }

  openExpirations() {
    this.ExpirationModelComponent.show(this.expirations, 'Expirations', JSON.parse(JSON.stringify(this.historyUserList)));
  }

  getloadLogsFeeds() {
    this.loader.show();
    this.dashboardService.getloadLogsFeeds()
      .subscribe(response => {
        this.loader.hide();
        this.logsFeed = response.Feeds;
      });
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

  loadLogsFeeds() {
    // this.getloadLogsFeeds();
  }

  showToastForPPNewTokenNeeded() {
    this._toastr.error(this.translate.instant('langPassportalMSPTokenExpired'), 'PassportalMSPTokenExpired',
      {
        timeOut: 10 * 1000,
        enableHtml: true,
        positionClass: 'toast-bottom-right'
      });
  }


  browserExtension() {
    this.route.navigate(['app/my-portal/my-settings']);
    setTimeout(() => {
      $('.userSettings').removeClass('active');
      $('#tab-userSettings').removeClass('active show');
      $('.chromeExtension').addClass('active');
      $('#tab-chromeExtension').addClass('active show');
    }, 1000);
  }

  redirectToMyPasswordOrDocument(type) {
    if (type == 'myPassword')
      this.route.navigate(['app/my-portal/my-passwords']);
    else
      this.route.navigate(['app/my-portal/my-documents']);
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

  tourStart() {
    var serviceArea = localStorage.getItem("serviceArea");
    if (serviceArea && serviceArea.toLowerCase() == "demo") {
      var self = this;
      localStorage.setItem('tour_demo', 'true');
      Helpers.tourStart(this.configData, function (tourArray) {
        self.guidedTourService.startTour(tourArray);
      })
    }
  }

  handleClick(link: string, queryParams: { [key: string]: any } | null, count: number): void {
    // Use the shared navigation service
    let normalizedCount = count ?? 0;
    this.sharedService.navigateWithConfirmation(link, queryParams, normalizedCount);
  }


  redirectHistory(history) {
    const Url = this.getHistoryLink(history);
    this.handleClick(Url, { History: 1, ClassID: history.ClassID, ClientID: 0 }, history?.count)
    //this.route.navigate([Url], { queryParams: { History: 1, ClassID: history.ClassID, ClientID: 0 } });  // History
    }
  

  getHistoryLink(history) {
    if (history.link) {
      if (history.link.includes('AccountList'))
        return 'app/accounts'
      else if (history.link.includes('AgreementList'))
        return 'app/agreements'
      else if (history.link.includes('ContactList'))
        return 'app/contacts'
      else if (history.link.includes('ConfigObjectList'))
        return 'app/configurations'
      else if (history.link.includes('DeviceList'))
        return 'app/devices'
      else if (history.link.includes('DocumentList'))
        return 'app/documents'
      else if (history.link.includes('KBList'))
        return 'app/kbs'
      else if (history.link.includes('FormList'))
        return 'app/forms'
      else if (history.link.includes('SiteList'))
        return 'app/sites'
      else if (history.link.includes('FacilityList'))
        return 'app/facilities'
      else if (history.link.includes('CabinetList'))
        return 'app/cabinets'
      else if (history.link.includes('IPNetworkList'))
        return 'app/ipnetworks'
      else if (history.link.includes('Companies'))
        return 'app/companies'
    }
    return history;

  }
}
