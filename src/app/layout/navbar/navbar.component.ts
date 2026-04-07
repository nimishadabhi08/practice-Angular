import {
  Component,
  EventEmitter,
  OnInit,
  ElementRef,
  Output,
  ViewChild,
  isDevMode,
  AfterViewInit,
  OnDestroy,
  AfterViewChecked,
  Input,
  ChangeDetectorRef,
} from '@angular/core';
import { HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { LayoutService } from '../layout.service';
import { timer, Subscription, Subject, of } from 'rxjs';
import { CurrentCompanyService } from '../../services/current-company.service';
import { NavbarService } from './navbar.service';
import { PortalImportModalComponent } from '../portal-import-modal/portal-import-modal.component';
import { SidebarService } from '../sidebar/sidebar.service';
import { distinctUntilChanged, filter, take } from 'rxjs/operators';
import { Link, ExternalLinksModel } from '../models/navbar/external-links.model';
import { AdminMenuModel, MenuItem } from '../models/admin-menu.model';
import { Utilities } from '../../services/utilities';
import { SharedService } from '../../shared/shared.service';
import { IframeModalomponent } from '../../shared/iframe-modal/iframe-modal.component';
import { ToastrService } from 'ngx-toastr';
import { CLISearchResult } from '../models/navbar/cli-search-result';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { ImportType } from '../portal-import-modal/models/import-type';
import { ImportTypeEnum } from '../portal-import-modal/models/import-type-enum';
import { AdvancedSearchType } from '../../shared/models/enums/advanced-search-type.enum';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SearchType } from '../../shared/models/enums/search-type.enum';
import { TranslateService } from '@ngx-translate/core';
import { Expiration } from '../../shared/models/expiration.model';
import { ObjectTypesEnum } from '../enums/object-types.enum';
import { LoaderService } from '../../components/loader/loader.service';
import { AddInteractionComponent } from '../../shared/modals/add-interaction/add-interaction.component';
import { Store } from '@ngrx/store';
import { CurrentCompany } from '../../shared/models/current.company.model';
declare let jQuery: any;

import { orderBy } from 'lodash';

import { GuidedTour, GuidedTourService, Orientation } from 'ngx-guided-tour';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { ComponenRegistryService } from '../../services/component-registry.service';
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.template.html',
  styleUrls: ['../layout.style.scss']
})
export class NavbarComponent implements OnInit, AfterViewInit, OnDestroy, AfterViewChecked {
  @Output() toggleDisplaySettingsEvent: EventEmitter<void> = new EventEmitter();
  @Output() refreshMenu: EventEmitter<any> = new EventEmitter();
  @Output() toggleSidebarEvent: EventEmitter<any> = new EventEmitter();
  @Output() toggleClassmenuevent: EventEmitter<any> = new EventEmitter();
  @Output() onSideBarOpenClose: EventEmitter<any> = new EventEmitter();
  @Output() searchResultEvent: EventEmitter<any> = new EventEmitter();
  @ViewChild('menupopupFilterEl', { static: true }) menupopupFilterEl: ElementRef;
  @ViewChild('searchPopupEl', { static: true }) searchPopupEl: ElementRef;
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('searchInput') searchInput: ElementRef;
  @ViewChild('searchContainer') searchContainer: ElementRef;
  @ViewChild('searchInputForAddMenu', { static: false }) searchInputForAddMenu: ElementRef;
  @Output() onOpenAIModal: EventEmitter<any> = new EventEmitter();
  @Output() onCloseAIModal: EventEmitter<any> = new EventEmitter();
  @Output() onOpenPasswordGenerateModal: EventEmitter<any> = new EventEmitter();


