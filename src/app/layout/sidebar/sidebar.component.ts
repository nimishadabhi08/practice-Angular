import {
  Component,
  OnInit,
  AfterViewChecked,
  ElementRef,
  AfterViewInit,
  Output,
  EventEmitter,
  ViewChild,
  Renderer2,
  Inject,
  OnDestroy,
  HostListener,
  ViewChildren,
  QueryList,
  ChangeDetectorRef,
  Input
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Location, DOCUMENT } from '@angular/common';
import { AppConfig } from '../../app.config';
import { SidebarService } from './sidebar.service';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Subscription } from 'rxjs';
import { LayoutService } from '../layout.service';
import { ThemeConfigService } from '../../services/theme-config.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SharedService } from '../../shared/shared.service';
import { timer } from 'rxjs/internal/observable/timer';
import { SideMenuItem, SubItem } from '../../shared/models/menu-item.model';
import { SearchResultComponent } from './search-result/search-result.component';
import { walk } from '../utils/function.utils';
import { isEqual } from 'lodash';
import { LoaderService } from '../../components/loader/loader.service';
import { Store } from '@ngrx/store';
import { distinctUntilChanged } from 'rxjs/operators';
import { isOutOfViewport } from '../../core/helpers/viewport.utils';
import { MapService } from './maps/map.service';
import { TranslateService } from '@ngx-translate/core';
import { ComponenRegistryService } from '../../services/component-registry.service';
import { NavbarService } from '../navbar/navbar.service';
import { viewPointsList } from '../../portal/utils/menuList';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
const fireRefreshEventOnWindow = function () {
  const evt = document.createEvent('HTMLEvents');
  evt.initEvent('resize', true, false);
  window.dispatchEvent(evt);
};

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.template.html',
  styleUrls: ['./sidebar.style.scss'],
})

export class SidebarComponent implements OnInit, AfterViewInit, AfterViewChecked, OnDestroy {
  private _subscriptions = new Subscription();
  private static excludedMenuRIds = ['ListList'];
  private _actionsByElement = new Map<HTMLElement, Subscription>();
  @Output() updateSettings: EventEmitter<any> = new EventEmitter();
  @Output() modalEmit: EventEmitter<any> = new EventEmitter<any>();
  @Output() modalPasswordEmit: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('sidebarBgImage', { static: true }) sidebarBgImage: ElementRef;
  @ViewChild('topbarBgImage', { static: true }) topbarBgImages: ElementRef;
  @ViewChild('wrapper', { static: true }) wrapper: ElementRef;
  @ViewChildren('searchResult') searchResultComponents: QueryList<any>;
  isZoom: boolean = true;
  @HostListener('document:mousedown', ['$event']) onDocumentClick(event: MouseEvent): void {
    if (!(<HTMLElement>event.target).classList.contains('sidebar-search-input')
      && !(<HTMLElement>event.target).classList.contains('search-list')
      && !(<HTMLElement>event.target).classList.contains('result-list')
      && !(<HTMLElement>event.target).classList.contains('search-result-item')) {
      this.searchResultComponents.forEach(c => {
        c.searchResult = null;
      });
    }
  }

  @Input() type: 'sidebar' | 'topbar' = 'topbar';
  @Input() searchResultData: any = [];
  @Input() zoomed: any;
  @Input() topbarAlign: any;
  canCompact: boolean = true;
  options: any = {};
  showSidebar: boolean = false;
  canShowSideBar: boolean = true;
  hideSideBar: Boolean = false;
  layoutSub: Subscription;
  bgColor = 'black';
  bgImage = 'assets/images/sidebar-bg/01.jpg';
  topbarBgImage = 'assets/images/topbar-bg/01.jpg';
  themeConfig: any = {};
  baseURL: string;
  $el: any;
  config: any;
  configFn: any;
  router: Router;
  location: Location;
  menusList: SideMenuItem[];
  companyList: any;
  loading: boolean = false;
  isCompany: boolean = false;
  company: string;
  dashboard: string;
  adminSettings: string = 'Admin Settings';
  adminSettingList: any;
  clientCount: number = 0;
  clientId: number = 0;
  user: any;
  isCompanyUrl: any;
  loginSettings: any;
  logoPath: string;
  iconPath: string;
  canUpdateLeftMenuClientId: boolean = true;
  hoveredMenu: string;
  forceRefresh: boolean = false;
  isKBPortal: boolean = false;
  CenterLeftMenuLogo: boolean = false;
  timeStamp: any;
  directoryObject: SubItem;
  collapseObj: any;
  isRedirectDashboard: boolean = false;
  screenSizeSmall: boolean = false;
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    var width = window.innerWidth;
    if (width < 992) {
      this.canCompact = false;
      this.screenSizeSmall = true;
      if (!this.showSidebar)
        this.isCompanyInitalShow = true;
    }
    else {
      this.screenSizeSmall = false;
      this.isCompanyInitalShow = false;
      this.smallMenu = false;
      if (this.options.compactMenu === true)
        this.canCompact = true;
    }
  }

  appComponent: any;
  isSearchListClass: boolean = false;
  compactSidebar: boolean = false;
  smallMenu = false;
  compactMouseOverHeader: boolean = false;
  isFullLogo: boolean = true;
  isFocusSet: boolean = true;
  objectCounts: any[];
  CountsNew: any[];
  viewPointsList: Array<any> = viewPointsList;
  isCompanyInitalShow: boolean = false;
  menuItemListAll: boolean = false;
  isServiceAreaKB: boolean = false;
  activeLink: string = '';
  searchTerm: string = '';
  constructor(
    private cdRef: ChangeDetectorRef,
    config: AppConfig,
    el: ElementRef,
    router: Router,
    private route: ActivatedRoute,
    location: Location,
    protected sidebarService: SidebarService,
    private storageManager: LocalStoreManager,
    private currentCompanyService: CurrentCompanyService,
    private renderer: Renderer2,
    private layoutService: LayoutService,
    private themeConfigService: ThemeConfigService,
    protected sharedService: SharedService,
    private elementRef: ElementRef,
    private navbarService: NavbarService,
    @Inject(DOCUMENT) private document: Document,
    private loader: LoaderService,
    private store: Store,
    private mapService: MapService,
    private translate: TranslateService,
    private _componenRegistryService: ComponenRegistryService,
  ) {
    this.$el = jQuery(el.nativeElement);
    this.config = config.getConfig();
    this.configFn = config;
    this.router = router;
    this.location = location;
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.baseURL = this.config.rootURL;

    this.dashboard = this.getDashboardText();

    //  this.getPageSettings();

    if (window.location.href.toLowerCase().includes("kb.siportal.com")
      || window.location.href.toLowerCase().includes("kb.itportal.com")
      || this.baseURL.toLowerCase().includes("kb.siportal.com")
      || this.baseURL.toLowerCase().includes("kb.itportal.com")) {
      this.isKBPortal = true;
    }
    else
      this.isKBPortal = false;

    var width = window.innerWidth;
    if (width < 992) {
      this.screenSizeSmall = true;
      this.isCompanyInitalShow = true;
    }
    else {
      this.screenSizeSmall = false;
      this.isCompanyInitalShow = false;
      this.smallMenu = false;
    }

    var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    if (setting && setting.serviceArea != 'KB') 
       this.isServiceAreaKB = true;
   
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.activeLink = event.urlAfterRedirects;
      }
    });

  }

  ngOnInit(): void {
    this.restMenuCache(false);
    this.appComponent = this._componenRegistryService.getComponent('app_component');

    // Register the component in registry
    if (!this._componenRegistryService.getComponent('app-sidebar'))
      this._componenRegistryService.register('app-sidebar', this);

    //const leftMenuLoadPreviousData$ = this.sidebarService.leftMenuLoadPreviousData$.subscribe((response) => {
    //  var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    //  if (setting && setting['NewNavigationMenu']) {
    //    if (response) {
    //      this._onMenuUpdate(response.filter(_ => SidebarComponent.excludedMenuRIds.indexOf(_.rID) === -1), this.isFocusSet);
    //    }
    //    else {
    //      this.setMenuFromLocalstorage();
    //    }
    //  }
    //});

    const leftMenyDataSub = this.sidebarService
      .leftMenuData$
      .subscribe((response) => {
        // Moved filter here to ensure that loading is set to false whenever the observable has emitted a value or not
        // and not keeping loading the sidebar
        if (response !== undefined && response !== null) {
          var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
          var res = response ? JSON.stringify(response) : null;
          if ((res && res.includes('SQLData')) || this.user.Inventory === false)
            this._onMenuUpdate(response.filter(_ => SidebarComponent.excludedMenuRIds.indexOf(_.rID) === -1), this.isFocusSet, true);
          else
            this.setMenuFromLocalstorage();

            this.sidebarService.triggerRestoreActivity.next();  
        }
        //this.loader.hide();
      });
    //this._subscriptions.add(leftMenuLoadPreviousData$);
    this._subscriptions.add(leftMenyDataSub);
    this.getCompany();

    this.getPageSettings();
    this.initTemplate();
    // this.subscribeCurrentCompany();

    // Subscribe to changes in client id
    const currentCompanySubscription = this.currentCompanyService.currentCompany$
      .pipe(distinctUntilChanged())
      .subscribe((currentCompany) => {
        if (currentCompany && currentCompany.clientId) {
          this.clientId = parseInt(currentCompany.clientId);
          this.company = currentCompany.companyName;
        }
        else {
          this.clientId = 0;
          this.company = '';
        }
      });

    this._subscriptions.add(currentCompanySubscription);
    this._subscriptions.add(this.sidebarService.triggerRestoreActivity.subscribe(() => {
      this.setMenuFromLocalstorage();
      this.setMenuCacheValue();
    }));
  }

  mergeParams(p1, p2) {
    return Object.assign({}, p1, p2);
  }

  initSidebarScroll(): void {
    // const $sidebarContent = this.$el.find('.js-sidebar-content');
    // if (this.$el.find('.slimScrollDiv').length !== 0) {
    //   $sidebarContent.slimscroll({
    //     destroy: true
    //   });
    // }
    // $sidebarContent.slimscroll({
    //   height: window.innerHeight,
    //   size: '4px',
    //   color: '#e5e7f1',
    // });
  }

  ngAfterViewInit(): void {
    if (this.options.compactMenu) {
      this.smallMenu = true;
      $('.navigation').addClass('smallMenu');
      this.compactSidebar = true;
      this.menuhide();
      $('.navigation').css('position', 'unset');
    }
    else {
      this.compactSidebar = false
      $('.navigation').css('position', 'unset');
    }
    // setTimeout(() => {
    //   if (this.config.layout.dir) {
    //     this.options.direction = this.config.layout.dir;
    //   }

    //   if (this.config.layout.variant === 'Dark') {
    //     this.renderer.addClass(this.document.body, 'layout-dark');
    //   } else if (this.config.layout.variant === 'Transparent') {
    //     this.renderer.addClass(this.document.body, 'layout-dark');
    //     this.renderer.addClass(this.document.body, 'layout-transparent');
    //     if (this.config.layout.sidebar.backgroundColor) {
    //       this.renderer.addClass(
    //         this.document.body,
    //         this.config.layout.sidebar.backgroundColor
    //       );
    //     } else {
    //       this.renderer.addClass(this.document.body, 'bg-glass-1');
    //     }
    //     this.bgColor = 'black';
    //     this.options.bgColor = 'black';
    //     this.bgImage = '';
    //     this.options.bgImage = '';
    //     this.bgImage = '';
    //     this.renderer.setAttribute(
    //       this.sidebarBgImage.nativeElement,
    //       'style',
    //       'background-image: none'
    //     );
    //   }
    // }, 0);
  }

  toggleSidebarOverflow($event) {
    // jQuery('#sidebar').css('z-index', $event ? '2' : '0');
    // jQuery('.js-sidebar-content, .slimScrollDiv').css('overflow', $event ? 'visible' : 'hidden');
  }

  getCompany() {
    //const prevClientID = localStorage.getItem('prevClientID');
    //const clientId = localStorage.getItem('clientId') ? localStorage.getItem('clientId') : '';

    this.getMenu();
    //localStorage.setItem('prevClientID', clientId);
  }

  getMenu() {
    this.company = GlobalConstants.companyName ? GlobalConstants.companyName : '';
    this.isCompanyUrl = localStorage.getItem('IsCompanyUrl');
    const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : '';

    if (clientId) {
      this.isCompany = true;
      this.dashboard = this.company && this.user.AccessLevel !== 0 ? 'Global Dashboard' : 'Dashboard';
      this.clientId = +clientId;
      this.getLeftMenu(this.clientId);
      this.currentCompanyService.setCurrentCompany(clientId, this.company);

      //if (localStorage.getItem('searchUrl')) {
      //  this.router.navigate([localStorage.getItem('searchUrl')]);
      //  localStorage.removeItem('searchUrl');
      //} else if (this.isCompanyUrl == 'true' && window.location.pathname != '/app/companies/' + this.clientId) {
      //  this.router.navigate(['app/companies/' + this.clientId]);
      //} else if (window.location.pathname) {
      //}

      if (this.isCompanyUrl == 'true' && window.location.pathname != '/app/companies/' + this.clientId) {
        this.router.navigate(['app/companies/' + this.clientId]);
      } else if (window.location.pathname) {
      }
    }

  }

  getPageSettings(forceChange = false) {
    if (forceChange) {
      this.layoutService.getSettings(forceChange).subscribe(res => {
        this.timeStamp = (new Date()).getTime();
        this.doApplySettings(res);
      });
    }
    else {
      try {
        var setting = GlobalConstants.settings;
        if (setting) {
          this.doApplySettings(setting);
        }
        else {
          this.layoutService.getSettings(forceChange).subscribe(res => {
            this.timeStamp = (new Date()).getTime();
            this.doApplySettings(res);
          });
        }
      }
      catch {

      }
    }
  }

  doApplySettings(res) {
    if (res.image && res.icon) {
      if (this.timeStamp == undefined)
        this.timeStamp = (new Date()).getTime();
      this.logoPath = this.baseURL + res.image + '&t=' + this.timeStamp;
      this.iconPath = this.baseURL + res.icon;
    } else {
      this.logoPath = 'assets/images/itportal-small-v4.png';
      this.iconPath = 'assets/images/icon.png';
    }
    this.loginSettings = res;
    this.CenterLeftMenuLogo = res.CenterLeftMenuLogo;
    this.cdRef.detectChanges();
    this.navbarService.updateSettings.next();
  }


  ngAfterViewChecked() {
    // if (this.isCompany && !jQuery('.add_company').hasClass('company-child-list') && jQuery('.add_company').length > 0) {
    //   jQuery('.add_company').addClass('company-child-list');
    // } 
  }

  getUrlParam(url): any[] {
    const params = [];

    try {
      const p = url.split('&');
      for (const val of p) {
        const p = val.split('=');
        params.push({ id: p[0], value: p[1] });
      };
    } catch (ex) { }

    return params;
  }

  getLeftMenu(id?: number, forceRefreshLeftMenu: boolean = false) {
    //this.loader.show();
    localStorage.setItem('requestedPage', this.router.url == '/login' ? '/' : this.router.url);
    this.clientCount = this.user ? this.user.ClientCount : 0;
    this.canUpdateLeftMenuClientId = true;

    if (id && id != 0) {
      if (this.sidebarService._prevClientId == id)
        this.canUpdateLeftMenuClientId = false;
    }

    if (this.forceRefresh) {
      this.canUpdateLeftMenuClientId = true;
      this.forceRefresh = false;
    }

    this.sidebarService.getLeftMenu(id, forceRefreshLeftMenu);
    this.updateLeftMenuClientId(id);

  }

  getListings(subItem) {
    this.router.navigateByUrl(`/app/${subItem.link}`);
  }

  logout() {
    this.router.navigate(['/login']);
  }

  redirectDashboard() {
    this.currentCompanyService.clearCurrentCompany();
    GlobalConstants.clientId = "";
    this.clientId = 0;
    this.isCompany = false;
    this.company = '';
    jQuery('.add_company').removeClass('company-child-list');
    this.dashboard = this.getDashboardText();
    this.isRedirectDashboard = true;
    

    if (this.user.Inventory === false)
      this.sidebarService.forceLeftMenuRefresh();

    this.getLeftMenu(null, true);
    this.restMenuCache(true);
    this.router.navigate(['app/dashboard']);
  }

  refreshMenu(forceRefreshLeftMenu = false) {
    this.forceRefresh = true;
    const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : '';
    if (clientId) {
      this.getMenu();
    }
    else
      this.getLeftMenu(null, forceRefreshLeftMenu);
  }

  search(title) {
    this.modalEmit.emit(title);
  }

  routing(val) {
    this.router.navigate([val]);
  }

  /**
   * Sets the ClientID property to desired value.
   * 
   * @param clientId is the client id to set to the structure
   */
  updateLeftMenuClientId(clientId: string | number) {
    const id = clientId ? clientId : '0';
    walk(this.menusList, (x) => {
      if (x) {
        if (x !== undefined && x.queryParams) {
          x.queryParams.ClientID = id;
        }
      }
    }, []);

    //alert(8);
    //// Update structure
    //if (this.menusList && this.companyList) {
    //  this._onMenuUpdate([...this.menusList, ...this.companyList], false, false, true);
    //}

    this.setMenuFromLocalstorage();

    if (this.isRedirectDashboard) {
      this.closeViewPoint();
      this.isRedirectDashboard = false;
    }
  }

  private subscribeCurrentCompany() {
    const sub = this.store.select((s: any) => s.companies.currentCompany).subscribe(currentCompany => {
      if (currentCompany && currentCompany.clientId) {
        this.clientId = parseInt(currentCompany.clientId);
        this.company = currentCompany.companyName;
      }
      else {
        this.clientId = 0;
        this.company = '';
      }
    });

    this._subscriptions.add(sub);
  }

  private _onMenuUpdate(response, isFoucsSet = false, newNavigationMenuCondition = false, isPreviousMenuSet = false) {
    var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    var newObjectAdd = localStorage.getItem(KEYS.NEW_OBJECT_ADDED) ? JSON.parse(localStorage.getItem(KEYS.NEW_OBJECT_ADDED)) : null;
    var menu;
    if (newObjectAdd && this.menusList && !this.canUpdateLeftMenuClientId) {
      if (1 == 1) {
        if (GlobalConstants.clientId)
          menu = this.storageManager.localStorageGetItem('Client_' + GlobalConstants.clientId + '_' + KEYS.PREVIOUS_MENU + '_' + currentUser.UserID);
        else
          menu = this.storageManager.localStorageGetItem(KEYS.GLOBAL_PREVIOUS_MENU + '_' + currentUser.UserID);

        var typeArray = this.getSubItem(menu, 'Types');
        if (typeArray) {
          var typeList = JSON.parse(typeArray[newObjectAdd['newMenuType']])
          if (typeList) {
            var isTypeAlready = typeList.find((item) => item.typeId == newObjectAdd.TypeID)
            if (!isTypeAlready)
            {
              this.canUpdateLeftMenuClientId = true;
              localStorage.removeItem(KEYS.NEW_OBJECT_ADDED);
            }
          }
        }
      }
      else {
        if (GlobalConstants.clientId)
          menu = this.storageManager.localStorageGetItem('LeftMenu_Client_' + GlobalConstants.clientId + '_' + KEYS.PREVIOUS_MENU + '_' + currentUser.UserID);
        else
          menu = this.storageManager.localStorageGetItem('LeftMenu_' + KEYS.GLOBAL_PREVIOUS_MENU + '_' + currentUser.UserID);

        for (var key of menu) {
          if (newObjectAdd.Type === key.searchType) {
            if (key.subItems) {
              var isTypeAlready = key.subItems.find((item) => item.label == newObjectAdd.label)
              if (!isTypeAlready)
              {
                this.canUpdateLeftMenuClientId = true;
                localStorage.removeItem(KEYS.NEW_OBJECT_ADDED);
              }
            }
          }
        }
      }

    }

    if (!this.canUpdateLeftMenuClientId)
      return;

    const currentUrl = this.location.path().split('?')[0];
    let currentQueryParams = {};
    let params = [];
    if (this.location.path().split('?').length === 2) {
      params = this.location.path().split('?')[1].split('&').map(p => ({ key: [p.split('=')[0]], value: p.split('=')[1] }));
    }
    for (const p of params) {
      currentQueryParams[p.key] = p.value;
    }
    let subItemUrl = '';

    //// Set client Id when static left menu is true
    //if (this.sidebarService.staticLeftMenu === true) {
    //  try {
    //    const str = localStorage.getItem(KEYS.CURRENT_COMPANY);
    //    const currentCompany = JSON.parse(str);
    //    if (currentCompany && currentCompany.CompanyID) {
    //      this.clientId = currentCompany.CompanyID;
    //    }
    //  }
    //  catch (err) {
    //    console.error(err);
    //  }
    //}
    //if (isPreviousMenuSet) {
    //  this.menusList = response;
    //  return;
    //}

    if (response.Error && response.Error.search('logged') !== -1) {
      this.router.navigate(['/app/error']);
    }
    else if (response.AccessDenied) {
      this.menusList = [];
    } else {

      //localStorage.removeItem('requestedPage');
      var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
      if (1 == 1) {
        this.setSidebarMenu(response);
      } else {
        this.menusList = [];
        this.companyList = [];

        if (GlobalConstants.clientId)
          this.storageManager.localStorageSetItem('LeftMenu_Client_' + GlobalConstants.clientId + '_' + KEYS.PREVIOUS_MENU + '_' + currentUser.UserID, response);
        else
          this.storageManager.localStorageSetItem('LeftMenu_' + KEYS.GLOBAL_PREVIOUS_MENU + '_' + currentUser.UserID, response);


        this.menusList = response.filter(x => x.caption != 'Companies');
        if (this.user.DirectoryAccess == true && !this.isKBPortal) {
          var viewpointMenuItemIndex = this.menusList.findIndex(x => x.label == 'View Points' && x.caption == 'View Points');

          if (viewpointMenuItemIndex != -1) {
            var isDirectory = this.menusList[viewpointMenuItemIndex].subItems.findIndex(x => x.label == 'Directory' && x.caption == 'Directory');
            if (isDirectory != -1) {
              this.menusList[viewpointMenuItemIndex].subItems.splice(isDirectory, 1)
            }
          }

          if (viewpointMenuItemIndex != -1) {
            var obj: SubItem = {
              caption: "Directory",
              count: 0,
              fullUrl: "app/directory",
              icon: "fa fa-folder",
              label: "Directory",
              url: "app/directory",
              link: "directory",
              queryParams: null,
              showMenu: false,
              typeId: null,
              listId: null,
              ClassID: null
            }

            this.menusList[viewpointMenuItemIndex].subItems.push(obj);
          }
        }
        if (this.menusList) {
          var index = this.menusList.findIndex((obj) => obj.rID == 'KBList');
          if (index != -1 && !this.menusList[index].subItems && this.menusList[index]['ListAllInLeftMenuByDefault']) {
            this.menusList[index]['subItems'] = [];
            this.menusList[index]['subItems'].push({
              'caption': 'All', 'count': 0, 'icon': this.menusList[index].icon, 'label': 'All', 'link': '', 'queryParams': '', 'showMenu': true, 'typeId': '',
              'url': this.menusList[index].url, 'listId': '', 'ClassID': this.menusList[index].ClassID
            });
          }
        }
        this.companyList = response.filter(x => x.caption == 'Companies');

        try {
          var viewpointIndex = this.menusList.findIndex(x => x.label == 'View Points');
          var synopsisIndex = this.menusList[viewpointIndex].subItems.findIndex(y => y.label == "Synopsis");
          this.menusList[viewpointIndex].subItems[synopsisIndex].icon = 'fa-solid fa-warehouse-full';
        }
        catch {
        }

        this.menusList = this.menusList.filter(x => !x.hasOwnProperty("UnusedTypes"));

        var unusedTypes = response.filter(x => x.hasOwnProperty("UnusedTypes"));
        if (unusedTypes && unusedTypes.length > 0) {
          if (!this.appComponent)
            this.appComponent = this._componenRegistryService.getComponent('app_component');
          if (this.appComponent) {
            var self = this;
            setTimeout(function () {
              self.appComponent.showUnUsedTypePopup(unusedTypes[0].UnusedTypes);
            }, 1500)
          }
        }
        this.companyList = response.filter(x => x.caption == 'Companies');
      }

      if (this.menusList) {
        var index = this.menusList.findIndex((obj) => obj.rID == 'KBList');
        if (index != -1 && !this.menusList[index].subItems && this.menusList[index]['ListAllInLeftMenuByDefault']) {
          this.menusList[index]['subItems'] = [];
          this.menusList[index]['subItems'].push({
            'caption': 'All', 'count': 0, 'icon': this.menusList[index].icon, 'label': 'All', 'link': '', 'queryParams': '', 'showMenu': true, 'typeId': '',
            'url': this.menusList[index].url, 'listId': '', 'ClassID': this.menusList[index].ClassID
          });
        }
      }

      try {
        var viewpointIndex = this.menusList.findIndex(x => x.label == 'View Points');
        var synopsisIndex = this.menusList[viewpointIndex].subItems.findIndex(y => y.label == "Synopsis");
        this.menusList[viewpointIndex].subItems[synopsisIndex].icon = 'fa-solid fa-warehouse-full';
      }
      catch {
      }

      this.menusList = this.menusList.filter(x => !x.hasOwnProperty("UnusedTypes"));
      //var unusedTypes = response.filter(x => x.hasOwnProperty("UnusedTypes"));
      //if (unusedTypes && unusedTypes.length > 0) {
      //  if (!this.appComponent)
      //    this.appComponent = this._componenRegistryService.getComponent('app_component');
      //  if (this.appComponent) {
      //    var self = this;
      //    setTimeout(function () {
      //      self.appComponent.showUnUsedTypePopup(unusedTypes[0].UnusedTypes);
      //    }, 1500)
      //  }
      //}

      const current_company = GlobalConstants.companyName;
      if (!current_company) {
        this.isCompanyUrl = false;
        this.company = '';
      }
      for (let colIndex = 0; colIndex < this.menusList.length; colIndex++) {
        const col = this.menusList[colIndex];
        col.id = `m-${colIndex}`;
        col.showMenu = false;
        if (col.subItems) {
          for (let subIndex = 0; subIndex < col.subItems.length; subIndex++) {
            const sub = col.subItems[subIndex];
            sub.id = `s-${subIndex}`;

            if (sub.label !== 'Synopsis') {
              sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
            }

            if (sub.ClassID) {
              sub.queryParams = { ...sub.queryParams, ClassID: sub.ClassID };
            }

            sub.showMenu = false;
            let param = [];
            if (sub.url) {
              if (sub.typeId)
                subItemUrl = '/' + sub.url + '/' + sub.typeId;
              else
                subItemUrl = '/' + sub.url;
              param = this.getUrlParam(sub.url);
              sub.fullUrl = subItemUrl;
            }
            let _ac = null;
            switch (col.caption) {
              case 'Companies':
                sub.link = 'companies';
                sub.isMap = true;
                if (+sub.typeId)
                  sub.link += `?typeId=${+sub.typeId}`;
                else if (+sub.listId)
                  sub.link += `?listId=${+sub.listId}`;
                break;
              case 'View Points':
                for (const subItem of col.subItems) {
                  let subParam = [];
                  if (subItem.url)
                    subParam = this.getUrlParam(sub.url);

                  if (subItem.ClassID) {
                    subItem.queryParams = { ...subItem.queryParams, ClassID: subItem.ClassID };
                  }

                  switch (subItem.caption) {
                    case 'Synopsis':
                      const company = GlobalConstants.companyName;
                      const cliendId = GlobalConstants.clientId.toString();
                      if (company)
                        subItem.link = `/synopsis/${cliendId}`;
                      else
                        subItem.link = '/synopsis';
                      break;
                    case 'Sites':
                      subItem.link = 'sites';
                      subItem.isMap = true;
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'Domains':
                      if (subItem.subItems) {
                        for (let _subIndex = 0; _subIndex < subItem.subItems.length; _subIndex++) {
                          const _sub = subItem.subItems[_subIndex];
                          _sub.id = `ss-${_subIndex}`;
                          _sub.queryParams = { ClientID: this.clientId.toString() };
                          let _subParam = [];
                          if (_sub.url)
                            _subParam = this.getUrlParam(_sub.url);
                          _sub.link = 'domains';
                          _ac = _subParam.find(x => x.id == 'Domain');
                          if (_sub.domain)
                            _sub.link += '/' + _sub.domain;
                          _ac = _subParam.find(x => x.id == 'ClientID');
                          if (_ac)
                            _sub.link += '/' + _ac.value;
                        };
                      }
                      break;
                    case 'Domain':
                      if (subItem.subItems) {
                        for (let _subIndex = 0; _subIndex < subItem.subItems.length; _subIndex++) {
                          const _sub = subItem.subItems[_subIndex];
                          _sub.id = `ss-${_subIndex}`;
                          _sub.queryParams = { ..._sub.queryParams, ClientID: this.clientId.toString() };
                          let _subParam = [];
                          if (_sub.url)
                            _subParam = this.getUrlParam(_sub.url);
                          _sub.link = 'domains';
                          _ac = _subParam.find(x => x.id == 'Domain');
                          if (_sub.domain)
                            _sub.link += '/' + _sub.domain;
                          _ac = _subParam.find(x => x.id == 'ClientID');
                          if (_ac)
                            _sub.link += '/' + _ac.value;
                        };
                      } else {
                        subItem.link = 'domains';

                        if (subItem.domain)
                          subItem.link += '/' + subItem.domain;
                        subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      }

                      break;
                    case 'Facilities':
                      subItem.isMap = true;
                      subItem.link = 'facilities';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'FileRepositories':
                      subItem.link = 'file-repositories';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      subItem.icon = 'fas fa-cloud-download-alt';
                      break;
                    case 'Cabinets':
                      subItem.isMap = true;
                      subItem.link = 'cabinets';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'IP Networks':
                      subItem.link = 'ipnetworks';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'Password List':
                      subItem.link = 'passwords';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'Services':
                      if (subItem.subItems.length > 0) {
                        for (let _subIndex = 0; _subIndex < subItem.subItems.length; _subIndex++) {
                          const _sub = subItem.subItems[_subIndex];
                          _sub.id = `ss-s-${_subIndex}`;
                          _sub.queryParams = { ..._sub.queryParams, ClientID: this.clientId.toString() };
                          let _subParam = [];
                          if (_sub.url)
                            _subParam = this.getUrlParam(_sub.url);
                          _sub.link = 'services';
                          if (_sub.ServiceNameID) {
                            _sub.link += `/${_sub.ServiceNameID}`;
                          }
                          _ac = _subParam.find(x => x.id == 'Domain');
                          if (_sub.domain)
                            _sub.link += '/' + _sub.domain;
                          _ac = _subParam.find(x => x.id == 'ClientID');
                          if (_ac)
                            _sub.link += '/' + _ac.value;
                        };
                      } else {
                        subItem.link = 'services';
                        subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      }
                      break;
                    case 'Contact Groups':
                      if (subItem.subItems.length > 0) {
                        for (let _subIndex = 0; _subIndex < subItem.subItems.length; _subIndex++) {
                          const _sub = subItem.subItems[_subIndex];
                          _sub.id = `ss-cg-${_subIndex}`;
                          _sub.queryParams = { ..._sub.queryParams, ClientID: this.clientId.toString() };
                          let _subParam = [];
                          if (_sub.url)
                            _subParam = this.getUrlParam(_sub.url);
                          _sub.link = 'contacts';
                          if (_sub.ContactGroupID) {
                            _sub.link += `/${_sub.ContactGroupID}`;
                          }
                          _ac = _subParam.find(x => x.id == 'Domain');
                          if (_sub.domain)
                            _sub.link += '/' + _sub.domain;
                          _ac = _subParam.find(x => x.id == 'ClientID');
                          if (_ac)
                            _sub.link += '/' + _ac.value;

                          _sub.queryParams = { ContactGroup: true };
                        };
                      } else {
                        subItem.link = 'contacts';
                        subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      }

                      break;
                    case 'VMware Hosts':
                      subItem.link = 'vmwarehosts';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'VMware VMs':
                      subItem.link = 'vmwarevms';
                      subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      break;
                    case 'SharePointRepositories':
                      if (subItem.subItems) {
                        for (let _subIndex = 0; _subIndex < subItem.subItems.length; _subIndex++) {
                          const _sub = subItem.subItems[_subIndex];
                          _sub.link = 'sharepoint-repositories/' + _sub.typeId
                          _sub.queryParams = { ..._sub.queryParams, ClientID: this.clientId.toString() };
                        };
                      }
                      else {
                        subItem.link = 'sharepoint-repositories/' + subItem.typeId;
                        subItem.queryParams = { ...subItem.queryParams, ClientID: this.clientId.toString() };
                      }
                      break;
                    case 'Reports':
                      if (subItem.subItems) {
                        for (const _sub of subItem.subItems) {
                          _sub.link = `${_sub.url.replace('app/', '')}/generate-report/${_sub.ReportID}`;
                          _sub.queryParams = {
                            DisplayOutOfService: _sub.DisplayOutOfService || false,
                            ReportCategory: _sub.ReportCategory || '',
                            ReportClass: _sub.ReportClass || '',
                            ReportName: _sub.ReportName || '',
                            ReportID: _sub.ReportID || '',
                            ShowInViewPoints: true,
                            SaveReport: true
                          };
                        }
                      }
                      break;
                  }
                };
                break;
              case 'Accounts':
                // _ac = param.find(x => x.id == "AccountTypeID");
                sub.link = 'accounts';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Agreements':
                sub.link = 'agreements';
                // _ac = param.find(x => x.id == "AgreementTypeID");
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Contacts':
                // _ac = param.find(x => x.id == "ContactTypeID");
                sub.link = 'contacts';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Configs':
                // _ac = param.find(x => x.id == "ConfigObjectTypeID");
                sub.link = 'configurations';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Devices':
                // _ac = param.find(x => x.id == "DeviceTypeID");
                sub.link = 'devices';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Documents':
                // _ac = param.find(x => x.id == "DocumentTypeID");
                sub.link = 'documents';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'Lists':
                // _ac = param.find(x => x.id == "ListTypeID");
                sub.link = 'lists';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                sub.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
                break;
              case 'KBs':
                sub.link = 'kbs';

                if (+sub.typeId) {
                  sub.link += '/' + +sub.typeId;
                  sub.queryParams = { ...sub.queryParams, All: '1' };
                }

                if (+sub.CategoryId) {
                  sub.link += '/' + +sub.CategoryId;
                  sub.queryParams = { ...sub.queryParams, All: '1' };
                }

                if (sub.caption === 'All') {
                  sub.queryParams = { ...sub.queryParams, All: '1', ClientID: '0' };
                }

                if (sub.caption != 'All') {
                  if (sub.clientId)
                    sub.queryParams = { ...sub.queryParams, ClientID: sub.clientId.toString() };
                  else
                    sub.queryParams = { ...sub.queryParams, ClientID: '0' };
                }

                if (sub.caption === 'AllCompanyKBs' && sub.clientId) {
                  sub.queryParams = { ...sub.queryParams, ClientID: sub.clientId.toString(), All: 2 };
                }

                const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : '';

                if (clientId && sub.caption != 'All' && sub.caption != "CompanyKBs")
                  sub.queryParams = { ...sub.queryParams, ClientID: clientId.toString(), All: 2 };

                if (sub.caption === 'AllGlobal') {
                  sub.link += '/' + sub.caption;
                }
                break;
              default:
                sub.link = sub.url ? sub.url.replace('app/', '') : '';
                if (+sub.typeId)
                  sub.link += '/' + +sub.typeId;

                if (sub.classId) {
                  sub.queryParams = { ...sub.queryParams, ClassID: sub.classId.toString() };
                }

                sub.queryParams = { ...sub.queryParams };
                break;
            }

            // Assign query parameters if synopsis is not selected
            // For every first element (not synopsis) of the subitems, which it contains normally the All element,
            // we need to display it in the section link
            if (subIndex === 0 && sub.link !== '/synopsis') {
              col.url = sub.link;
              col.queryParams = { ...sub.queryParams, ClientID: this.clientId.toString() };
            }
            else if (subIndex === 0 && sub.link === '/synopsis') {
              col.url = '/app/synopsis';
            }
          };
        } else {
          switch (col.caption) {
            case 'KBClass':
              col.link = 'kbclass/' + col.classId;
              col.queryParams = { ...col.queryParams, ClientID: this.clientId };
              break;
            case 'KBs':
              col.link = 'kbs';
              col.queryParams = { ...col.queryParams, ClientID: this.clientId };
              break;
            case 'ADP KBs':
              col.link = 'kbclass/' + col.classId;
              col.queryParams = { ...col.queryParams, ClientID: this.clientId };
              break;
            case 'Exchange KBs':
              col.link = 'kbclass/' + col.classId;
              col.queryParams = { ...col.queryParams, ClientID: this.clientId };
              break;
            case 'Forms':
              col.link = 'forms';
              col.queryParams = { ...col.queryParams, ClientID: this.clientId };
              break;
            case 'Logout':
              col.link = '/login';
              break;
            default:
              const url = col.url ? col.url.replace('app/', '') : col.link ? col.link.replace('app/', '') : null;
              switch (url) {
                case 'kbclass':
                  col.link = 'kbclass/' + col.classId;
                  col.queryParams = { ...col.queryParams, ClientID: this.clientId };
                  break;
                case 'kbs':
                  if (col.classId) {
                    col.link = 'kbclass/' + col.classId;
                  } else {
                    col.link = 'kbs';
                  }

                  col.queryParams = { ...col.queryParams, ClientID: this.clientId };
                  break;
                case 'documents':
                  col.link = 'documents';
                  col.queryParams = { ...col.queryParams, ClientID: this.clientId };
                  break;
                default:
                  col.link = url;
                  col.queryParams = { ...col.queryParams, ClientID: this.clientId };
                  break;
              }
              break;
          }

          // To maintain consistency in frontend
          col.url = col.link;
        }
      };

      if (this.companyList) {
        this.companyList.map((col, colIndex) => {
          col.id = `cm-${colIndex}`;
          col.showMenu = false;
          col.url = '/app/companies';
          if (col.subItems) {
            col.subItems.map((sub, subIndex) => {
              sub.id = `cs-${subIndex}`;
              sub.showMenu = false;
              let param = [];
              if (sub.url) {
                param = this.getUrlParam(sub.url);
              }
              const _ac = null;
              switch (col.caption) {
                case 'Companies':
                  sub.link = 'companies';
                  sub.isMap = true;
                  if (+sub.typeId)
                    sub.link += `?typeId=${+sub.typeId}`;
                  else if (+sub.listId)
                    sub.link += `?listId=${+sub.listId}`;
                  break;
                default:
                  sub.link = sub.url.replace('app/', '');
                  if (+sub.typeId)
                    sub.link += '/' + +sub.typeId;
                  break;
              }
            });
          }
        });
      }
      // Update menu to show only the selected option
      for (const menu of this.menusList) {
        if (Array.isArray(menu.subItems)) {
          for (const subMenu of menu.subItems) {
            if (currentUrl === subMenu.fullUrl
              && (isEqual(subMenu.queryParams, currentQueryParams) || (!subMenu.queryParams && Object.keys(currentQueryParams).length === 0))) {
              menu.showMenu = true;
              subMenu.showMenu = true;
              var serviceArea = localStorage.getItem("serviceArea");
              if (isFoucsSet && ((serviceArea && serviceArea.toLowerCase() != "kb")
                || (this.config.rootURL && !this.config.rootURL.toLowerCase().includes("kb.siportal.com")))) {
                setTimeout(() => {
                  if ($('.serach-result-list-input-' + menu.id).children('span').find("input").length > 0)
                    $('.serach-result-list-input-' + menu.id).children('span').find("input").focus();
                }, 500);
              }
            }
            else if (Array.isArray(subMenu.subItems)) {
              // In case there are subItem inside this structure, then search inside of it
              for (const sub of subMenu.subItems) {
                if (currentUrl.includes(sub.link)
                  && (isEqual(sub.queryParams, currentQueryParams) || (!sub.queryParams && Object.keys(currentQueryParams).length === 0))) {
                  menu.showMenu = true;
                  subMenu.showMenu = true;
                  sub.showMenu = true;
                  var serviceArea = localStorage.getItem("serviceArea");
                  if (isFoucsSet && ((serviceArea && serviceArea.toLowerCase() != "kb")
                    || (this.config.rootURL && !this.config.rootURL.toLowerCase().includes("kb.siportal.com")))) {
                    setTimeout(() => {
                      if ($('.serach-result-list-input-' + menu.id).children('span').find("input").length > 0)
                        $('.serach-result-list-input-' + menu.id).children('span').find("input").focus();
                    }, 500);
                  }
                }
              }
            }
          }
        }
      }

      this.menusList.forEach((menu) => {
        if (!menu.subItems)
          menu['ActiveLink'] = '/app/' + this.generateUrlWithQueryParams(menu.link, menu.queryParams)
        else if (menu['ListAllInLeftMenuByDefault'] == false && menu.subItems && menu.subItems.length > 0)
          menu['ActiveLink'] = '/app/' + this.generateUrlWithQueryParams(menu.subItems[0].link, menu.subItems[0].queryParams)
        else if (menu.subItems) {
          menu.subItems.forEach((subItem) => {
            if (menu.caption!="View Points")
                subItem['ActiveLink'] = '/app/' + this.generateUrlWithQueryParams(subItem.link, subItem.queryParams)
            });
          }
      });

      //this.loader.hide();
    }
    this.isFocusSet = false;
  }

  private initTemplate() {
    // event emitter call from customizer
    this.layoutSub = this.layoutService.customizerChangeEmitted$.subscribe(
      options => {
        if (options) {
          this.options = options;

          if (options.bgColor) {
            this.bgColor = options.bgColor;
          }

          if (options.bgImage) {
            this.bgImage = options.bgImage;
            if (this.sidebarBgImage) {
              this.renderer.setAttribute(
                this.sidebarBgImage.nativeElement,
                'style',
                'background-image: url("' + this.bgImage + '")'
              );
            }
          }

          if (options.bgImageDisplay === true) {
            this.bgImage = options.bgImage;
            if (this.sidebarBgImage) {
              this.renderer.setAttribute(
                this.sidebarBgImage.nativeElement,
                'style',
                'display: block; background-image: url("' + this.bgImage + '")'
              );
            }
          } else if (options.bgImageDisplay === false) {
            this.bgImage = '';
            // this.renderer.setAttribute(this.sidebarBgImage.nativeElement, 'style', 'display: none');
            if (this.sidebarBgImage) {
              this.renderer.setAttribute(
                this.sidebarBgImage.nativeElement,
                'style',
                'background-image: none'
              );
            }
          }

          if (options.topbarBgImage) {
            this.topbarBgImage = options.topbarBgImage;
            if (this.topbarBgImage) {
              this.renderer.setAttribute(
                this.topbarBgImages.nativeElement,
                'style',
                'background-image: url("' + this.topbarBgImage + '")'
              );
            }
          }

          if (options.topbarBgImageDisplay === true) {
            this.topbarBgImage = options.topbarBgImage;
            if (this.topbarBgImage) {
              this.renderer.setAttribute(
                this.topbarBgImages.nativeElement,
                'style',
                'display: block; background-image: url("' + this.topbarBgImage + '")'
              );
            }
          } else if (options.topbarBgImageDisplay === false) {
            this.bgImage = '';
            // this.renderer.setAttribute(this.sidebarBgImage.nativeElement, 'style', 'display: none');
            if (this.topbarBgImage) {
              this.renderer.setAttribute(
                this.topbarBgImages.nativeElement,
                'style',
                'background-image: none'
              );
            }
          }


          if (this.configFn.isScreen('sm')
            || this.configFn.isScreen('xs') || this.configFn.isScreen('md')) {
            this.canCompact = false;
          }
          else {
            if (options.compactMenu === true)
              this.canCompact = true;
          }

          if (options.compactMenu === true && this.canCompact) {
            this.renderer.addClass(this.wrapper.nativeElement, 'nav-collapsed');
            this.renderer.addClass(
              this.wrapper.nativeElement,
              'menu-collapsed'
            );
          } else if (options.compactMenu === false) {
            if (this.wrapper) {
              if (
                this.wrapper.nativeElement.classList.contains('nav-collapsed')
              ) {
                this.renderer.removeClass(
                  this.wrapper.nativeElement,
                  'nav-collapsed'
                );
                this.renderer.removeClass(
                  this.wrapper.nativeElement,
                  'menu-collapsed'
                );
              }
            }
          }

          if (options.layout === 'Light') {
            localStorage.setItem('selectedTheme', 'Light');
            this.renderer.removeClass(this.document.body, 'layout-dark');
            this.renderer.removeClass(this.document.body, 'layout-transparent');
            this.renderer.removeClass(this.document.body, 'bg-hibiscus');
            this.renderer.removeClass(this.document.body, 'bg-purple-pizzazz');
            this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
            this.renderer.removeClass(this.document.body, 'bg-electric-violet');
            this.renderer.removeClass(this.document.body, 'bg-portage');
            this.renderer.removeClass(this.document.body, 'bg-tundora');
            this.renderer.removeClass(this.document.body, 'bg-glass-1');
            this.renderer.removeClass(this.document.body, 'bg-glass-2');
            this.renderer.removeClass(this.document.body, 'bg-glass-3');
            this.renderer.removeClass(this.document.body, 'bg-glass-4');
          } else if (options.layout === 'Dark') {
            localStorage.setItem('selectedTheme', 'Dark');
            if (this.document.body.classList.contains('layout-transparent')) {
              this.renderer.removeClass(
                this.document.body,
                'layout-transparent'
              );
              this.renderer.removeClass(this.document.body, 'bg-hibiscus');
              this.renderer.removeClass(
                this.document.body,
                'bg-purple-pizzazz'
              );
              this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
              this.renderer.removeClass(
                this.document.body,
                'bg-electric-violet'
              );
              this.renderer.removeClass(this.document.body, 'bg-portage');
              this.renderer.removeClass(this.document.body, 'bg-tundora');
              this.renderer.removeClass(this.document.body, 'bg-glass-1');
              this.renderer.removeClass(this.document.body, 'bg-glass-2');
              this.renderer.removeClass(this.document.body, 'bg-glass-3');
              this.renderer.removeClass(this.document.body, 'bg-glass-4');

              this.renderer.addClass(this.document.body, 'layout-dark');
            } else {
              this.renderer.addClass(this.document.body, 'layout-dark');
            }
          } else if (options.layout === 'Transparent') {
            localStorage.setItem('selectedTheme', 'Transparent');
            this.renderer.addClass(this.document.body, 'layout-transparent');
            this.renderer.addClass(this.document.body, 'layout-dark');
            this.renderer.addClass(this.document.body, 'bg-glass-1');
          }

          if (options.transparentColor) {
            this.renderer.removeClass(this.document.body, 'bg-hibiscus');
            this.renderer.removeClass(this.document.body, 'bg-purple-pizzazz');
            this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
            this.renderer.removeClass(this.document.body, 'bg-electric-violet');
            this.renderer.removeClass(this.document.body, 'bg-portage');
            this.renderer.removeClass(this.document.body, 'bg-tundora');
            this.renderer.removeClass(this.document.body, 'bg-glass-1');
            this.renderer.removeClass(this.document.body, 'bg-glass-2');
            this.renderer.removeClass(this.document.body, 'bg-glass-3');
            this.renderer.removeClass(this.document.body, 'bg-glass-4');
            this.renderer.addClass(
              this.document.body,
              options.transparentColor
            );
          }

          this.renderer.removeClass(this.document.body, 'layout-zoom');
          this.renderer.removeClass(this.document.body, 'zoom-body');
          this.renderer.removeClass(this.document.body, 'zoom-html');
          this.renderer.removeClass(this.document.body, 'layout-zoom-small');
          this.renderer.removeClass(this.document.body, 'layout-zoom-small-body');
          this.renderer.removeClass(this.document.body, 'layout-zoom-small-html');

          if (options.zoom == 'sm') {
            this.renderer.addClass(this.document.body, 'layout-zoom-small');
            this.renderer.addClass(this.document.body, 'layout-zoom-small-body');
            this.renderer.addClass(this.document.body, 'layout-zoom-small-html');
          }
          else if (options.zoom == 'md') {
            this.renderer.addClass(this.document.body, 'layout-zoom');
            this.renderer.addClass(this.document.body, 'zoom-body');
            this.renderer.addClass(this.document.body, 'zoom-html');
          }
          if (options.layout != 'Transparent'
            && options.layout != 'Dark') {
            if (options.dataGridColor) {
              $('.ui-table-wrapper a').css({ "color": options.dataGridColor });
              $(".ui-table-wrapper a").off("mouseenter");
              $(".ui-table-wrapper a").off("mouseleave");
              $(".ui-table-wrapper a").on({
                mouseenter: function () {
                  $(this).css({ "border-bottom": "1px solid " + options.dataGridColor });
                },
                mouseleave: function () {
                  $(this).css({ "border-bottom": "none" });
                }
              })
            }
          }
          else if (options.layout == 'Transparent') {
            $('.ui-table-wrapper a').css({ "color": "#bce1f4" });
            $('.mob-synopsis-container a').css({ "color": "#bce1f4" });
            $(".ui-table-wrapper a").on({
              mouseenter: function () {
                $(this).css({ "border-bottom": "1px solid #bce1f4" });
              },
              mouseleave: function () {
                $(this).css({ "border-bottom": "none" });
              }
            })
          }
          else if (options.layout == 'Dark') {
            $('.ui-table-wrapper a').css({ "color": "#4fafe1" });
            $(".ui-table-wrapper a").on({
              mouseenter: function () {
                $(this).css({ "border-bottom": "1px solid #4fafe1" });
              },
              mouseleave: function () {
                $(this).css({ "border-bottom": "none" });
              }
            })
          }
        }
      }
    );

    this.config = this.themeConfigService.templateConf;
    this.bgColor = this.config.layout.sidebar.backgroundColor;

    if (!this.config.layout.sidebar.backgroundImage) {
      this.bgImage = '';
    } else {
      this.bgImage = this.config.layout.sidebar.backgroundImageURL;
    }

    if (this.config.layout.variant === 'Transparent') {
      if (this.config.layout.sidebar.backgroundColor.toString().trim() === '') {
        this.bgColor = 'bg-glass-1';
      }
    } else {
      if (this.config.layout.sidebar.backgroundColor.toString().trim() === '') {
        this.bgColor = 'black';
      }
    }

    // emit event to customizer
    this.options.bgColor = this.bgColor;
    this.options.bgImage = this.bgImage;

    // this.layoutService.emitCustomizerChange(this.options);

    // customizer events
    /*this.elementRef.nativeElement
      .querySelector("#cz-compact-menu")
      .addEventListener("click", this.onClick.bind(this));
    this.elementRef.nativeElement
      .querySelector("#cz-sidebar-width")
      .addEventListener("click", this.onClick.bind(this));*/
  }

  ngOnDestroy() {
    if (this.layoutSub) {
      this.layoutSub.unsubscribe();
    }

    this._subscriptions.unsubscribe();
    this.sidebarService.destroy();

  }

  onClick(event) {
    // initialize window resizer event on sidebar toggle click event
    setTimeout(() => {
      fireRefreshEventOnWindow();
    }, 300);
  }

  toggleExpand() {
    this.showSidebar = !this.showSidebar;
    this.isCompanyInitalShow = false;
    this.smallMenu = false;
  }

  public expandSidebar(): void {
    this.showSidebar = true;
  }

  hideSidebar(event?) {
    if (event) {
      event.stopPropagation();
    }
    this.showSidebar = false;
    this.isCompanyInitalShow = true;
    this.smallMenu = true;
  }

  private getDashboardText(): string {
    return this.user.AccessLevel !== 0 ? this.translate.instant('langGlobalDashboard') : this.translate.instant('langDashboard');
  }

  toggleCollapse(item, list, listId) {
    const el = document.getElementById(listId);
    if (el) {
      //const searchInput = el.querySelector<HTMLElement>('.sidebar-search-input');
      //if (searchInput) {
      //  setTimeout(() => searchInput.focus(), 0);
      //}
      setTimeout(() => {
        if ($('.serach-result-list-input-' + listId).children('span').find("input").length > 0)
          $('.serach-result-list-input-' + listId).children('span').find("input").focus();
      }, 500);
    }

    if (list) {
      list.map((col) => {
        if (col.id === item.id)
          col.showMenu = !col.showMenu;
        else
          col.showMenu = false;
      });
    }
    else {
      this.menusList.map((col) => {
        if (col.id === item.id)
          col.showMenu = !col.showMenu;
        else
          col.showMenu = false;
        if (col.subItems) {
          col.subItems.map((sub) => {
            sub.showMenu = false;
          });
        }
      });
      this.companyList.map((col) => {
        if (col.id === item.id)
          col.showMenu = !col.showMenu;
        else
          col.showMenu = false;
        if (col.subItems) {
          col.subItems.map((sub) => {
            sub.showMenu = false;
          });
        }
      });
    }

    
    if (item.showMenu == true) {
      let collapseObj = localStorage.getItem(KEYS.ADD_OBJECT_URL)
        ? JSON.parse(localStorage.getItem(KEYS.ADD_OBJECT_URL))
        : null;
      if (
        collapseObj &&
        collapseObj?.searchValue &&
        item?.id === collapseObj?.id
      ) {
        localStorage.setItem(
          KEYS.ADD_OBJECT_URL,
          JSON.stringify({ ...item, searchTerm: collapseObj?.searchValue })
        );
      } else {
        localStorage.setItem(KEYS.ADD_OBJECT_URL, JSON.stringify(item));
      }
    } else {
      localStorage.removeItem(KEYS.ADD_OBJECT_URL);
      this.collapseObj = null;
    }
    this.searchTerm = null;
  }

  getIcon(icon) {
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    else
      return "";
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  getMap(item) {
    this.mapService.show(item);
  }

  openExternalLink(url) {
    window.open(this.baseURL + url, '_blank');
  }

  public delayAction(element: HTMLElement, cb: Function, args: any): void {
    let action = this._actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this._actionsByElement.set(element, action);
  }

  public searchObject(event: any, searchType: string, searchResultComponent: SearchResultComponent): void {
    const searchValue = encodeURIComponent((<HTMLInputElement>event.target).value.trim());

    searchType = searchType === 'ConfigObject' ? 'Configuration' : searchType;

    if (searchValue === '') {
      return;
    } else {
      this.sharedService.search(searchValue, this.clientId, searchType).subscribe(response => {

        searchResultComponent.searchResult = response;
      }, error => {
        throw error;
      });
    }

  }

  onSearchSuggestionSelected(obj: any) {
    if (obj.itemType === 'Company') {
      this.router.navigate([`${obj.url}/${obj.clientId}`]);
    }
    else {
      this.router.navigate([`${obj.url}/${obj.clientId}/${obj.id}`]);
    }
  }

  addProp(menu:any,obj: any, key: string, value: any) {
    return { ...obj, [key]: value, ClassID: menu.ClassID };
  }

  /**
   * Callback when a dropdown has been shown.
   * 
   * @param menu is the menu associated with the dropdown event
   */
  onDropdownShown(menu: any) {
    const el = document.getElementById(menu.id);
    if (el) {
      setTimeout(() => {
        if ($('.serach-result-list-input-' + menu.id).children('span').find("input").length > 0)
          $('.serach-result-list-input-' + menu.id).children('span').find("input").focus();
      }, 500);
    }
    if (menu && menu.id) {
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>('.topbar-dropdown-menu');

        if (el && isOutOfViewport(el).any) {
          const parent = document.querySelector<HTMLElement>('bs-dropdown-container');
          if (parent) {
            // Adjust style
            parent.classList.add('dropdown-fix');
          }
        }

        if (el) {
          const searchInput = el.querySelector<HTMLElement>('.sidebar-search-input');
          if (searchInput) {
            setTimeout(() => searchInput.focus(), 0);
          }
        }
      }, 0);
    }
  }

  /**
   * Callback when a mouse enter event has been ocurred on any topbar dropdowns.
   * 
   * @param event is the event associated
   * @param menu is the menu object
   */
  onMouseEnter(event, menu, type) {
    if (type == 'topbar' && this.searchResultData && this.searchResultData.length > 0)
      this.hoveredMenu = '';
    else
      this.hoveredMenu = menu.id;

  }

  /**
   * Callback when a mouse leave event has been ocurred on any topbar dropdowns.
   * 
   * @param event is the event associated
   * @param menu is the menu object
   */
  onMouseLeave(event, menu) {
    this.hoveredMenu = '';
  }

  preventDefault(event, menu) {
    if (menu) {
      this.menuItem(menu)
    }
    event.preventDefault();
    event.stopPropagation();
  }

  closeViewPoint() {
    try {
      if (jQuery('a.view.points').length > 0) {
        jQuery('a.view.points').eq(0).addClass('collapsed');
        jQuery('.collapse.view.points').eq(0).removeClass('show');
        this.cdRef.detectChanges();
      }
    } catch {
    }

  }

  menuItem(menu) {
    if (menu.ListAllInLeftMenuByDefault == false && menu.ClassID) {
      this.menuItemListAll = true;
    } else {
      this.menuItemListAll = false;
      if (menu.label == 'Forms')
        this.closeViewPoint();
    }
    localStorage.setItem('menuItemListAll', JSON.stringify(this.menuItemListAll))
  }

  expandSidebarMenu() {
    this.setIsFullLogo(false);
    this.compactSidebar = !this.compactSidebar;
    if (this.compactSidebar) {
      this.isCompanyInitalShow = true;
      this.options.compactMenu = true;
      $('.app-sidebar').addClass('nav-show');
      $('.content-wrap').addClass('nav-collapsed');
      $('.content-wrap').addClass('menu-collapsed');
      this.smallMenu = true;
      $('.navigation').addClass('smallMenu');
      $('.sidebar').addClass('tempWidth');
      $('.app-sidebar').addClass('tempWidth');
      this.menuhide();
      this.setIsFullLogo(true);
      $('#cz-compact-menu').prop('checked', true);
    } else {
      this.isCompanyInitalShow = false;
      this.options.compactMenu = false;
      this.smallMenu = false;
      $('.navigation').removeClass('smallMenu');
      this.compactMouseOverHeader = false;
      $('.sidebar').removeClass('tempWidth');
      $('.app-sidebar').removeClass('tempWidth');
      $('.caption').removeClass('captionOpacity');
      $('.navigation').css('position', 'unset');
      $('#cz-compact-menu').prop('checked', false);
      setTimeout(() => { this.setIsFullLogo(true); }, 1000);
    }
    this.layoutService.emitCustomizerChange(this.options, true);

  }

  smallMenuMethod(value) {
    if (!this.smallMenu) {
      $('.navigation').removeClass('smallMenu');
      $('.sidebar').removeClass('tempWidth');
      $('.app-sidebar').removeClass('tempWidth');
      // $('.navigation').css('position', 'unset');
    }
    if (this.options.compactMenu && !this.compactMouseOverHeader) {
      this.smallMenu = value;
      if (this.smallMenu == true)
        $('.navigation').addClass('smallMenu');
      else
        $('.navigation').removeClass('smallMenu');
    }

  }

  getTooltip() {
    if (this.compactSidebar)
      return 'Expand';
    else
      return 'Collapse';
  }

  compactMouseOver(type) {
    if (this.compactSidebar) {
      this.isCompanyInitalShow = true;
      $('.expendSidebar').addClass('col-6');
      $('.expendSidebar').removeClass('col-1-custom');
      $('.logoSidebar').removeClass('col-11-custom');
      $('.logoSidebar').removeClass('col-11');
      $('.logoSidebar').addClass('col-6');
      $('.logoHeader').removeClass('d-flex');
      $('.logoHeader').addClass('row');
      $('.logoHeader').addClass('pl-1');
    }
    else
      this.isCompanyInitalShow = false;

    this.setIsFullLogo(true);
    if (this.options.compactMenu) {
      this.compactMouseOverHeader = true;
      $('.sidebar').addClass('tempWidth');
      $('.app-sidebar').addClass('tempWidth');
      $('.caption').addClass('captionOpacity');
      if (this.zoomed != 'lg' && this.screenSizeSmall == false)
        $('.navigation').css('position', 'absolute');
    }
  }

  menuShow() {
    this.isCompanyInitalShow = false;
    this.smallMenuMethod(false);
    $('.navigation').css('position', 'unset');
    this.setIsFullLogo(false);
    if (this.options.compactMenu) {
      setTimeout(() => {
        this.setIsFullLogo(true);
      }, 2000);
    }
    else {
      this.setIsFullLogo(true);
    }
    if (this.screenSizeSmall == true) {
      $('.navigation').css('position', 'unset');
    }
    this.compactMouseOut();
  }

  menuhide() {
    if (this.compactSidebar) {
      this.isCompanyInitalShow = true;
      $('.expendSidebar').addClass('col-6');
      $('.expendSidebar').removeClass('col-1-custom');
      $('.logoSidebar').removeClass('col-11-custom');
      $('.logoSidebar').removeClass('col-11');
      $('.logoSidebar').addClass('col-6');
      $('.logoHeader').removeClass('d-flex');
      $('.logoHeader').addClass('row');
      $('.logoHeader').addClass('pl-1');
    }
    else
      this.isCompanyInitalShow = false;

    this.smallMenuMethod(true);
    this.setIsFullLogo(true);
    if (this.zoomed != 'lg' && this.screenSizeSmall == false && this.options.compactMenu == true)
      $('.navigation').css('position', 'absolute');


  }

  setIsFullLogo(value) {
    if (this.screenSizeSmall == false)
      this.isFullLogo = value;
  }

  removeParameterFromUrl(url) {
    try {
      return url.split("?")[0];
    }
    catch {

    }
    return url;
  }

  public isActivePage(page: any, menu?, ActiveLink?): boolean {
    let isActive = false;
    if (menu) {

      if (menu.caption == "Synopsis")
        page = '/app/synopsis';

       if (menu.caption == "Forms" || (menu['ListAllInLeftMenuByDefault'] == false && menu.ClassID)) {
          if (menu['ActiveLink'] == this.router.url) {
            isActive = true;
            return isActive;
          }
      }
      else {
        if (!ActiveLink) {
        if (page == this.removeParameterFromUrl(this.router.url)) {
          isActive = true;
          return isActive;
        }
        }
        else {
          if (menu['ActiveLink'] == this.router.url) {
            isActive = true;
            return isActive;
          }
      }
    } 
    }
    return isActive;
  }


  getCompanyNameInitals() {
    return this.company.split(" ").map(n => n[0]).join("");
  }

  compactMouseOut() {
    this.compactMouseOverHeader = false;
    $('.sidebar').removeClass('tempWidth');
    $('.app-sidebar').removeClass('tempWidth');
    $('.caption').removeClass('captionOpacity');
    $('.expendSidebar').removeClass('col-6');
    $('.expendSidebar').addClass('col-1-custom');
    $('.logoSidebar').addClass('col-11-custom');
    $('.logoSidebar').addClass('col-11');
    $('.logoSidebar').removeClass('col-6');
    $('.logoHeader').addClass('d-flex');
    $('.logoHeader').removeClass('row');
    $('.logoHeader').removeClass('pl-1');
  }


  getObjectCount(type) {
    if (type && this.objectCounts) {
      var isObject = this.objectCounts.find((field) => field.ItemName == type);
      if (isObject) {
        return isObject['Count'];
      }
    }
    return null;
  }

  setSidebarMenu(response) {
    var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    if (this.user.Inventory === false) {
      this.menusList = response;
    }
    else {
      var _menuList = [];
      // this.menusList = [];
      var typeArray = [];
      var classList = [];

      this.objectCounts = this.getSubItem(response, 'Counts');
      this.CountsNew = this.getSubItem(response, 'CountsNew');
      typeArray = this.getSubItem(response, 'Types');

      classList = this.getSubItem(response, 'Classes');

      //Company
      this.setCompany(response, typeArray);

      //ViewPoint
      if (setting) {
        if (setting.serviceArea != 'KB') {
          this.addViewPoints(response, _menuList);
        }
      }
      else
        this.addViewPoints(response, _menuList);

      //Favorites
      this.addFavorites(response, _menuList);

      this.setMenuForTypeClass(response, typeArray, classList, _menuList);

      this.menusList = JSON.parse(JSON.stringify(_menuList));
    }

  }

  addViewPoints(response, _menuList) {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    var viewPointsObject = {
      caption: "View Points",
      icon: "fa fa-object-group",
      label: "View Points",
      subItems: [],
      rID: null,
      searchPlaceHolder: null,
      searchType: null
    }

    if (this.viewPointsList) {
      this.viewPointsList.forEach((item) => {
        var viewPointItem = {
          caption: item.caption,
          icon: item.icon,
          count: 0,
          label: this.renameObject(item.label),
          url: item.url ? item.url : null,
        }

        //Rename according to mass rename
          if (viewPointItem.caption == 'Sites')
            viewPointItem.label = this.renameObject(this.translate.instant('langSites'))
          else if (viewPointItem.caption == 'Facilities')
            viewPointItem.label = this.renameObject(this.translate.instant('langFacilities'))
          else if (viewPointItem.caption == 'Cabinets')
            viewPointItem.label = this.renameObject(this.translate.instant('langCabinets'))
          else if (viewPointItem.caption == 'IP Networks')
            viewPointItem.label = this.renameObject('IPNetwork')

        viewPointItem.count = this.getObjectCount(item.countLabel)
        if (item.subItemLabel == 'Domains') {
          viewPointItem['subItems'] = [];
          var domains = this.getSubItem(response, item.subItemLabel)
          if (domains && domains.length > 1) {
            domains.forEach((domain) => {
              var domainObject = {
                caption: domain.domain,
                domain: domain.domain,
                icon: "fa fa-globe",
                label: domain.domain,
                url: "app/devices",
                count: domain.Count
              }
              viewPointItem['subItems'].push(domainObject);
            });
          }
          else if (domains && domains.length == 1) {
            var domainObject = {
              caption: "Domain",
              domain: domains[0].domain,
              icon: "fa fa-ipnetwork",
              label: domains[0].domain,
              url: "app/devices",
              count: domains.length
            }
            viewPointItem = domainObject;
          }
        }

        else if (item.subItemLabel == 'SharePointSites' && !this.checkDisableItem('Repositories')) {
          viewPointItem['subItems'] = [];
          var sharePoints = this.getSubItem(response, item.subItemLabel)
          if (sharePoints && sharePoints.length > 1) {
            sharePoints.forEach((sharePoint) => {
              var sharePointObject = {
                caption: sharePoint.Name,
                icon: "fas fa-hdd",
                label: sharePoint.Name,
                url: "app/sharepoint-repositories",
                typeId: sharePoint.RepositoryID,
                count: this.getObjectCount('SharePoints'),
                countNew: this.getObjectCountsNew('SharePoints')
              }
              viewPointItem['subItems'].push(sharePointObject);
            });
            viewPointItem.count = viewPointItem['subItems'] ? viewPointItem['subItems'].length : 0;
            viewPointsObject.subItems.push(viewPointItem);
          }
          else if (sharePoints && sharePoints.length == 1) {
            var sharePointObject = {
              caption: "SharePointRepositories",
              icon: "fas fa-cloud-download",
              label: sharePoints[0].Name,
              typeId: sharePoints[0].RepositoryID,
              url: "app/sharepoint-repositories",
              count: this.getObjectCount('SharePoints'),
              countNew: this.getObjectCountsNew('SharePoints')
            }
            viewPointItem = sharePointObject;
            viewPointsObject.subItems.push(viewPointItem);
          }
        }
        else if (item.subItemLabel == 'Reports') {
          viewPointItem['subItems'] = this.getSubItem(response, item.subItemLabel);
          viewPointItem.count = viewPointItem['subItems'] ? viewPointItem['subItems'].length : 0
        }

        else if (item.subItemLabel == 'ContactGroups') {
          viewPointItem['subItems'] = this.getSubItem(response, item.subItemLabel);
          viewPointItem.count = viewPointItem['subItems'] ? viewPointItem['subItems'].length : 0
        }
        else if (item.subItemLabel == 'Services') {
          viewPointItem['subItems'] = this.getSubItem(response, item.subItemLabel);
          viewPointItem['countNew'] = this.getObjectCountsNew('Services')
          if (viewPointItem['subItems']) {
            viewPointItem['subItems'].forEach((item) => {
              item['ServiceNameID'] = item.ServiceNameID ? item.ServiceNameID : null;
              item['count'] = item.count ? item.count : null;
            });
          }
          viewPointItem.count = this.getObjectCount('Services');
        }
        else if (item.subItemLabel) {
          viewPointItem['subItems'] = this.getSubItem(response, item.subItemLabel);
        }
        else if (item.caption == 'FileRepositories') {
          if (!this.checkDisableItem('Repositories') && viewPointItem.count >= 1) {
            viewPointsObject.subItems.push(viewPointItem);
            viewPointItem['countNew'] = this.getObjectCountsNew('Repositories')
          }
        }

        if (viewPointItem.caption == "IP Networks" || viewPointItem.caption == "Domains")
         viewPointItem['countNew'] = this.getObjectCountsNew(viewPointItem.caption)
        if (viewPointItem.caption == "VMware Hosts") 
          viewPointItem['countNew'] = this.getObjectCountsNew('VMHosts')
        if (viewPointItem.caption == "VMware VMs")
          viewPointItem['countNew'] = this.getObjectCountsNew('VMs')

        if (viewPointItem.count != 0) {
         if (item.caption == 'Password List') {
            const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
            if (currentUser.PasswordAccess == true
              && (currentUser.PasswordAdmin == true || currentUser.UserPasswordList == true)) {
              viewPointsObject.subItems.push(viewPointItem);
            }
         }
          else {
           if ((viewPointItem.caption == "Sites" || viewPointItem.caption == "Cabinets" || viewPointItem.caption == "Facilities")) {
             viewPointItem['countNew'] = this.getObjectCountsNew(viewPointItem.caption)
              if (!this.checkDisableItem('Sites'))
                viewPointsObject.subItems.push(viewPointItem);
           }
         
            else {
              if (item.caption != 'FileRepositories' && item.caption != 'SharePointRepositories')
                viewPointsObject.subItems.push(viewPointItem);
            }
          } 
        }
      });

      _menuList.push(viewPointsObject);

    }
  }

  getSubItem(response, searchType) {
    var subItems = [];
    if (response) {
      var mainItem = response.find((item) => (item['SQLData'] && item['SQLData'][searchType]));
      //console.log(mainItem);
      if (mainItem && searchType == 'Classes') {
        if (mainItem['SQLData'][searchType] && mainItem['SQLData'][searchType].length > 0) {
          if (mainItem['SQLData'][searchType][0].JsonData) {
            var data = JSON.parse(mainItem['SQLData'][searchType][0].JsonData);
            subItems = data ? data.Classes : [];
          }
        }
      }
      else if (mainItem && searchType == 'Services') {
        if (mainItem['SQLData'][searchType] && mainItem['SQLData'][searchType].length > 0) {
          if (mainItem['SQLData'][searchType][0].JsonData) {
            var data = JSON.parse(mainItem['SQLData'][searchType][0].JsonData);
            subItems = data ? data.Services : [];
          }
        }
      }
      else if (mainItem && searchType == 'Types')
        subItems = mainItem['SQLData'][searchType] ? mainItem['SQLData'][searchType][0] : [];
      else if (mainItem)
        subItems = mainItem['SQLData'][searchType];
      return subItems;
    }
  }

  getReturnTypeSubItemList(isDeviceDocument, subItemList, classId?) {
    if (subItemList) {
      var handleProperties = function (obj) {
        for (let key in obj) {
          if (obj.hasOwnProperty(key) && (typeof obj[key] === "object")) {
            handleProperties(obj[key])
          } else {
            if (key == "icon" || key == "link" || key == "fullUrl" || key == "url") {
              obj[key] = obj[key].toLowerCase();
            }
          }
        }
      }

      handleProperties(subItemList);
      if (subItemList && subItemList.length > 0) {
        if (isDeviceDocument) {
          subItemList.forEach((item) => {
            if (item.t2) {
              item['ClassID'] = item.t2 ? item.t2[0].ClassID : null;
              item['caption'] = item.t2 ? item.t2[0].caption : null;
              item['count'] = item.t2 ? item.t2[0].count : null;
              item['label'] = item.t2 ? item.t2[0].label : null;
              item['url'] = item.t2 ? item.t2[0].url : null;
              item['typeId'] = item.typeId ? item.typeId : null;
            }
            else if (item.t1) {
              item['typeId'] = item.t1 ? item.t1[0].typeId : null;
            }
          });
        }
        var objectSubItem = [];
        if (!classId) {
          objectSubItem = subItemList.filter((item) => item.ClassID == 0);
        }
        else if (classId) {
          objectSubItem = subItemList.filter((item) => item.ClassID == classId);
        }
        if (objectSubItem && objectSubItem.length > 0)
          objectSubItem.forEach((item) => {
            if (!isDeviceDocument) {
              item['typeId'] = item.t1 ? item.t1[0].typeId : null;
              if (classId)
                item['ClassID'] = null;
            }
          });
      }
    }
    return objectSubItem;
  }

  addObjectClass(allClassList, typeList, type, typeObject, isDeviceDocument?) {
    var classList = [];
    var classObjectSubItems = [];
    if (allClassList) {
      var isClassThere = allClassList.filter((item) => item.ClassType == type);
      if (isClassThere && isClassThere.length > 0) {
        isClassThere.forEach((classObject) => {
          const classObj = {
            ClassID: classObject.ClassID,
            ListAllInLeftMenuByDefault: classObject.ListAllInLeftMenuByDefault,
            caption: classObject.ClassName,
            icon: this.getIcon(classObject.icon),
            label: classObject.ClassName,
            searchPlaceHolder: 'Search ' + classObject.ClassName,
            searchType: type,
            rID: typeObject.rID,
            subItems: [{ icon: typeObject.subItems[0]['icon'], count: 0, caption: "All", label: "All", url: typeObject.subItems[0]['url'], ClassID: classObject.ClassID, countNew: this.getObjectCountsNew(type, classObject.ClassID) }]
          }

          classObjectSubItems = typeList ? this.getReturnTypeSubItemList(isDeviceDocument, typeList, classObject.ClassID) : [];
          if (classObjectSubItems && classObjectSubItems.length > 0) {
            let subItem = classObjectSubItems.map(obj => {
              if (obj.ClassID) {
                const { ClassID, ...rest } = obj;
                return rest;
              } else {
                return obj;
              }
            });
            classObj.subItems = [...classObj.subItems, ...subItem];
            if (classObjectSubItems.length > 0) {
              classObjectSubItems.forEach((subItem) => {
                classObj.subItems[0]['count'] += subItem.count;
              });
            }
          }
          else
            classObj.subItems = []

          classList.push(classObj);
        })
        return classList;
      }
      return classList;
    }
  }

  addFavorites(response, _menuList) {
    var favoritesList = this.getSubItem(response, 'Favorites');
    if (favoritesList && favoritesList.length > 0) {
      let favorites = {
        caption: "Favorites",
        icon: "fas fa-heart",
        label: "Favorites",
        count: favoritesList.length,
        subItems: [],
        searchPlaceHolder: "Search Favorites",
        searchType: this.translate.instant('langFavorite'),
        rID: "FavoritesList",
        ListAllInLeftMenuByDefault: true,
      }
      favoritesList.forEach((fav) => {
        const favoritesObj = {
          icon: "fas fa-heart mr-1",
          caption: fav.ItemName,
          label: fav.ItemName,
          count: 0,
          url: this.getFavoritesLink(fav)
        }
        var isfavoritesExist = favorites.subItems.find((favs) => favs.ItemName == favoritesObj.label && favs.ItemID == fav.ItemID && favs.ClientID == fav.ClientID);

        if (!isfavoritesExist)
          favorites.subItems.push(favoritesObj);
      });
      _menuList.push(favorites);
    }
  }

  setListAllInLeftMenuByDefault(response, type) {
    var ListAllInLeftMenuByDefault = this.getSubItem(response, 'ListAllInLeftMenuByDefault');
    if (ListAllInLeftMenuByDefault && ListAllInLeftMenuByDefault.length > 0) {
      var isListAllInLeftMenuByDefault = ListAllInLeftMenuByDefault.find((item) => item['field'] && item['field'] == 'ListAllInLeftMenuByDefault_' + type);
      if (isListAllInLeftMenuByDefault)
        return false;
    }
    return true;
  }

  setCompany(response, typeArray) {
    this.companyList = [];
    var companyList = [];
    companyList = this.getSubItem(response, 'CompanyLists');
    let lang = this.translate.instant('langCompanies');
    if (this.renameCompany() === lang) {
      lang = this.renameObject(this.translate.instant('langCompanies'))
    }
    const companyObject = {
      caption: this.translate.instant('langCompanies'),
      icon: "fa fa-company",
      label: lang,
      searchPlaceHolder: "Search Companies",
      searchType: this.translate.instant('langCompany'),
      subItems: [{
        caption: "All", count: this.getObjectCount('Companies'), icon: "fa fa-company", label: "All", url: "app/companies", countNew: this.getObjectCountsNew('Companies') }]
    }

    if (companyList) {
      companyList.forEach((item) => item.icon = 'fa-solid fa-screen-users');
    }

    if ((typeArray && typeArray['Companies']) || companyList) {
      var companies = typeArray['Companies'] ? JSON.parse(typeArray['Companies']) : [];
      companyObject.subItems = [...companyObject.subItems, ...companies, ...companyList];
      if (companyObject.subItems.length > 1)
        this.companyList.push(companyObject);
    }
  }

  setMenuForTypeClass(response, typeArray, classList, _menuList) {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    //Account
    if (!this.checkDisableItem('Accounts')) {
      const accountObject = {
        caption: this.translate.instant('langAccounts'),
        icon: "fa fa-account",
        label: this.renameObject(this.translate.instant('langAccounts')),
        searchPlaceHolder: "Search Accounts",
        searchType: this.translate.instant('langAccount'),
        rID: "AccountList",
        ListAllInLeftMenuByDefault: false,
        ClassID: 0,
        subItems: [{ caption: "All", count: this.getObjectCount('Accounts'), icon: "fa fa-account", label: "All", url: "app/accounts",countNew: this.getObjectCountsNew('Accounts')}],
      }
      var AccountTypes = typeArray['Accounts'] ? JSON.parse(typeArray['Accounts']) : [];

      var accountClassObject = this.addObjectClass(classList, AccountTypes, 'Account', accountObject);
      if (accountClassObject && accountClassObject.length > 0) {
        accountClassObject.forEach((classObject) => {
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, AccountTypes);
      if (subItems && subItems.length > 0) {
        accountObject.subItems = [...accountObject.subItems, ...subItems];
        accountObject.ListAllInLeftMenuByDefault = this.setListAllInLeftMenuByDefault(response, this.translate.instant('langAccount'));
        _menuList.push(accountObject);
      }
    }
    if (!this.checkDisableItem('Agreements')) {
      //Agreements

      const agreementsObject = {
        caption: this.translate.instant('langAgreements'),
        icon: "fas fa-file-certificate",
        label: this.renameObject(this.translate.instant('langAgreements')),
        searchPlaceHolder: "Search Agreements",
        searchType: this.translate.instant('langAgreement'),
        rID: "AgreementList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langAgreement')),
        subItems: [{ caption: "All", count: this.getObjectCount('Agreements'), icon: "fas fa-file-certificate", label: "All", url: "app/agreements", countNew: this.getObjectCountsNew(this.translate.instant('langAgreement')) }]
      }
      var AgreementsTypes = typeArray['Agreements'] ? JSON.parse(typeArray['Agreements']) : [];

      var agreementClassObject = this.addObjectClass(classList, AgreementsTypes, 'Agreement', agreementsObject);
      if (agreementClassObject && agreementClassObject.length > 0) {
        agreementClassObject.forEach((classObject) => {
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, AgreementsTypes);
      if (subItems && subItems.length > 0) {
        agreementsObject.subItems = [...agreementsObject.subItems, ...subItems];
        _menuList.push(agreementsObject);
      }
    }

    //Contact
    if (!this.checkDisableItem('Contacts')) {
      const contactObject = {
        caption: this.translate.instant('langContacts'),
        icon: "fa fa-contact",
        label: this.renameObject(this.translate.instant('langContacts')),
        searchPlaceHolder: "Search Contacts",
        searchType: this.translate.instant('langContact'),
        rID: "ContactList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langContact')),
        subItems: [{ caption: "All", count: this.getObjectCount('Contacts'), icon: "fa fa-contact", label: "All", url: "app/contacts", countNew: this.getObjectCountsNew(this.translate.instant('langContact'))}]
      }

      var ContactsTypes = typeArray['Contacts'] ? JSON.parse(typeArray['Contacts']) : [];

      var contactClassObject = this.addObjectClass(classList, ContactsTypes, 'Contact', contactObject);

      if (contactClassObject && contactClassObject.length > 0) {
        contactClassObject.forEach((classObject) => {
          if (classObject.subItems) {
            classObject.subItems.forEach((item) => {
              item.url = item.url == 'app/Contacts' ? 'app/contacts' : item.url;
            })
          }
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, ContactsTypes);
      //console.log(subItems);
      //console.log(ContactsTypes);
      if (subItems && subItems.length > 0) {
        contactObject.subItems = [...contactObject.subItems, ...subItems];
        _menuList.push(contactObject);
      }
    }

    //Configurations
    if (!this.checkDisableItem('ConfigItems')) {
      const configurationsObject = {
        caption: this.translate.instant('langConfigItems'),
        icon: "fas fa-configitem",
        label: this.renameObject(this.translate.instant('langConfigurations')),
        searchPlaceHolder: "Search Configurations",
        searchType: "ConfigObject",
        rID: "ConfigList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, 'ConfigObject'),
        subItems: [{ caption: "All", count: this.getObjectCount('Configurations'), icon: "fas fa-configitem", label: "All", url: "app/configurations", countNew: this.getObjectCountsNew('Configurations') }]
      }
      var ContactsTypes = typeArray['Configurations'] ? JSON.parse(typeArray['Configurations']) : [];

      var configurationsClassObject = this.addObjectClass(classList, ContactsTypes, 'Configurations', configurationsObject, true);
      if (configurationsClassObject && configurationsClassObject.length > 0) {
        configurationsClassObject.forEach((classObject) => {
          if (classObject.subItems) {
            classObject.subItems.forEach((item) => {
              item.url = item.url.toLowerCase() == 'app/configobjects' ? 'app/configurations' : item.url;
            })
          }
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(true, ContactsTypes);
      if (subItems && subItems.length > 0) {
        subItems.forEach((item) => {
          item.url = item.url.toLowerCase() == 'app/configobjects' ? 'app/configurations' : item.url;
        })
        configurationsObject.subItems = [...configurationsObject.subItems, ...subItems];
        _menuList.push(configurationsObject);
      }
    }


    //Devices
    if (!this.checkDisableItem('Devices')) {
      const devicesObject = {
        caption: this.translate.instant('langDevices'),
        icon: "icon-host",
        label: this.renameObject(this.translate.instant('langDevices')),
        searchPlaceHolder: "Search Devices",
        searchType: this.translate.instant('langDevice'),
        rID: "DeviceList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langDevice')),
        subItems: [{ caption: "All", count: this.getObjectCount('Devices'), icon: "icon-host", label: "All", url: "app/devices", countNew: this.getObjectCountsNew(this.translate.instant('langDevice'))}]
      }
      var DevicesTypes = typeArray['Devices'] ? JSON.parse(typeArray['Devices']) : [];

      var deviceClassObject = this.addObjectClass(classList, DevicesTypes, 'Device', devicesObject, true);
      if (deviceClassObject && deviceClassObject.length > 0) {
        deviceClassObject.forEach((classObject) => {
          if (classObject.subItems) {
            classObject.subItems.forEach((item) => {
              item.url = item.url == 'app/Devices' ? 'app/devices' : item.url;
            })
          }
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(true, DevicesTypes);
      if (subItems && subItems.length > 0) {
        subItems.forEach((item) => {
          item.url = item.url == 'app/Devices' ? 'app/devices' : item.url;
        })
        devicesObject.subItems = [...devicesObject.subItems, ...subItems];
        _menuList.push(devicesObject);
      }
    }
    //Document
    if (!this.checkDisableItem('Documents')) {
      const documentsObject = {
        caption: this.translate.instant('langDocuments'),
        icon: "fa fa-document",
        label: this.renameObject(this.translate.instant('langDocuments')),
        searchPlaceHolder: "Search Documents",
        searchType: this.translate.instant('langDocument'),
        rID: "DocumentList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langDocument')),
        subItems: [{ caption: "All", count: this.getObjectCount('Documents'), icon: "fa fa-document", label: "All", url: "app/documents", countNew: this.getObjectCountsNew(this.translate.instant('langDocument')) }]
      }


      var DocumentsTypes = typeArray['Documents'] ? JSON.parse(typeArray['Documents']) : [];

      var documentClassObject = this.addObjectClass(classList, DocumentsTypes, 'Document', documentsObject);
      if (documentClassObject && documentClassObject.length > 0) {
        documentClassObject.forEach((classObject) => {
          classObject.subItems.forEach((item) => {
            item.url = item.url == 'app/Documents' ? 'app/documents' : item.url;
          })
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, DocumentsTypes);
      if (subItems && subItems.length > 0) {
        documentsObject.subItems = [...documentsObject.subItems, ...subItems];
        _menuList.push(documentsObject);
      }
    }

    if (!this.checkDisableItem('KBs')) {
      const KBsObject = {
        caption: this.translate.instant('langKBs'),
        icon: "fa fa-kb",
        label: this.renameObject(this.translate.instant('langKBs')),
        searchPlaceHolder: "Search Knowledge Base",
        searchType: this.translate.instant('langKB'),
        rID: "KBList",
        ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langKB')),
        subItems: [{ caption: "All", count: this.getObjectCount('KBs'), icon: "fa fa-kb", rID: "KBList", label: "All", url: "app/kbs", countNew: this.getObjectCountsNew(this.translate.instant('langKB'))},
        {
          icon: "fa fa-kb", count: null, caption: "AllGlobal", label: "Global KBs Only", url: "app/kbs", rID: "KBList", ListAllInLeftMenuByDefault: true
        },
        {
          icon: "fa fa-kb", count: null, caption: "LastUpdatedKBs", label: "Last 20 Updated KBs", url: "app/kbs", rID: "KBList", ListAllInLeftMenuByDefault: true
        },
        ]
      }

      if (this.company) {
        KBsObject.subItems[1]['label'] = this.company.length > 10 ? this.company.substring(0, 10) + '... KBs' : this.company + '... KBs';
        KBsObject.subItems[1]['caption'] = 'AllCompanyKBs';
        KBsObject.subItems[2]['caption'] = 'CompanyKBs';
      }


      var KBsTypes = typeArray['KBs'] ? JSON.parse(typeArray['KBs']) : [];

      var kbClassObject = this.addObjectClass(classList, KBsTypes, 'KB', KBsObject);
      if (kbClassObject && kbClassObject.length > 0) {
        kbClassObject.forEach((classObject) => {
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, KBsTypes);
      if (subItems && subItems.length > 0) {
        KBsObject.subItems = [...KBsObject.subItems, ...subItems];
      }

      _menuList.push(KBsObject);
    }

    //Form
    if (!this.checkDisableItem('Forms')) {
      if (setting && setting.serviceArea != 'KB') {
        const FormObject = {
          caption: "Forms",
          icon: "fi flaticon-note",
          label: this.renameObject("Forms"),
          searchPlaceHolder: 'Search Forms',
          searchType: this.translate.instant('langForm'),
          rID: "Form",
          ListAllInLeftMenuByDefault: this.setListAllInLeftMenuByDefault(response, this.translate.instant('langForms')),
          subItems: [{ caption: "All", count: this.getObjectCount('Forms'), icon: "fa fa-forms", label: "All", url: "app/forms" }]
        }

        var FormsTypes = typeArray['Forms'] ? JSON.parse(typeArray['Forms']) : [];

      var formsClassObject = this.addObjectClass(classList, FormsTypes, 'Forms', FormObject, true);
      if (formsClassObject && formsClassObject.length > 0) {
        formsClassObject.forEach((classObject) => {
          if (classObject.subItems) {
            classObject.subItems.forEach((item) => {
              item.url = item.url == 'app/forms' ? 'app/forms' : item.url;
            })
          }
          _menuList.push(classObject);
        });
      }

      var subItems = this.getReturnTypeSubItemList(false, FormsTypes);
      if (subItems && subItems.length > 0) {
        subItems.forEach((item) => {
          item.url = item.url == 'app/forms' ? 'app/forms' : item.url;
        })
        FormObject.subItems = [...FormObject.subItems, ...subItems];
        _menuList.push(FormObject);
      }
      }
    }
  }

  getFavoritesLink(favorite) {
    if (favorite.ItemType == 'Company' || favorite.ItemType == 'Client' || favorite.ItemTypeName == 'Company')
      return `/app/companies/${favorite.ClientID}`;
    else if (favorite.ItemType == 'Article')
      return `/app/kbs/${favorite.ClientID}/${favorite.ItemID}`;
    else {
      const type = favorite.ItemType.toLowerCase().replace(" ", "") + 's';
      return `/app/${type}/${favorite.ClientID ? favorite.ClientID : 0}/${favorite.ItemID}`;
    }
  }

  setMenuFromLocalstorage(clientID: any = null) {
    var previousMenu;
    if (clientID == null)
      clientID = GlobalConstants.clientId;

    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (clientID)
      previousMenu = this.storageManager.localStorageGetItem('Client_' + clientID + '_' + KEYS.PREVIOUS_MENU + '_' + currentUser.UserID);
    else
      previousMenu = this.storageManager.localStorageGetItem(KEYS.GLOBAL_PREVIOUS_MENU + '_' + currentUser.UserID);

    if (previousMenu) {
      //this.canUpdateLeftMenuClientId = true;
      this._onMenuUpdate(previousMenu, this.isFocusSet, true);
    }
  }

  companyInitialSet(value = true) {
    if (this.compactSidebar && value)
      this.isCompanyInitalShow = true;
    else
      this.isCompanyInitalShow = false;
  }


  renameObject(translateValue) {
    var options = [];

    if (translateValue == 'Configs')
      translateValue = 'Configurations';
    /* if (translateValue == 'Facilities') 
      translateValue = 'Facilitys'; */

    if (localStorage.getItem('login_setting')) {
      var login_setting = JSON.parse(localStorage.getItem('login_setting'));
      options = login_setting.Options ? login_setting.Options : []
    }

    if (options && options.length > 0) {
      var lastChar = translateValue.substr(translateValue.length - 1);

      var renameObj = options.filter((obj) => translateValue == obj.Type
        || translateValue == obj.Type.toLowerCase() || translateValue == obj.Type + "s"
        || translateValue == obj.Type.toLowerCase() + "s");

      if (translateValue == this.translate.instant('langFacilities')) 
        var renameObj = options.filter((obj) => obj.Type == 'Facility');
      if (translateValue == this.translate.instant('langCompanies')) 
        var renameObj = options.filter((obj) => obj.Type == 'Company');
      if (renameObj.length > 0) {
        var valueToReplace = '';
        if (lastChar == 's')
          valueToReplace = renameObj[0].ValuePlural
        else
          valueToReplace = renameObj[0].Value

        if (translateValue.includes(translateValue.toLowerCase()))
          translateValue = translateValue.replace(translateValue.toLowerCase(), valueToReplace);
        else
          translateValue = translateValue.replace(translateValue, valueToReplace);
      }
    }

    
    translateValue = translateValue.replaceAll('&amp;', '&');
    translateValue = translateValue.replaceAll('&#39;', '\'');
    translateValue = translateValue.replaceAll('&gt;', '<');
    translateValue = translateValue.replaceAll('&lt', '>');

    return translateValue;
  }

  renameCompany() {
    var GeneralDisabledFeatures = (this.user && this.user.GeneralDisabledFeatures) ? this.user.GeneralDisabledFeatures.split(',') : [];
    var companies = GeneralDisabledFeatures.find((item) => item.includes('-Companies'));
    if (companies) {
      return companies = companies.split("-Companies:-").length > 0 ? companies.split("-Companies:-")[1] : this.translate.instant('langCompanies')
    }
    else
      return this.translate.instant('langCompanies')
  }


  generateUrlWithQueryParams(url, queryParams): string {
    if (queryParams) {
      const queryString = Object.keys(queryParams)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(queryParams[key])}`)
        .join('&');

      return `${url}?${queryString}`;
    }
    else
      return `${url}`;
  }

  getLink(menu) {
    if (menu && (menu.caption == 'My Document List' || menu.caption == 'My Contact Info' ||
      menu.caption == 'My Password List' || menu.caption == 'My Settings')) {
      if (menu.link && !menu.link.includes('app'))
        return menu.link = '/app' + menu.link;
      else
        return menu.link;
    }
    else
      return menu.link;
  }

  checkDisableItem(type) {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    var generalDisableFeatures = "";
    var objDisabledFeatures = "";

    if (currentUser && currentUser.GeneralDisabledFeatures)
      generalDisableFeatures = currentUser.GeneralDisabledFeatures;

    if (currentUser && currentUser.DisabledFeatures)
      objDisabledFeatures = currentUser.DisabledFeatures;

    const disableMenuItem = generalDisableFeatures.split(',');
    const disabledFeatures = objDisabledFeatures.split(',');

    var isDisable = false;
    if (disableMenuItem && disableMenuItem.length > 0 && disableMenuItem.includes(type)) {
      isDisable = true;
    }
    if (disabledFeatures && disabledFeatures.length > 0 && disabledFeatures.includes(type)) {
      isDisable = true;
    }
    return isDisable;
  }

  getObjectCountsNew(type, Classid = 0) {
    if (type && this.CountsNew) {
      var isNewCountAdd = this.CountsNew.find((field) => field.ItemName.includes(type) && field.Classid == Classid && field.Count >= 1);
      if (isNewCountAdd) {
        return isNewCountAdd['Count'];
      }
    }
    return null;
  }

  companyInitialValueSet() {
    if (this.smallMenu) {
      this.isCompanyInitalShow = false;
      this.smallMenu = false;
    }
  }

  isActiveEndsWith(link: string): boolean {
    return this.activeLink.endsWith(link)
  }

  isActiveIncludes(link: string): boolean {
    return this.activeLink.includes(link)
  }

  handleClick(link: string, queryParams: { [key: string]: any } | null, count: number): void {
    this.restMenuCache(true);
     // Default count to 0 if null or undefined
    let normalizedCount = count ?? 0;
    // Sanitize queryParams to remove null or undefined keys
    let sanitizedQueryParams = this.sanitizeQueryParams(queryParams);
    // Update active link
    this.activeLink = this.createActiveLink(link, sanitizedQueryParams)
    // Use the shared navigation service
    this.sharedService.navigateWithConfirmation(link, sanitizedQueryParams, normalizedCount);
  }

  sanitizeQueryParams(queryParams: { [key: string]: any } | null): { [key: string]: any } | null {
    if (!queryParams) return null;
  
    const sanitized = Object.keys(queryParams).reduce((acc, key) => {
      if (queryParams[key] !== null && queryParams[key] !== undefined) {
        acc[key] = queryParams[key];
      }
      return acc;
    }, {} as { [key: string]: any });
  
    return Object.keys(sanitized).length > 0 ? sanitized : null;
  }

  createActiveLink(link: string, queryParams: Record<string, any>): string {
    const params = new URLSearchParams();
    if (queryParams) {
      for (const [key, value] of Object.entries(queryParams)) {
        if (value !== null && value !== undefined) {
          params.append(key, value);
        }
      }
    }
    return params.toString() ? `${link}?${params.toString()}` : link;
  }

  setMenuCacheValue() {
    if (localStorage.getItem(KEYS.ADD_OBJECT_URL)) {
      this.collapseObj = JSON.parse(localStorage.getItem(KEYS.ADD_OBJECT_URL));
      this.searchTerm = this.collapseObj?.searchTerm ? this.collapseObj.searchTerm : null;
      if (this.collapseObj && this.menusList.length) {
        if (this.collapseObj['ClassID'])
          var data = this.menusList.find((obj) => obj.caption == this.collapseObj.caption && obj.ClassID == this.collapseObj['ClassID']);
        else
          var data = this.menusList.find((obj) => obj.caption == this.collapseObj.caption);

        if (data) {
          this.menusList.map((col) => {
            if (col.id === data.id) {
              col.showMenu = true;
            }
              
          });
        }
        //this.companyList.map((col) => {
        //  if (col.id === this.collapseObj.id) {
        //    col.showMenu = !col.showMenu;
        //  }
           
        //});
      }
    } else {
      this.restMenuCache(false);
    }
  }

  restMenuCache(storage = false) {
    if (storage) {
      localStorage.removeItem(KEYS.ADD_OBJECT_URL);
    }
    this.collapseObj = null;
    this.searchTerm = null;
  }

}