  @Input() navigationType: 'sidebar' | 'topbar' = 'topbar';
  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isSearchOptionMobileView();
  }

  public pathSubFolder = isDevMode() ? '' : '../../v4';
  actionsByElement = new Map<HTMLElement, Subscription>();

  $el: any;
  config: any;
  configData: any;
  router: Router;
  user: any;
  theme: string;
  isDark: boolean = false;
  accessLevel: number = 0;
  showAdminSettings: boolean = false;
  unquieTypes: any[];
  searchMethod: string = SearchType.QUICK;
  searchPopupOpen: Subject<boolean>;
  searchResult: any[];
  tabResult: any[];
  currentCompanyName: string;
  selectedType: any = {};
  selectedCompany: any = {};
  isAll: boolean = true;
  searchKey: string = '';
  loading: boolean = false;

  searchObject: string = '';

  addPermissions: boolean;
  showRecentCompanyList: boolean = false;
  recentCompanyList: any[] = [];
  accessedCompanyList: any[] = [];
  currentCompany: any;
  currentCompanyShow: boolean = false;
  criticalObj: any;
  showDetails: boolean = false;
  objectId: any;
  adminMenu: AdminMenuModel;
  filteredAdminMenu: AdminMenuModel;
  adminSearchKey: string;
  expirations: Expiration[];
  selectedLI: number = 0;

  importTypes$ = this.layoutService.importTypes$;

  private _subscriptions = new Subscription();
  //public externalLinks: Link[] = [];
  public externalLinks: any;

  public externalGroups: [];

  hideHelp: boolean = false;

  canShowFormNav: boolean = false;
  public addObjectOptions: ImportType[];

  public advancedSearchType: typeof AdvancedSearchType = AdvancedSearchType;
  public searchMethodOption: typeof SearchType = SearchType;

  public settings: any;

  private paramsSub: Subscription;
  logoPath: any;
  iconPath: any;
  baseURL: any;
  loginSettings: any;

  crawl: boolean = false;

  isMobileSearch: boolean = false;

  tempCrawl: boolean = false;


  public addObjectOptionWithType: any[] = [];
  public addObjectOptionWithTypeView: any[] = [];

  isAllowToAddUser: boolean = false;

  sortMethod: string = "alphabetical";
  sortMethodText: any = "";
  appComponent: any;

  showSubItem: boolean = false;

  menuSearchValue: boolean = false;

  tabWiseData: any[] = [];
  addObjectExternalLinksAdminMenuList: any;

  constructor(
    private cdref: ChangeDetectorRef,
    el: ElementRef,
    config: AppConfig,
    router: Router,
    private modalService: BsModalService,
    private storageManager: LocalStoreManager,
    private layoutService: LayoutService,
    private currentCompanyService: CurrentCompanyService,
    private sidebarService: SidebarService,
    private navbarService: NavbarService,
    private _utilities: Utilities,
    private sharedService: SharedService,
    private _toastrService: ToastrService,
    private translate: TranslateService,
    private route: ActivatedRoute,
    private loader: LoaderService,
    private bsModalService: BsModalService,
    private store: Store,
    private guidedTourService: GuidedTourService,
    configData: AppConfig,
    private _componenRegistryService: ComponenRegistryService,
    private helper: Helpers,
    private activatedRoute: ActivatedRoute
  ) {
    this.isSearchOptionMobileView();
    this.$el = jQuery(el.nativeElement);
    this.config = config.getConfig();
    this.configData = configData;
    this.router = router;
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.theme = (localStorage.getItem('dark-theme') === 'true') ? 'dark' : 'light';
    this.hideHelp = localStorage.getItem('hideHelp') === 'true' ? true : false;
    this.isDark = this.theme == 'dark' ? true : false;
    this.addPermissions = this.user.addpermissions === true ? true : false;
    this.searchPopupOpen = this.navbarService.getSearchPopupOpenSubject();
    this.baseURL = this.config.rootURL;
    this.checkCriticalObj();
    this.getExternalLinks();

    
    //this.sortMethodText = this.translate.get('langSortByAlphabetical').toPromise();

  }

  @HostListener('window:keyup', ['$event'])
  keyEvent(event: KeyboardEvent) {
    if (event.keyCode === 27) {
      const searchPopup = document.querySelector('#searchpopup');
      if (searchPopup.classList.contains('menupopupshow')) {
        this.togglesearchoption();
      }

      const adminMenuPopup = document.querySelector('#admin-menu');
      if (adminMenuPopup.classList.contains('menupopupshow')) {
        this.toggleAdminMenu();
      }

      this.clearSearchListing();
    }
  }

  @HostListener('document:mousedown', ['$event'])
  onClick(event): void {
    if (this.searchContainer && !this.searchContainer.nativeElement.contains(event.target)) {
      this.clearSearchListing();
    }
  }


  private getExternalLinks(): void {
      let response = this.addObjectExternalLinksAdminMenuList?.ExternalLinks || [];
      this.storageManager.sessionStorageSetItem(this.config.settings.cacheKeys.externalLinks,response)
      this.externalLinks = response;
      if (this.externalLinks) {
        this.externalLinks.map(x => {
          if (x.Links) {
            x.Links = x.Links.sort((a: any, b: any) => (a.LinkID > b.LinkID) ? 1 : -1);
          }
        });

        this.externalLinks.map(x => {
          if (x.Links) {
            x.Links.map(l => {
              l.LinkTarget = l.LinkTarget || ""
            })
          }
        })
      }
  }

  /**
   * Subscribe to changes to the current company store slice.
   */
  subscribeCurrentCompany() {
    const sub = this.store.select((s: any) => {
      return s.companies.currentCompany;
    }).subscribe((company: CurrentCompany) => {
      if (company) {
        this.currentCompanyName = company.Company;
        this.selectedCompany.id = company.CompanyID;
        this.selectedCompany.name = company.Company;
      } else {
        this.selectedCompany = {};
        this.currentCompanyName = '';
      }

      if (this.user.GlobalSearch && (this.user.CompanyPullDown && this.user.CompanyPullDown == 'All')) {
        this.selectedCompany = {};
      } else {
        if (company) {
          const clientId = company.CompanyID;
          const selectedCompanyName = company.Company;
          if (this.selectedCompany) {
            this.selectedCompany.id = clientId;
            this.selectedCompany.name = selectedCompanyName;
          }
        }
      }
    });

    this._subscriptions.add(sub);
  }

  updateSettings() {
    try {
      var self = this;
      var setting = GlobalConstants.settings;
      var applySetting = function () {
        if (setting) {
          if (setting.image && setting.icon) {
            self.logoPath = self.baseURL + setting.image;
            self.iconPath = self.baseURL + setting.icon;
            self.loginSettings = setting;
            self.settings = setting;
          }
          else {
            self.logoPath = 'assets/images/itportal-small-v4.png';
            self.iconPath = 'assets/images/icon.png';
          }
        }
        else {
          self.logoPath = 'assets/images/itportal-small-v4.png';
          self.iconPath = 'assets/images/icon.png';
        }

        self.cdref.detectChanges();
      }

      if (setting == null || setting == undefined) {
        this.layoutService.getSettings().subscribe(response => {
          GlobalConstants.settings = response;
          setting = response;
          applySetting();
        }, error => {
          throw error;
        });
      }
      else {
        applySetting();
      }
    }
    catch {

    }
  }

  toggleSidebar(): void {
    this.toggleSidebarEvent.emit();
  }

  toggleAdminMenu(): void {
    jQuery('#admin-menu').toggleClass('menupopupshow');
    jQuery("#adminSearchKey").focus();

    const navbar = document.querySelector('#navbar') as HTMLElement;
    if (document.querySelector('#admin-menu').classList.contains('menupopupshow')) {
      navbar.style.zIndex = '2';
    } else {
      navbar.style.zIndex = '1';
    }
  }

  public navigateTo(link: string) {
    if (link === '#') {
      return;
    }

    this.toggleAdminMenu();
    if (GlobalConstants.clientId)
      this.router.navigate(['/app/admin-settings/' + link], { queryParams: { ClientID: GlobalConstants.clientId } });
    else
      this.router.navigate(['/app/admin-settings/' + link]);
  }

  toggleglobemenu(): void {
    // this.toggleClassmenuevent.emit(null);
    jQuery('#globemenu').toggleClass('menupopupshow');
  }
  toggleClassuseroption(): void {
    jQuery('#useroption').toggleClass('menupopupshow');
  }

  togglesearchoption(type?: string): void {
    jQuery('#searchpopup').toggleClass('menupopupshow');
    this.onSideBarOpenClose.emit(type);
    this.isMobileSearch = true;
    this.tabResult = [];
    this.unquieTypes = [];
    if (document.querySelector('#searchpopup').classList.contains('menupopupshow')) {
      var ele = $('#search').focus();
      this.$el.find('#search').focus();
    }
    else {
      var ele = $('#serchPortal').focus();
    }
    //localStorage.removeItem('searchType');
    this.selectedType = undefined;
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.user.GlobalSearch) {
      this.selectedCompany = {}
    } else {
      const clientId = GlobalConstants.clientId;
      const selectedCompanyName = GlobalConstants.companyName;
      if (this.selectedCompany) {
        this.selectedCompany.id = clientId;
        this.selectedCompany.name = selectedCompanyName;
      };
    }

    this.sharedService.handleNavbarState();
  }

  onDashboardSearch(f): void {
    this.router.navigate(['/app', 'extra', 'search'], { queryParams: { search: f.value.search } });
  }

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(res => {
      if (res && res?.data) {
        this.addObjectExternalLinksAdminMenuList = res.data;
      }
    })
    this.appComponent = this._componenRegistryService.getComponent('app_component');
    $("#adminSearchKey").attr("name", Math.random().toString(36).replace(/[^a-z]+/g, '').substr(2, 10));
    var serviceArea = localStorage.getItem("serviceArea");
    if (((serviceArea && serviceArea.toLowerCase() == "kb")
      || this.config.rootURL.toLowerCase().includes("kb.siportal.com"))) {
      //this.getExpirations();
    }

    const currentCompanySub = this.currentCompanyService.currentCompany$
      .pipe(
        // Ignore companies that don't have name and id
        filter(company => !company ? true : (company && company.clientId !== '' && company.companyName !== '')),
        // Consider equal if prev and curr exist and clientId is equal
        distinctUntilChanged((prev, curr) => prev && curr && prev.clientId === curr.clientId),
        // Also consider equal if both are null
        distinctUntilChanged((prev, curr) => prev === null && curr === null),
      )
      .subscribe(company => {
        if (company && company.clientId.length > 0) {
          //this.getExpirations(company.clientId);
        }
        else {
          //this.getExpirations();
        }
      });
    this._subscriptions.add(currentCompanySub);

    if (this.user.AccessLevel != 100 && this.user.FormsAdmin == true)
      this.canShowFormNav = true;
    else
      this.canShowFormNav = false;

    this.getMenu(false);

    if (this.user.AccessLevel === 100) {
      this.isAllowToAddUser = true;
    }
    else {
      if (this.user && this.user.hasOwnProperty('addCLient')) {
        if (this.user.addCLient == true)
          this.isAllowToAddUser = true;
        else
          this.isAllowToAddUser = false;
      } else
        this.isAllowToAddUser = false;
    }

    setTimeout(() => {
      const $chatNotification = jQuery('#chat-notification');
      $chatNotification.removeClass('hide').addClass('animated fadeIn')
        .one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend animationend', () => {
          $chatNotification.removeClass('animated fadeIn');
          setTimeout(() => {
            $chatNotification.addClass('animated fadeOut')
              .one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd' +
                ' oanimationend animationend', () => {
                  $chatNotification.addClass('hide');
                });
          }, 8000);
        });
      $chatNotification.siblings('#toggle-chat')
        .append('<i class="chat-notification-sing animated bounceIn"></i>');
    }, 4000);

    this.$el.find('.input-group-addon + .form-control').on('blur focus', function (e): void {
      jQuery(this).parents('.input-group')
      [e.type === 'focus' ? 'addClass' : 'removeClass']('focus');
    });
    this.accessLevel = this.user.AccessLevel;
    if (this.accessLevel === 100) {
      this.getAdminMenu();
      this.showAdminSettings = true;
    }

    this.navbarService.getSearchMethod().subscribe(res => {
      var searchMethod = localStorage.getItem("searchMethod");
      if (searchMethod) {
        this.user.DefaultSerchType = searchMethod;
        this.searchMethod = searchMethod;
        if (this.searchMethod == SearchType.ONE_TIME_CRAWL) {
          this.searchMethod = SearchType.QUICK;
        }
      }
    });

    var sortMethod = localStorage.getItem("sortMethod");
    if (sortMethod) {
      this.user.DefaultSortMethod = sortMethod;
      this.sortMethod = sortMethod;
    }

    // watch search popup
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        const el: HTMLElement = mutation.target as HTMLElement;
        const isPopupOpen = el.classList.contains('menupopupshow');
        this.searchPopupOpen.next(isPopupOpen);

        var searchMethod = localStorage.getItem("searchMethod");
        if (searchMethod) {
          this.user.DefaultSerchType = searchMethod;
          this.searchMethod = searchMethod;
          if (this.searchMethod == SearchType.ONE_TIME_CRAWL) {
            this.searchMethod = SearchType.QUICK;
          }
        }

      });
    });

    mutationObserver.observe(this.searchPopupEl.nativeElement, {
      attributes: true
    });

    this.searchPopupOpen.subscribe(res => {
      if (res) {
        const searchType = localStorage.getItem('searchType');
        if (searchType) {
          this.selectedType = {};
          this.selectedType.Type = searchType;
        }

        this.tabResult = [];
        //this.searchResult = [];

        const companyName = GlobalConstants.companyName;
        if (companyName) {
          this.currentCompanyName = companyName;
          this.selectedCompany.id = GlobalConstants.clientId;
          this.selectedCompany.name = companyName;
        } else {
          this.selectedCompany = {};
          this.currentCompanyName = '';
        }

        this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        if (this.user.GlobalSearch && (this.user.CompanyPullDown && this.user.CompanyPullDown == "All")) {
          this.selectedCompany = {}
        } else {
          const clientId = GlobalConstants.clientId;
          const selectedCompanyName = GlobalConstants.companyName;
          if (this.selectedCompany) {
            this.selectedCompany.id = clientId;
            this.selectedCompany.name = selectedCompanyName;
          };
        }


      }
    });

    this.getRecentCompanyList();

    const leftMenyDataSub = this.sidebarService
      .leftMenuData$
      .pipe(
        filter(response => !!response)
      )
      .subscribe(
        (response) => {
          this._onMenuUpdate(response);
        },
        error => {
          console.log('error: ', error);
          this.loader.hide();
        }
      );

    this._subscriptions.add(leftMenyDataSub);

    //const getSettingsSub = this.layoutService.getSettings().subscribe((settings) => {
    //  this.settings = settings;
    //});

    this.subscribeRefreshExternalLinks();
    this.subscribeupdateSettings();
    // this._subscriptions.add(getSettingsSub);

    this.paramsSub = this.route.queryParams.subscribe(params => {
      if (params['import'] && (params['import'] == true || params['import'] == 'true')) {
        var self = this;
        setTimeout(function () {
          self.showImportPopup();
        }, 2000);
      }
    });

    //this.getPageSettings();

    this.helper.extractExpirationData.subscribe(res => {
      let expirations = this.sharedService.getExpirationData();
      this.expirations = [];
      if (expirations) {
        this.expirations = expirations.map(e => ({
          ...e,
          title: e.title.trim(),
          url: `/app/${e.title.toLowerCase()}`
        }));
      }
    })
  }

  ngOnDestroy() {
    this._subscriptions.unsubscribe();
  }

  ngAfterViewInit() {
    this.searchInput.nativeElement.focus();
  
  }


  ngAfterViewChecked() {
    this.hideHelp = localStorage.getItem('hideHelp') ? true : false;
    /* Ayaz - Feb 17 2021 - I am unable to find any reference that sets localstorage refreshMenu item. 
    const refresh = localStorage.getItem('refresMenu') ? true : false;
    if (refresh) {
      localStorage.removeItem('refresMenu');
      this.refreshMenu.emit();
    }
    */
  }

  private subscribeRefreshExternalLinks() {
    const sub = this.navbarService.refreshExternalLinks
      .subscribe(() => {
        this.getExternalLinks();
      });

    this._subscriptions.add(sub);
  }

  private getAdminMenu() {
      let response = this.addObjectExternalLinksAdminMenuList?.AdminSettingsMenu || {};
      this.adminMenu = JSON.parse(JSON.stringify(response));
      this.filteredAdminMenu = JSON.parse(JSON.stringify(response));
      sessionStorage.setItem(this.config.settings.cacheKeys.adminSettingMenu,JSON.stringify(response));
      if (this.filteredAdminMenu && this.filteredAdminMenu.MenuItems) {
        var recoveryPurgeIndex = this.filteredAdminMenu.MenuItems.findIndex((item) => item.Text == 'Recovery & Purge');
        if (recoveryPurgeIndex != -1 && (this.filteredAdminMenu.MenuItems[recoveryPurgeIndex] && this.filteredAdminMenu.MenuItems[recoveryPurgeIndex].MenuItems)) {
          var formsIndex = this.filteredAdminMenu.MenuItems[recoveryPurgeIndex].MenuItems.findIndex((item) => item.Link.includes('forms'));
          if (formsIndex != -1) {
            this.filteredAdminMenu.MenuItems[recoveryPurgeIndex].MenuItems[formsIndex].Text = 'Forms';
            this.filteredAdminMenu.MenuItems[recoveryPurgeIndex].MenuItems[formsIndex].Description = 'Forms';
          }
        }
      }

      if (response && response['UnusedTypes']) {
        if (!this.appComponent)
          this.appComponent = this._componenRegistryService.getComponent('app_component');
        if (this.appComponent) {
          var self = this;
          setTimeout(function () {
            self.appComponent.showUnUsedTypePopup(response['UnusedTypes']);
          }, 1500)
        }
      }

    this.showPortalErrorWarnings();
  }

  public searchAdminMenu(event) {
    if (this._utilities.isNullOrWhiteSpace(this.adminSearchKey)) {
      this.filteredAdminMenu = JSON.parse(JSON.stringify(this.adminMenu));
      return;
    }

    const searchKey = this.adminSearchKey.toLowerCase();
    for (let i = 0; i < this.adminMenu.MenuItems.length; i++) {
      const element: MenuItem = JSON.parse(JSON.stringify(this.adminMenu.MenuItems[i]));
      const filtered: MenuItem[] = element.MenuItems.filter(j => {
        if (j.Text.toLowerCase().includes(searchKey)
          || (j.Description && j.Description.toLowerCase().includes(searchKey))) {
          return j;
        }
      });
      this.filteredAdminMenu.MenuItems[i].MenuItems = filtered;
    }
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  setSearchMethod(method: string, oneTimeCrawlSearch: boolean) {
    this.searchMethod = method;
    this.user.DefaultSearchType = method;
    if (this.searchMethod == "crawl") {
      this.crawl = true;
    }
    else {
      this.crawl = false;
    }
    if (this.searchKey) this.search(this.searchKey, oneTimeCrawlSearch);

    localStorage.setItem("searchMethod", this.searchMethod);
  }

  setSelectedCompany(company: string) {
    if (company === 'current') {
      this.user.GlobalSearch = false;
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(this.user));

      const clientId = GlobalConstants.clientId;
      const selectedCompanyName = GlobalConstants.companyName;
      this._utilities.updateUserLocalStorageKey('CompanyPullDown', 'Current');
      this.rememberCompanyPullDown(clientId);
      if (clientId && selectedCompanyName) {
        this.selectedCompany.id = clientId;
        this.selectedCompany.name = selectedCompanyName;
      }

    } else if (company === 'all') {
      this.user.GlobalSearch = true;
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(this.user))
      this._utilities.updateUserLocalStorageKey('CompanyPullDown', 'All');
      this.selectedCompany = {};
      this.rememberCompanyPullDown(0);
    }

    if (this.searchKey) this.search(this.searchKey);
  }

  search(event, oneTimeCrawlSearch?: boolean, method?: string) {
    if (event && (event.key == 'ArrowDown' || event.key == 'ArrowDown')) 
      return

    this.selectedLI = 0;
    if (typeof event === 'string')
      this.searchKey = event;
    else
      this.searchKey = event.target.value;

    // Override default method if argument is present
    const searchMethod = method ? method : this.searchMethod;
    if (searchMethod == "crawl") {
      this.crawl = true;
    }
    else {
      this.crawl = false;
    }
    setTimeout(() => {
      if (this.searchKey) {
        if (this.searchKey.trim().length < 2) {
          this._toastrService.error('Please enter more than one character', '', { positionClass: 'toast-top-left' });
          return;
        }
        this.loader.show();

        this.tabResult = [];
        this.searchResult = [];
        this.selectedType = undefined;

        let company = null;
        try {
          //company = JSON.parse(localStorage.getItem(KEYS.CURRENT_COMPANY));
          this.currentCompanyName = GlobalConstants.companyName ? GlobalConstants.companyName : '';
          this.selectedCompany.id = GlobalConstants.clientId ? GlobalConstants.clientId : '';
          this.selectedCompany.name = GlobalConstants.companyName ? GlobalConstants.companyName : '';
          //if (company) {
          //  this.currentCompanyName = company.Company;
          //  this.selectedCompany.id = company.CompanyID;
          //  this.selectedCompany.name = company.Company;
          //} else {
          //  this.selectedCompany = {};
          //  this.currentCompanyName = '';
          //}
        }
        catch (err) {
          console.error(err);
        }

        if (this.user.GlobalSearch && (this.user.CompanyPullDown && this.user.CompanyPullDown == 'All')) {
          this.selectedCompany = {};
        } else {
          if (company) {
            const clientId = company.CompanyID;
            const selectedCompanyName = company.Company;
            if (this.selectedCompany) {
              this.selectedCompany.id = clientId;
              this.selectedCompany.name = selectedCompanyName;
            }
          }
        }

        const searchType = (this.selectedType && this.selectedType.Type) || 'ALL';

        this.layoutService.search(this.searchKey, searchType, searchMethod, this.selectedCompany.id
        ).subscribe(async response => {
          this.loader.hide();

          // Unique types
          this.unquieTypes = [];
          response.forEach((item) => {
            var className = (item && item.ObjectClassName) ? item.ObjectClassName : item.className;
            var classID = (item && item.ObjectClassID) ? item.ObjectClassID : item.classid;

            if (this.unquieTypes && this.unquieTypes.length > 0) {
              var isTypeAdded = this.unquieTypes.find((x) => x.Type == item.itemType);
              if (!isTypeAdded) {
                this.unquieTypes.push({ Type: item.itemType, Icon: item.icon });
                this.addClassInUnquie(item, className, classID);
              }
              else {
                this.addClassInUnquie(item, className, classID);
              }
            }
            else {
              this.unquieTypes.push({ Type: item.itemType, Icon: item.icon });
              this.addClassInUnquie(item, className, classID);
            }
          });
          //this.unquieTypes = Array.from(new Set(response.map(x => x.itemType))).map(item => {
          //  const icon = response.find(x => x.itemType == item).icon;
          //  return {
          //    Type: item,
          //    Icon: icon
          //  };

          //});

          //var result = _.orderBy(response, ['NumberOfVisit', 'name'],
          //  ['desc', 'asc']);

          this.searchResult = response.map(r => ({
            ...r,
            isCompany: r.itemType == "Company" ? 1 : 0,
            searchType: SearchType.NORMAL,
          }));

         
          if (searchMethod !== SearchType.CRAWL) {
            this.searchResult.unshift({
              icon: 'fas fa-bug',
              caption: this.searchResult.length === 0
                ? await this.translate.get('langCrawlNotFound').toPromise()
                : await this.translate.get('langCrawlFound').toPromise(),
              itemType: SearchType.CRAWL,
              searchType: SearchType.ONE_TIME_CRAWL,
            });
          }

          if ((searchMethod === SearchType.CRAWL || searchMethod === SearchType.ONE_TIME_CRAWL) && this.searchResult.length === 0) {
            this.searchResult.unshift({
              icon: '',
              caption: await this.translate.get('langCrawlNoResults').toPromise(),
              itemType: null,
              searchType: null
            });
          }

          if (oneTimeCrawlSearch) {
            this.searchMethod = SearchType.QUICK;
          }

          this.isAll = true;
          this.tabResult = this.searchResult;
          this.doSortSearch(this.sortMethod);
          $(".topbar-dropdown-menu").removeClass('show');
          this.searchResultEvent.emit(this.searchResult);

        }, error => {
          console.log('error', error);
          this.loader.hide();
        });
      }
    }, 100);
  }
  addClassInUnquie(item, className, classID) {
    if ((item.ObjectClassName && item.ObjectClassID) || (item.className && item.classid)) {
      var isTypeAdded = this.unquieTypes.find((x) => x.className == className);
      if (!isTypeAdded) {
        this.unquieTypes.push({ Type: className, Icon: item.icon, classID: classID, className: className });
      }
    }
  }
  public handleSearching(event): void {
    if (this._utilities.isNullOrWhiteSpace(this.searchInput.nativeElement.value) || event.keyCode === 27) {
      return;
    }

    const searchValue: string = this.searchInput.nativeElement.value;

    // Case for company search
    if (/^\/app\/company=(\w+\s?)+$/.test(searchValue)) {
      // If company search
      const parts = searchValue.split(/^\/app\/company=(\w+\s?)+$/).filter(p => p.length > 0);
      if (parts.length > 0) {
        localStorage.removeItem(KEYS.ADD_OBJECT_URL);
        const searchTerm = parts[0];
        this.layoutService.search(`company\\${searchTerm}`, 'ALL', SearchType.QUICK)
          .pipe(
            take(1),
          )
          .subscribe((response: CLISearchResult[]) => {
            this.handleCliSearchResponse(response);
          });
      }
    }
    // Not a CLI search
    else if (!this.searchInput.nativeElement.value.includes('\\')) {
      localStorage.removeItem(KEYS.ADD_OBJECT_URL);
      if (this.tempCrawl) {
        this.searchMethod = "quick";
        this.search(event);
      } else {
        this.user.DefaultSearchType = this.searchMethod;
        this.search(event);
      }
    }
    // CLI search
    else if (this.searchInput.nativeElement.value.includes('\\') && event.key === 'Enter') {
      var self = this;
      var doCLISearch = function () {
        self.layoutService.search(self.searchInput.nativeElement.value, 'ALL', SearchType.QUICK)
          .pipe(
            take(1),
          )
          .subscribe((response: CLISearchResult[]) => {
            self.handleCliSearchResponse(response);
          });
      }

      var searchCLI = this.searchInput.nativeElement.value.split("\\");
      localStorage.removeItem(KEYS.ADD_OBJECT_URL);
      if (searchCLI.length >= 1) {
        if (searchCLI[0].toLowerCase() == "key" || searchCLI[0].toLowerCase() == "keyword") {
          if (this.searchMethod != 'crawl') {
            this.tempCrawl = true;
          } else {
            this.tempCrawl = false;
          }
          this.searchMethod = "crawl";
          this.crawl = true;
          this.search(searchCLI[searchCLI.length - 1].toString());
        }
        else {
          doCLISearch();
        }
      }
      else {
        doCLISearch();
      }
    }
  }

  /**
   * Handles the response given back from the search.
   * 
   * @param response is the response from the CLI search
   */
  handleCliSearchResponse(response: CLISearchResult[]) {
    if (response.length === 0) {
      this._toastrService.warning(`No results for CLI Command: ${this.searchInput.nativeElement.value}`);
    } else if (response.length === 1) {
      let url = response[0].url;
      if (response[0].url && response[0].url.includes('companies')) {
        if (response[0].name)
          this.currentCompanyService.setCurrentCompany(response[0].id, response[0].name);
        else
          this.currentCompanyService.setCurrentCompany(response[0].clientId, response[0].clientName);
      }
      if (response[0].redirectSearchParam !== '' && response[0].redirectSearchValue !== '') {
        url += `${url.includes('?') ? '&' : '?'}${response[0].redirectSearchParam}=${response[0].redirectSearchValue}`;
      }
      this.searchInput.nativeElement.value = '';

      // Exception for type IDs
      if (response[0].redirectSearchParam === 'TypeIDs') {
        const { redirectType: Type, redirectSearchValue: TypeIDs } = response[0];
        this.router.navigate([`/${response[0].url}`], { state: { TypeIDs, Type } });
      }
      else if (response[0].redirectSearchParam === 'TypeID') {
        const { redirectSearchValue: TypeID } = response[0];
        this.router.navigate([`/${response[0].url}/${TypeID}`], { state: { TypeID } });
      }
      else {
        // this.router.navigate([`/${response[0].url}`], { state: { Search: response[0].redirectSearchValue }});
        if (response[0].redirectSearchValue) {
          this.router.navigate([`/${response[0].url}`], { queryParams: { Search: response[0].redirectSearchValue } });
        }
        else {
          this.router.navigate([`/${response[0].url}`]);
        }
      }
    }
  }

  tab(item) {
    this.selectedType = item;
    if (item != '' && this.searchResult) {
      if (item.classID && item.className) {
        this.tabWiseData = this.searchResult.filter(x => x.ObjectClassName == item.className || x.className == item.className);
        this.tabResult = this.searchResult.filter(x => x.ObjectClassName == item.className || x.className == item.className);
      } else {
        this.tabWiseData = this.searchResult.filter(x => x.itemType == item.Type);
        this.tabResult = this.searchResult.filter(x => x.itemType == item.Type);
      }

      this.tabResult.unshift({
        icon: 'fas fa-table',
        caption: this.translate.instant('langDataGrid'),
        itemType: SearchType.DATAGRID,
        searchType: SearchType.DATAGRID,
        url: this.tabResult[0]['url']
      });

      this.tabWiseData.unshift({
        icon: 'fas fa-table',
        caption: this.translate.instant('langDataGrid'),
        itemType: SearchType.DATAGRID,
        searchType: SearchType.DATAGRID,
        url: this.tabWiseData[0]['url']
      });

    }
     
    else if (item == '' && this.searchKey) {
      this.search(this.searchKey);
    } else this.tabResult = this.searchResult;

    this.doSortSearch(this.sortMethod)
  }

  getSearchLink(result) {
    if (result.itemType == 'Company') {
      return [`/app/companies/${result.id}`];
    }
    else if (result.itemType == 'My Passwords') {
      return [`/app/my-portal/my-passwords/${result.id}`];
    }
    else {
      let clientId = 0;

      if (result.clientId != undefined)
        if (result.clientId != null && result.clientId != '')
          clientId = result.clientId;

      const url = `${result.url}/${clientId}/${result.id}`;

      return ["/" + url];
    }
  }

  public searchOneTimeCrawl(option: any): void {
    this.clearSearchListing();
    this.search(this.searchInput.nativeElement.value, true, SearchType.ONE_TIME_CRAWL);
  }

  public searchData(result): void {
    if (result.itemType === null) {
      this.clearSearchListing();
      return;
    }

    if (result.searchType === SearchType.ONE_TIME_CRAWL) {
      this.searchMethod = SearchType.ONE_TIME_CRAWL;
      this.setSearchMethod(this.searchMethod, true);
      return;
    }
    else if (result.itemType === SearchType.CRAWL) {
      this.searchMethod = SearchType.CRAWL;
      this.setSearchMethod(result.itemType, false);
      return;
    }

    this.searchResult = [];
    this.searchResultEvent.emit(this.searchResult);
    this.searchKey = '';
    this.searchInput.nativeElement.value = '';
    // this.togglesearchoption();
    if (result.itemType == 'Company') {
      this.currentCompanyService.setCurrentCompany(result.id, result.name);
    } else {
      this.currentCompanyService.setCurrentCompany(result.clientId, result.clientName);

      let clientId = 0;

      if (result.clientId != undefined)
        if (result.clientId != null && result.clientId != '')
          clientId = result.clientId;

      const url = `${result.url}/${clientId}/${result.id}`;

      localStorage.setItem('searchUrl', url);

    }

    if (this.isMobileSearch) {
      this.togglesearchoption("Esc");
    }
    this.tabResult = [];
  }


  openContactInfo() {
    if (this.user.MyClientID && this.user.MyContactID)
      return ['/app/contacts', this.user.MyClientID, this.user.MyContactID];
    else
      return '';
  }

  logout() {
    this.layoutService.logout().subscribe(res => {
      // Clear all session storage variables
      const samlLoginData = localStorage.getItem(`SAML-${this.user.username}`);
      if (samlLoginData) {
        localStorage.removeItem('SAML-' + this.user.username);
      }
      sessionStorage.clear();
      localStorage.removeItem('requestedPage');
      localStorage.removeItem("serviceArea");
      localStorage.removeItem('ObjectTypeConfiguration');
      localStorage.removeItem('Tour');
      localStorage.removeItem('tour_demo');
      localStorage.removeItem(KEYS.ADD_OBJECT_URL)
      localStorage.removeItem(KEYS.SELECTED_SORTING + '_' + this.user.UserID);
      this.storageManager.clearAllSessionsStorage();
      this.router.navigate(['/login']);
    }, error => {
      console.log('error', error);
      this.loader.hide();
    });
  }

  help() {
    window.open('https://kb.siportal.com', '_blank');
  }

  hideHelpDescription() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideHelp = true;
            localStorage.setItem('hideHelp', 'true');
          } else {
            this.hideHelp = false;
            localStorage.removeItem('hideHelp');
          }
        }
      });
  }

  unHideHelp() {
    this.sharedService.unHideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideHelp = true;
            localStorage.setItem('hideHelp', 'true');
          } else {
            this.hideHelp = false;
            localStorage.removeItem('hideHelp');
          }
        }
      });
  }

  showImportPopup() {
    this.modalService.show(PortalImportModalComponent);
  }

  openCompany(company) {
    this.router.navigate(['app/companies/', company.CompanyID]);
  }

  removeCompany(company) {

    this.recentCompanyList = this.recentCompanyList.filter(x => x.CompanyID != company.CompanyID);
    if (this.currentCompany)
      this.recentCompanyList = this.recentCompanyList.filter(x => x.CompanyID != this.currentCompany.CompanyID);
    if (this.recentCompanyList.length < 1)
      this.showRecentCompanyList = false;

    this.accessedCompanyList = this.accessedCompanyList.filter(x => x.CompanyID != company.CompanyID || x.UserID != company.UserID);

    if (this.accessedCompanyList.length > 10) {
      this.accessedCompanyList = this.accessedCompanyList.slice(-10);
    }

    localStorage.setItem(KEYS.RECENT_COMPANY_LIST, JSON.stringify(this.accessedCompanyList));

    this.sharedService.updateRememberRecentCompanies(this.accessedCompanyList)
      .subscribe(response => {
        if (response.Status !== 'Success') {
          this._toastrService.error('Error while saving recent company list');
        }
      });
  }

  rememberCompanyPullDown(clientID) {
    this.sharedService.rememberCompanyPullDown(clientID)
      .subscribe(response => {
        if (response.success) {
          if (clientID) {
            this.user.CompanyPullDown = 'Current';
            this._utilities.updateUserLocalStorageKey('CompanyPullDown', 'Current');
          } else {
            this.user.CompanyPullDown = 'All';
            this._utilities.updateUserLocalStorageKey('CompanyPullDown', 'All');
          }
        }
      });
  }

  getRecentCompanyList() {
    if (localStorage.getItem(KEYS.CURRENT_COMPANY))
      this.currentCompany = JSON.parse(localStorage.getItem(KEYS.CURRENT_COMPANY));

    if (localStorage.getItem(KEYS.RECENT_COMPANY_LIST) !== null) {
      this.accessedCompanyList = JSON.parse(localStorage.getItem(KEYS.RECENT_COMPANY_LIST));
      this.recentCompanyList = this.accessedCompanyList.filter(x => x.UserID == this.user.UserID);

      if (this.router.url == '/app/dashboard' || this.user.CompanyPullDown === 'All') {
        this.currentCompanyShow = false;
      } else if (this.currentCompany) {
        this.currentCompanyShow = true;
        this.recentCompanyList = this.recentCompanyList.filter(x => x.CompanyID != this.currentCompany.CompanyID);
      }
      if (this.recentCompanyList.length > 0 && this.user.CompanyPullDown === 'Current')
        this.showRecentCompanyList = true;
      else
        this.showRecentCompanyList = false;

      this.recentCompanyList.reverse();

      if (this.recentCompanyList.length > 9)
        this.recentCompanyList = this.recentCompanyList.slice(0, 9);
    }

    this.checkCriticalObj();
  }

  checkCriticalObj() {
    const clientId = GlobalConstants.clientId;

    this.sidebarService.getLeftMenu(
      Number(
        GlobalConstants.clientId
      )
    );
  }

  get expirationCount() {
    if (this.expirations && this.expirations.length > 0) {
      return this.expirations.map(e => parseInt(e.count.toString())).reduce((e, acc) => acc + e);
    }
    else {
      return 0;
    }
  }

  private _onMenuUpdate(response) {
    if (response.Error && response.Error.search('logged') !== -1) {
      this.router.navigate(['/app/error']);
    } else if (response.AccessDenied) {

    } else {
      const res = response.filter(x => x.caption == 'Critical Objects').map(x => {
        x.subItems = x.subItems.map(subItem => {
          subItem.url = `/${subItem.url}`;

          return subItem;
        });

        return x;
      });

      if (res.length > 0)
        this.criticalObj = res[0];
      else
        this.criticalObj = false;
    }


  }

  navigateToV3(url) {
    jQuery('.sidebar').attr('style', 'z-index: -1 !important');
    jQuery('.widget').attr('style', 'z-index: -1 !important');
    this.iframeModal.show(this.config.rootURL + '/' + url);
  }

  refreshExternalLinks() {
    this.getExternalLinks();
  }


  public toggleDisplaySettings() {
    this.toggleDisplaySettingsEvent.emit();
  }

  myCompanies() {
    this.router.navigate(['/app/companies'], { queryParams: { My: 1 } })
  }

  public addObject(object: ImportType): void {
    $('.dropdown-plus').removeClass('show');
    if (object.Type === ImportTypeEnum.Import) {
      this.showImportPopup();
      return;
    }
    this.clearObjectLocalStorage();
    switch (object.Type) {
      case ImportTypeEnum.Account:
        this.router.navigate(['/app/add-account']);
        break;
      case ImportTypeEnum.Agreement:
        this.router.navigate(['/app/add-agreement']);
        break;
      case ImportTypeEnum.Configuration:
        this.router.navigate(['/app/add-configuration']);
        break;
      case ImportTypeEnum.ConfigObject:
        this.router.navigate(['/app/add-configuration']);
        break;
      case ImportTypeEnum.Cabinet:
        this.router.navigate(['/app/add-cabinets']);
        break;
      case ImportTypeEnum.Contact:
        this.router.navigate(['/app/add-contact']);
        break;
      case ImportTypeEnum.Client:
        this.router.navigate(['/app/add-company']);
        break;
      case ImportTypeEnum.Device:
        this.router.navigate(['/app/add-device']);
        break;
      case ImportTypeEnum.Document:
        this.router.navigate(['/app/add-document']);
        break;
      case ImportTypeEnum.Facility:
        this.router.navigate(['/app/add-facility']);
        break;
      case ImportTypeEnum.FormInstance:
        this.router.navigate(['/app/add-form']);
        break;
      case ImportTypeEnum.IPNetwork:
        this.router.navigate(['/app/add-ip-network']);
        break;
      case ImportTypeEnum.KB:
        this.router.navigate(['/app/add-kb']);
        break;
      case ImportTypeEnum.Site:
        this.router.navigate(['/app/add-site']);
        break;
      case ImportTypeEnum.CWCompany:
      case ImportTypeEnum.ConnectWise:
        this.router.navigate(['/app/add-company'], { queryParams: { Type: 'CW' } });
        break;
      case ImportTypeEnum.ATCompany:
      case ImportTypeEnum.Autotask:
        this.router.navigate(['/app/add-company'], { queryParams: { Type: 'AT' } });
        break;
      case ImportTypeEnum.Interaction:
        // Call modal
        this.bsModalService.show(AddInteractionComponent, { initialState: { title: 'Interaction' } });
        break;
    }
  }

  public navigateToAdvancedSearch() {
    this.router.navigate(['app/reports/advanced-search']);
    this.clearSearchListing();
  }

  public clearSearchListing(): void {
    if (!this.isMobileSearch)
      this.searchResult = [];

    this.searchResultEvent.emit(this.searchResult);
  }

  getQueryParams() {
    if (GlobalConstants.clientId) {
      return { ClientID: GlobalConstants.clientId };
    }
    else
      return {};
  }

  openIframe(link: Link) {
    this.iframeModal.show(link.Link);
  }
  openIframeLinkURL(linkURL) {
    $('#sidebar').css('display', 'none');
    this.iframeModal.show(linkURL);
  }

  get forcePortal4(): boolean {
    if (this.user
      && this.user.SiteForceUIVersion && this.user.SiteForceUIVersion === true) {
      return true;
    }
    return false;
  }

  getSimplifiedName(itemName: string): string {
    let name = '';

    switch (itemName) {
      case ObjectTypesEnum.ACCOUNT_TYPES:
        name = this.translate.instant('langAccounts');
        break;
      case ObjectTypesEnum.AGREEMENT_TYPES:
        name = this.translate.instant('langAgreements');
        break;
      case ObjectTypesEnum.COMPANY_TYPES:
        name = this.translate.instant('langCompanies');
        break;
      case ObjectTypesEnum.FORM_TYPES:
        name = this.translate.instant('langForms');
        break;
      case ObjectTypesEnum.CONTACT_TYPES:
        name = this.translate.instant('langContacts');
        break;
      case ObjectTypesEnum.CONFIGURATION_TYPES:
        name = this.translate.instant('langConfigurations');
        break;
      case ObjectTypesEnum.DEVICE_TYPES:
        name = this.translate.instant('langDevices');
        break;
      case ObjectTypesEnum.DOCUMENT_TYPES:
        name = this.translate.instant('langDocuments');
        break;
      case ObjectTypesEnum.KB_CATEGORIES:
        name = this.translate.instant('langKBs');
        break;
      case ObjectTypesEnum.FACILITY_TYPES:
        name = this.translate.instant('langFacilities');
        break;
      case ObjectTypesEnum.CREDENTIAL_TYPES:
        name = this.translate.instant('langCredentials');
        break;
      case ObjectTypesEnum.SKILL_TYPES:
        name = this.translate.instant('langSkills');
        break;
      default:
        name = itemName;
        break;
    }

    return name;
  }

  isSearchOptionMobileView() {
    if (jQuery("#searchpopup").hasClass("menupopupshow")) {
      this.isMobileSearch = true;
    }

    this.isMobileSearch = false;
  }


  public addObjectWithType(TypeID, Type, Item): void {
    $('.dropdown-plus').removeClass('show');
    this.searchInputForAddMenu.nativeElement.value = '';
    this.addObjectOptionWithTypeView = [];
    setTimeout(function () {
      $(document).ready(function () {
        $(".dropdown-menu-right").removeClass('show');
      });
    }, 100);
    if (TypeID) {
      switch (Type) {
        case ImportTypeEnum.Account:
          const AccountTypeID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.ACCOUNT_TYPE_ID, `${AccountTypeID}`)
          this.router.navigate(['/app/add-account', AccountTypeID]);
          break;
        case ImportTypeEnum.Agreement:
          const AgreementTypeID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.AGREEMENT_TYPE_ID, `${AgreementTypeID}`)
          this.router.navigate(['/app/add-agreement', AgreementTypeID]);
          break;
        case ImportTypeEnum.Configuration:
          const CONFIG_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.CONFIG_TYPE_ID, `${CONFIG_TYPE_ID}`)
          this.router.navigate(['/app/add-configuration', CONFIG_TYPE_ID]);
          break;
        case ImportTypeEnum.Contact:
          const CONTACT_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.CONTACT_TYPE_ID, `${CONTACT_TYPE_ID}`)
          this.router.navigate(['/app/add-contact', CONTACT_TYPE_ID]);
          break;
        case ImportTypeEnum.Client:
          const COMPANY_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.COMPANY_TYPE_ID, `${COMPANY_TYPE_ID}`)
          this.router.navigate(['/app/add-company', COMPANY_TYPE_ID]);
          break;
        case ImportTypeEnum.Device:
          const DEVICE_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.DEVICE_TYPE_ID, `${DEVICE_TYPE_ID}`)
          this.router.navigate(['/app/add-device', DEVICE_TYPE_ID]);
          break;
        case ImportTypeEnum.Document:
          const DOCUMENT_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.DOCUMENT_TYPE_ID, `${DOCUMENT_TYPE_ID}`)
          this.router.navigate(['/app/add-document', DOCUMENT_TYPE_ID]);
          break;
        case ImportTypeEnum.KB:
          const KB_CATEGORY_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.KB_CATEGORY_TYPE_ID, `${KB_CATEGORY_TYPE_ID}`)
          this.router.navigate(['/app/add-kb', KB_CATEGORY_TYPE_ID]);
          break;
        case ImportTypeEnum.Facility:
          const FACILITY_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.FACILITY_TYPE_ID, `${FACILITY_TYPE_ID}`)
          this.router.navigate(['/app/add-facility', FACILITY_TYPE_ID]);
          break;
        case ImportTypeEnum.Form:
          const FORM_TYPE_ID = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.FORM_TYPE_ID, `${FORM_TYPE_ID}`)
          this.router.navigate(['/app/add-form', 0, FORM_TYPE_ID]);
          break;
        case ImportTypeEnum.ConfigObject:
          const CONFIG_TYPE_IDs = TypeID ? TypeID : 0;
          localStorage.setItem(KEYS.CONFIG_TYPE_ID, `${CONFIG_TYPE_IDs}`)
          this.router.navigate(['/app/add-configuration', CONFIG_TYPE_IDs]);
          break;
      }
    }
    else
      this.addObject(Item);
  }

  clearObjectLocalStorage() {
    localStorage.removeItem(KEYS.ACCOUNT_TYPE_ID);
    localStorage.removeItem(KEYS.AGREEMENT_TYPE_ID);
    localStorage.removeItem(KEYS.CONFIG_TYPE_ID);
    localStorage.removeItem(KEYS.CONTACT_TYPE_ID);
    localStorage.removeItem(KEYS.COMPANY_TYPE_ID);
    localStorage.removeItem(KEYS.DEVICE_TYPE_ID);
    localStorage.removeItem(KEYS.DOCUMENT_TYPE_ID);
    localStorage.removeItem(KEYS.KB_CATEGORY_TYPE_ID);
    localStorage.removeItem(KEYS.FORM_TYPE_ID);
    localStorage.removeItem(KEYS.FACILITY_TYPE_ID);
  }

  getMenu(forceCall) {
    let types = this.addObjectExternalLinksAdminMenuList?.AddObject || [];
     this.layoutService.getImportTypesList(forceCall, types)
      .subscribe(types => { 
        this.storageManager.sessionStorageSetItem(this.config.settings.cacheKeys.addObjectLinks, types);
        this.addObjectOptions = types;
        this.addObjectOptions =
          this.addObjectOptions.filter(o => o.Type !== ImportTypeEnum.Relationships && o.Type !== ImportTypeEnum.Credentials);
        // Add CW or AT Companies when enabled.
        // Get Company entry index to insert it just below it
        const companyIndex = this.addObjectOptions.findIndex(o => o.Type === ImportTypeEnum.Company);

        //if (this.user && this.user.CW && this.user.CW === 'on') {
        //  const cwCompany = {
        //    Type: ImportTypeEnum.CWCompany,
        //    Title: this.translate.instant('langCWCompany'),
        //    Icon: 'fa fa-group',
        //    Description: ''
        //  };

        //  if (companyIndex) {
        //    this.addObjectOptions.splice(companyIndex, 0, cwCompany);
        //  }
        //  else {
        //    this.addObjectOptions.push(cwCompany);
        //  }
        //}

        // if (this.user && this.user.AT && this.user.AT === 'on') {
        //   const atCompany = {
        //     Type: ImportTypeEnum.ATCompany,
        //     Title: this.translate.instant('langATCompany'),
        //     Icon: 'fa fa-group',
        //     Description: ''
        //   };

        //   if (companyIndex) {
        //     this.addObjectOptions.splice(companyIndex, 0, atCompany);
        //   }
        //   else {
        //     this.addObjectOptions.push(atCompany);
        //   }
        // }

        this.addObjectOptionWithType = [];


        this.addObjectOptionWithType.push({
          Type: 'Import',
          Title: 'Import Options and More...',
          Icon: 'fa fa-edit',
          Description: '',
          Types: []
        });

        this.addObjectOptions.forEach((obj) => {
          this.addObjectOptionWithType.push({
            Type: obj[0].Type,
            Title: obj[0].Title,
            Icon: obj[0].Icon,
            Description: obj[0].Description,
            Types: obj[0].Types
          });
        });
        this.addObjectOptionWithType.push({
          Type: ImportTypeEnum.Interaction,
          Title: 'Interaction',
          Icon: 'fa fa-edit',
          Description: '',
          Types: []
        });
        this.importTypes$.next(types);
      });
  }

  getMenuOnTypeChange() {
    if (!GlobalConstants.typeChange) {
      this.getMenu(true);
      GlobalConstants.typeChange = false;
    }
    setTimeout(function () {
      document.getElementById("searchPortal").focus();
      $('.dropdown-menu-right').on('click', function (e) {
        e.stopPropagation();
      });
    }, 500);
  }

  removeExpirationAlert(item) {
    this.sharedService.removeExpirationAlerts(item.title, GlobalConstants.clientId)
      .subscribe(response => {
        if (response.Status == true) {
          this._toastrService.success(response.Message);
          this.expirations = this.expirations.filter(x => x.title != item.title);
        }
        else
          this._toastrService.error(this.translate.instant('langAlertsRemovedError'));
      });
  }

  searchDatagrid(result) {
    if (result.itemType === SearchType.CRAWL) {
      this.searchMethod = SearchType.CRAWL;
      this.setSearchMethod(result.itemType, false);
      return;
    }

    this.clearSearchListing();
    if (this.user.GlobalSearch == false) {
      if (GlobalConstants.clientId)
        this.router.navigate([result.url], { queryParams: { ClientID: GlobalConstants.clientId, Search: this.searchKey } });
      else
        this.router.navigate([result.url], { queryParams: { ClientID: 0, Search: this.searchKey } });
    }
    else
      this.router.navigate([result.url], { queryParams: { ClientID: 0, Search: this.searchKey } });
  }

  doSortSearch(method) {
    this.sortMethod = method;
    this.user.DefaultSortMethod = method;

    if (!this.selectedType)
      this.tabWiseData = [];

    if (this.sortMethod == "alphabetical") {
      this.sortMethodText = this.translate.instant('langSortByAlphabetical');
      if (this.tabWiseData == undefined || this.tabWiseData.length <= 0)
        var result = orderBy(this.searchResult, ['isCompany', 'name'], ['desc', 'asc']);
      else
        var result = orderBy(this.tabWiseData, ['isCompany', 'name'],
        ['desc', 'asc']);
    }
    else {
      this.sortMethodText = this.translate.instant('langSortByPopularity');
      if (this.tabWiseData == undefined || this.tabWiseData.length <= 0)
        var result = orderBy(this.searchResult, ['isCompany', 'NumberOfVisit'],
          ['desc', 'desc']);
      else 
        var result = orderBy(this.tabWiseData, ['isCompany', 'NumberOfVisit'], ['desc', 'desc']);
    }

    this.tabResult = result;
    this.cdref.detectChanges();

    localStorage.setItem("sortMethod", this.sortMethod);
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
    this.sharedService.updateSetting('Tour-' + this.user.username, data).subscribe(response => {
    }, error => {
      throw error;
    });
  }


  private subscribeupdateSettings() {
    const sub = this.navbarService.updateSettings
      .subscribe(() => {
        this.updateSettings();
      });

    this._subscriptions.add(sub);
  }

  public handleSearchingInAddMenu(event): void {
    if (this.searchInputForAddMenu.nativeElement.value) {
      this.menuSearchValue = true;
      this.addObjectOptionWithTypeView = [];
      this.addObjectOptionWithType.forEach((obj) => {
        var isvalue;
        if (obj.Type.toLowerCase().includes(this.searchInputForAddMenu.nativeElement.value.toLowerCase()) ||
          obj.Title.toLowerCase().includes(this.searchInputForAddMenu.nativeElement.value.toLowerCase())) {
          var objToStore = {
            Description: obj.Description, Icon: obj.Icon, Title: obj.Title, Type: obj.Type, Types: []
          }
          this.addObjectOptionWithTypeView.push(objToStore);
        }
        if (obj.Types && obj.Types.length > 0) {
          obj.Types.forEach((type) => {
            if (type.TypeName && (Number.isInteger(type.TypeName) || type.TypeName == true || type.TypeName == false)) {
              if (type.TypeName == this.searchInputForAddMenu.nativeElement.value)
                isvalue = type
            }
            else {
              if (type.TypeName && type.TypeName == this.searchInputForAddMenu.nativeElement.value
                || type.TypeName.includes(this.searchInputForAddMenu.nativeElement.value)
                || type.TypeName.toLowerCase().includes(this.searchInputForAddMenu.nativeElement.value)
                || type.TypeName.toLowerCase() == this.searchInputForAddMenu.nativeElement.value)
                isvalue = type
            }

            if (isvalue) {
              var tittle = obj.Type + ' - ' + isvalue.TypeName;
              var objToStore = {
                Description: obj.Description, Icon: obj.Icon, Title: tittle, Type: obj.Type, Types: [], TypeID: isvalue.TypeID
              }
              if (this.addObjectOptionWithTypeView.length > 0) {
                var checkValuethere = this.addObjectOptionWithTypeView.find((val) => val.TypeID == objToStore.TypeID);
                if (!checkValuethere)
                  this.addObjectOptionWithTypeView.push(objToStore);
              }
              else
                this.addObjectOptionWithTypeView.push(objToStore);
            }
          });
        }
      });
    }
    else {
      this.menuSearchValue = false;
      this.addObjectOptionWithTypeView = [];
    }
  }
  reconfigureITPortal() {
    window.open("https://kb.itportal.com/?U=nKSOOpOb");
  }

  openAIModal() {
    this.onOpenAIModal.emit();
  }

  closeOpenAPIModal() {
    this.onCloseAIModal.emit();
  }

  MyPasswordListShowHide() {
    const userData = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (userData && userData.GeneralDisabledFeatures && userData.GeneralDisabledFeatures.includes('MyPasswordList'))
      return false;
    else
      return true;
  }


  generatePassword() {
    this.navbarService.updateGeneratePassword('PasswordGenerate');
    this.onOpenPasswordGenerateModal.emit();
  }

  toggleSubMenu(item: any) {
    if ((item.MenuItems && item.MenuItems.length > 0) && this.showSubItem == false)
      this.showSubItem = true;
    else
      this.showSubItem = false;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const delta = 27;
    if (this.tabResult && this.tabResult.length > 0) {
      switch (event.key) {
        case 'ArrowUp':
          this.selectedLI = Math.max(0, this.selectedLI - 1);
          this.scrollToSelectedLi(delta);
          event.preventDefault();
          break;
        case 'ArrowDown':
          this.selectedLI = Math.min(this.tabResult && this.tabResult.length - 1, this.selectedLI + 1);
          this.scrollToSelectedLi(delta);
          event.preventDefault();
          break;
        case 'Enter':
          this.enterKey();
          break;
      }
    }
  }

  scrollToSelectedLi(delta: number) {
    const container = document.querySelector('.scrollable-container');
    if (!container) return;

    const selectedItem = document.querySelector('.scrollable-container .activeLi');
    if (!selectedItem) return;

    const containerRect = container.getBoundingClientRect();
    const selectedRect = selectedItem.getBoundingClientRect();
    const scrollOffset = selectedRect.top - containerRect.top - (containerRect.height - selectedRect.height) / 2;

    container.scrollTop += scrollOffset - delta;
  }

  enterKey() {
    if (this.selectedLI != 0) {
      var link = this.getSearchLink(this.tabResult[this.selectedLI]);
      this.router.navigateByUrl(link.toString());
      this.searchData(this.tabResult[this.selectedLI])
    }
    if (this.selectedLI == 0) {
      this.searchOneTimeCrawl(this.tabResult[this.selectedLI]);
    }
  }


  disableItems(itemName) {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user && current_user.GeneralDisabledFeatures) {
      if ((current_user.GeneralDisabledFeatures.includes('Contacts') && itemName.includes('Contacts')) ||
        (current_user.GeneralDisabledFeatures.includes('ConfigItems') && itemName.includes('Configurations')) ||
        (current_user.GeneralDisabledFeatures.includes('Sites') && (itemName.includes('Facilities') || itemName.includes('Sites') || itemName.includes('Cabinets'))) ||
        (current_user.GeneralDisabledFeatures.includes('Forms') && itemName.includes('Form Instances')))
        return true;
      else
        return false;
    }

    return false;
  }

  /**
  * Check if the login data contains property to show Portal Erroe/Warning sync message.
  */
  showPortalErrorWarnings() {
    
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    if (currentUser && currentUser.PortalErrors && currentUser.PortalErrors.length > 0) {
      currentUser.PortalErrors.forEach((item) => {
        var toastError = item.Text;
        if (item.URL) {
          toastError = `
      <div>
         <a href="${item.URL}" target="_blank" style="color: blue; text-decoration: underline;">${item.Text}</a>
      </div>`;
        }
        this._toastrService.error(toastError, item.Caption,
          {
            disableTimeOut: true,
            enableHtml: true,
            positionClass: 'toast-bottom-right',
          });
      })
    }

    if (currentUser && currentUser.PortalWarnings && currentUser.PortalWarnings.length > 0) {
      currentUser.PortalWarnings.forEach((item) => {
        var toastWarning = item.Text;
        if (item.URL) {
          toastWarning = `
      <div>
         <a href="${item.URL}" target="_blank" style="color: blue; text-decoration: underline;">${item.Text}</a>
      </div>`;
        }
        this._toastrService.warning(toastWarning, item.Caption,
          {
            disableTimeOut: true,
            enableHtml: true,
            positionClass: 'toast-bottom-right',
          });
      })

    }
  }

  get canShowTour() {
    const serviceArea = localStorage.getItem("serviceArea")?.toLowerCase();
    const isDemoArea = serviceArea === "demo";
    const isHostDemo = window.location.host.toLowerCase().includes("demo.itportal.com");
    const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;
    return isDemoArea && !isHostDemo && !isSmallScreen;
  }
}
