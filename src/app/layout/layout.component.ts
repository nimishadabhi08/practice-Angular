import {
  Component,
  ViewEncapsulation,
  ElementRef, Renderer2,
  NgZone,
  ViewChild, HostBinding, OnInit, OnDestroy
} from '@angular/core';
import {
  Router,
  Event as RouterEvent,
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError,
  Route,
  ActivatedRoute,
} from '@angular/router';
import { AppConfig } from '../app.config';
import { KEYS } from '../services/keys';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { WidgetSettingComponent } from './widget-setting/widget-setting.component';
import { HttpClient } from '@angular/common/http';
import { SidebarComponent } from './sidebar/sidebar.component';
import { NavbarComponent } from './navbar/navbar.component';
import { LayoutService } from './layout.service';
import { LockAdminMessageService } from '../services/lock-admin-message.service';
import { SharedService } from '../shared/shared.service';
import { DateFormatService } from '../services/date-format.service';
import { CustomizerComponent } from '../shared/customizer/customizer.component';
import { PortalImportComponent } from './portal-import-modal/steps/portal-import/portal-import.component';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { ImportType } from './portal-import-modal/models/import-type';
import { environment } from '../../environments/environment';
import { SidebarService } from './sidebar/sidebar.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { SizeDetectorService } from '../components/size-detector/size-detector.service';
import { Subscription } from 'rxjs';
import { ScreenSize } from '../components/size-detector/screen-size.enum';
import { MapInteraction, MapService } from './sidebar/maps/map.service';
import { MapsComponent } from './sidebar/maps/maps.component';
import { LogsFeedComponent } from './logs-feed/logs-feed.component';
import { GlobalConstants } from '../core/helpers/global-constants';
import { LoaderService } from '../components/loader/loader.service';

declare let jQuery: any;
declare let Hammer: any;
declare let Raphael: any;
declare let moment: any;

@Component({
  selector: 'app-layout',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './layout.template.html',
  styleUrls: ['./layout.style.scss'],
})
export class LayoutComponent implements OnInit, OnDestroy {
  @ViewChild(SidebarComponent, { static: true }) sidebar: SidebarComponent;
  @ViewChild(NavbarComponent, { static: true }) navbar: NavbarComponent;
  @ViewChild(CustomizerComponent, { static: true }) customizer: CustomizerComponent;
  @ViewChild(PortalImportComponent, { static: true }) portalImportComponent: PortalImportComponent;
  @ViewChild('logFeedModal', { static: true }) logFeedModal: LogsFeedComponent;
  @ViewChild('openAIChatModal', { static: true }) public openAIChatModal: ModalDirective;
  @ViewChild('passwordGenerateModal', { static: true }) public passwordGenerateModal: ModalDirective;
  @ViewChild('aiSearchModal', { static: true }) public aiSearchModal: ModalDirective;
  @HostBinding('class.nav-static') navStatic: boolean = true;
  @HostBinding('class.app') appClass: boolean = true;
  moment = moment;
  config: any;
  configFn: any;
  $sidebar: any;
  $navbar: any;
  el: ElementRef;
  router: Router;
  user: any;
  buildNumber = environment.appVersion;
  layoutOptions: any = {};
  @ViewChild('spinnerElement', { static: true }) spinnerElement: ElementRef;
  @ViewChild('routerComponent', { static: true }) routerComponent: ElementRef;
  @ViewChild('widgetSettingModal', { static: true }) widgetSettingModal: WidgetSettingComponent;
  @ViewChild('mapModel', { static: true }) mapModal: MapsComponent;
  displayLockAdminMessage: boolean;
  lockAdminMessage: string;
  QRCode: string;

  dateFormatForMoment: any;
  navigationType: 'sidebar' | 'topbar';
  subscriptions = new Subscription();
  screenSize: ScreenSize;
  logsFeed: any;
  Feeds: any = [];
  isDataGet: boolean = false;
  isLogFeedShow: boolean = false;
  searchResultData: any = [];
  openAISearchKeyword: any = "";

  openAISearchModel: any = [];
  constructor(
    config: AppConfig,
    private storageManager: LocalStoreManager,
    el: ElementRef,
    router: Router,
    private renderer: Renderer2,
    private ngZone: NgZone,
    private http: HttpClient,
    private layoutService: LayoutService,
    private lockAdminMessageService: LockAdminMessageService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private _modalService: BsModalService,
    private sidebarService: SidebarService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private sizeDetector: SizeDetectorService,
    private mapService: MapService,
    private route: ActivatedRoute,
    private loader: LoaderService
  ) {
    //router.events.subscribe((params) => {
    //  if (params['url']) {
    //    if (params['url'].includes('dashboard')) {
    //      if (!this.isDataGet) {
    //        this.getloadLogsFeeds();
    //     }
    //    }
    //    else 
    //      this.isDataGet = false;
    //  }
    //});
    Raphael.prototype.safari = function (): any { return; };
    this.el = el;
    this.config = config.getConfig();
    this.configFn = config;
    this.router = router;
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.user)
      this.user.LastLoginDate = moment(this.user.LastLoginDate);

    this.setUpLockAdminMessage();

    if (this.storageManager.getDataObject<any>(KEYS.CURRENT_USER) == null) {
      const redirectUrl = this.router.routerState.snapshot.url;
      this.router.navigate(['/login'], { queryParams: { redirectUrl: redirectUrl } });
    }

    this.getDateTimeFormat();
  }

  private async setUpLockAdminMessage() {
    this.lockAdminMessageService.getLockAdminMessage().subscribe(i => {
      this.displayLockAdminMessage = i ? true : false;
      this.lockAdminMessage = i ? i : '';
    });
  }

  onActivate(componentReference) {
    if (componentReference.modalEmit) {
      componentReference.modalEmit.subscribe((data) => {
        this.search(data);
      });
    }

    if (componentReference.refreshCompanyName) {
      componentReference.refreshCompanyName.subscribe(() => {
        this.sidebar.getMenu();
        this.navbar.getRecentCompanyList();
      });
    }

    if (componentReference.refreshMenu) {
      componentReference.refreshMenu.subscribe(() => {
        this.sidebar.refreshMenu();
      });
    }
    if (componentReference.refreshMenuForce) {
      componentReference.refreshMenuForce.subscribe(() => {
        this.sidebar.refreshMenu(true);
      });
    }
    if (componentReference.refreshExternalLinks) {
      componentReference.refreshExternalLinks.subscribe(() => {
        this.navbar.refreshExternalLinks();
      });
    }

    if (componentReference.openPortalImport) {
      componentReference.openPortalImport.subscribe((type: ImportType) => {
        const ref = this._modalService.show(PortalImportComponent);
        ref.content.type = type;
      });
    }

    if (componentReference.refreshCenterLogo) {
      componentReference.refreshCenterLogo.subscribe(() => {
        this.sidebar.getPageSettings(true);;
      });
    }

    if (componentReference.dashboardService)
      this.navbar.getRecentCompanyList();

    let mapSub = this.mapService.map$.subscribe(({ action, payload }) => {
      switch (action) {
        case MapInteraction.SHOW:
          this.mapModal.show(payload);
          break;
        case MapInteraction.HIDE:
          this.mapModal.close();
          break;
        default:
          break;
      }

    });
    this.subscriptions.add(mapSub);
  }

  toggleSidebarListener(): void {
    this.sidebar.toggleExpand();
  }

  onSideBarOpenClose(event) {
    if (event == 'search') {
      this.sidebar.hideSideBar = true;
    }
    else {
      this.sidebar.hideSideBar = false;
    }
    //var width = window.innerWidth;
    //if (width < 450) {
    //  if (event == 'search') {
    //    this.sidebar.hideSideBar = true;
    //  }
    //  else {
    //    this.sidebar.hideSideBar = false;
    //  }
    //}
  }
  toggleNavigationState(): void {
    this.navStatic = !this.navStatic;
    if (!this.navStatic) {
      this.collapseNavigation();
    }
  }

  expandNavigation(): void {
    // this method only makes sense for non-static navigation state
    if (this.isNavigationStatic()
      && (this.configFn.isScreen('lg') || this.configFn.isScreen('xl'))) { return; }

    jQuery('app-layout').removeClass('nav-collapsed');
    this.$sidebar.find('.active .active').closest('.collapse').collapse('show')
      .siblings('[data-toggle=collapse]').removeClass('collapsed');
  }

  collapseNavigation(): void {
    // this method only makes sense for non-static navigation state
    if (this.isNavigationStatic()
      && (this.configFn.isScreen('lg') || this.configFn.isScreen('xl'))) { return; }

    jQuery('app-layout').addClass('nav-collapsed');
    this.$sidebar.find('.collapse.in').collapse('hide')
      .siblings('[data-toggle=collapse]').addClass('collapsed');
  }

  /**
   * Check and set navigation collapse according to screen size and navigation state
   */
  checkNavigationState(): void {
    if (this.isNavigationStatic()) {
      if (this.configFn.isScreen('sm')
        || this.configFn.isScreen('xs') || this.configFn.isScreen('md')) {
        this.collapseNavigation();
      }
    } else {
      if (this.configFn.isScreen('lg') || this.configFn.isScreen('xl')) {
        setTimeout(() => {
          this.collapseNavigation();
        }, this.config.settings.navCollapseTimeout);
      } else {
        this.collapseNavigation();
      }
    }
  }

  isNavigationStatic(): boolean {
    return this.navStatic === true;
  }

  toggleNavigationCollapseState(): void {
    if (jQuery('app-layout').is('.nav-collapsed')) {
      this.expandNavigation();
    } else {
      this.collapseNavigation();
    }
  }

  _sidebarMouseEnter(): void {
    
    if (this.configFn.isScreen('lg') || this.configFn.isScreen('xl')) {
      this.expandNavigation();
      this.sidebar.expandSidebar();
    }

    //this.expandNavigation();
    //this.sidebar.expandSidebar();
  }
  _sidebarMouseLeave(): void {
    if (this.configFn.isScreen('lg') || this.configFn.isScreen('xl')) {
      this.collapseNavigation();
      this.sidebar.toggleExpand();
    }

    //this.collapseNavigation();
    //this.sidebar.toggleExpand();
  }

  enableSwipeCollapsing(): void {
    const swipe = new Hammer(document.getElementById('content-wrap'));

    swipe.on('swipeleft', () => {
      setTimeout(() => {

        if (this.configFn.isScreen('xs') || this.configFn.isScreen('sm') || this.configFn.isScreen('md')) {
          this.sidebar.hideSidebar();
        }
      });
    });

    swipe.on('swiperight', () => {
      if (this.configFn.isScreen('xs') || this.configFn.isScreen('sm') || this.configFn.isScreen('md')) {
        this.sidebar.expandSidebar();
      }
    });
  }

  collapseNavIfSmallScreen(): void {
    if (this.configFn.isScreen('xs')
      || this.configFn.isScreen('sm') || this.configFn.isScreen('md')) {
      this.collapseNavigation();
    }
  }

  ngOnInit(): void {
    this.navigationType = 'sidebar';
    
    if (localStorage.getItem('nav-static') === 'true') {
      this.navStatic = true;
    }

    this.layoutService.customizerChangeEmitted$.subscribe(res => {
      setTimeout(_ => {
        this.layoutOptions = res;
        var size;
        if (res.zoom=='sm') {
          size = 'sm';
        } else if(res.zoom == 'md') {
          size = 'md';
        }
        else {
          size = 'lg'
        }
        this.toogleZoom(size);
        this.onScreenSizeChange();
      }, 10);

    });

    const $el = jQuery(this.el.nativeElement);
    this.$sidebar = $el.find('app-sidebar');
    this.$navbar = $el.find('app-navbar');

    $el.find('a[href="#"]').on('click', (e) => {
      e.preventDefault();
    });

    this.$sidebar.on('mouseenter', this._sidebarMouseEnter.bind(this));
    this.$sidebar.on('mouseleave', this._sidebarMouseLeave.bind(this));

    this.checkNavigationState();
    
    this.$sidebar.on('click', () => {
      if (!this.sidebar.showSidebar) {
        this.sidebar.expandSidebar();
      }
    });

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        if (event.url.toLowerCase().indexOf("/login") >= 0)
          this.sharedService.toogleZoom(false);
      }

      if (event instanceof NavigationEnd) {
        if (event.url.toLowerCase().indexOf("/login") >= 0)
          this.sharedService.toogleZoom(false);
      }

      this._navigationInterceptor(event);
      this.collapseNavIfSmallScreen();
      window.scrollTo(0, 0);
    });

    if ('ontouchstart' in window) {
      this.enableSwipeCollapsing();
    }

    this.$sidebar.find('.collapse').on('show.bs.collapse', function (e): void {
      // execute only if we're actually the .collapse element initiated event
      // return for bubbled events
      if (e.target !== e.currentTarget) { return; }

      const $triggerLink = jQuery(this).prev('[data-toggle=collapse]');
      jQuery($triggerLink.data('parent'))
        .find('.collapse.show').not(jQuery(this)).collapse('hide');
    })
      /* adding additional classes to navigation link li-parent
       for several purposes. see navigation styles */
      .on('show.bs.collapse', function (e): void {
        // execute only if we're actually the .collapse element initiated event
        // return for bubbled events
        if (e.target !== e.currentTarget) { return; }

        jQuery(this).closest('li').addClass('open');
      }).on('hide.bs.collapse', function (e): void {
        // execute only if we're actually the .collapse element initiated event
        // return for bubbled events
        if (e.target !== e.currentTarget) { return; }

        jQuery(this).closest('li').removeClass('open');
      });

    // Perform here a left menu load to ensure we got the left menu data
    this.sidebarService.forceLeftMenuRefresh();

    // Update current navigation on screen change
    // Subscribe to screen size changes (Bootstrap dependent)
    const sizeDetectorSub = this.sizeDetector.onResize$.subscribe(size => {
      this.screenSize = size;
      this.onScreenSizeChange();
    });

    this.subscriptions.add(sizeDetectorSub);
  }

  /**
   * Callback that will respond to screen size changes.
   */
  private onScreenSizeChange() {
    // Rules: if topbar is enabled in theme settings, and screen size is LG or above,
    // then maintain topbar navigation. Otherwise, disable and enable normal sidebar navigation.
    if (this.layoutOptions.topbarNavigation) {
      switch (this.screenSize) {
        case ScreenSize.XS:
          this.navigationType = 'sidebar';
          break;
        case ScreenSize.SM:
          this.navigationType = 'sidebar';
          break;
        case ScreenSize.MD:
          this.navigationType = 'sidebar';
          break;
        default:
          this.navigationType = 'topbar';
          break;
      }
    }
    else {
      this.navigationType = 'sidebar';
    }

    if (this.navigationType == 'topbar') 
      $('ngx-loading-bar').css('top','0px');
    else
      $('ngx-loading-bar').css('top', '50px');
  }

  private _navigationInterceptor(event: RouterEvent): void {

    if (event instanceof NavigationStart) {
      // We wanna run this function outside of Angular's zone to
      // bypass change detection
      this.ngZone.runOutsideAngular(() => {

        // For simplicity we are going to turn opacity on / off
        // you could add/remove a class for more advanced styling
        // and enter/leave animation of the spinner
        this.renderer.setStyle(
          this.spinnerElement.nativeElement,
          'opacity',
          '1'
        );
        this.renderer.setStyle(
          this.routerComponent.nativeElement,
          'opacity',
          '0'
        );
      });
    }
    if (event instanceof NavigationEnd) {
      this._hideSpinner();
      this.generateQRCode();
    }

    // Set loading state to false in both of the below events to
    // hide the spinner in case a request fails
    if (event instanceof NavigationCancel) {
      this._hideSpinner();
    }
    if (event instanceof NavigationError) {
      this._hideSpinner();
    }
  }

  private _hideSpinner(): void {
    // We wanna run this function outside of Angular's zone to
    // bypass change detection,
    this.ngZone.runOutsideAngular(() => {

      // For simplicity we are going to turn opacity on / off
      // you could add/remove a class for more advanced styling
      // and enter/leave animation of the spinner
      this.renderer.setStyle(
        this.spinnerElement.nativeElement,
        'opacity',
        '0'
      );
      this.renderer.setStyle(
        this.routerComponent.nativeElement,
        'opacity',
        '1'
      );
    });
  }


  // dateNow : Date = new Date();
  // dateNowISO = this.dateNow.toISOString();
  // dateNowMilliseconds = this.dateNow.getTime();

  search(event) {
    if (event === 'ConfigObject') {
      localStorage.setItem('searchType', 'Configuration');
    } else {
      localStorage.setItem('searchType', event);
    }
    this.navbar.togglesearchoption();
  }


  widgetsSetting() {
    this.widgetSettingModal.show();
  }

  public shouldDisplayWidgetSetting(): boolean {
    const routerSnapshot = this.router.routerState.snapshot.url;

    if (routerSnapshot.includes('dashboard') || routerSnapshot.includes('companies/')) {
      return true;
    } else {
      return false;
    }
  }

  public refreshMenu(): void {
    this.sidebar.redirectDashboard();
  }

  shouldDisplayQRCode() {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.user != null) {
      if (this.user.GeneralDisabledFeatures != undefined && this.user.GeneralDisabledFeatures != null) {
        if (this.user.GeneralDisabledFeatures.indexOf("DisplayQRCodes") >= 0) {
          this.generateQRCode();
          return true;
        }
      }
    }
    return false;
  }

  generateQRCode() {
    this.QRCode = this.config.rootURL + "/portal3/asp.net/qrcode/qrcode.aspx?Code=" + document.location.href;
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  public toggleDisplaySettings(): void {
    this.customizer.toggleCustomizer();
  }

  public toogleZoom(zoom) {
    this.sharedService.toogleZoom(zoom);
  }

  public isSafari() {
    var is_chrome = navigator.userAgent.indexOf('Chrome') > -1;
    var is_explorer = navigator.userAgent.indexOf('MSIE') > -1;
    var is_firefox = navigator.userAgent.indexOf('Firefox') > -1;
    var is_safari = navigator.userAgent.indexOf("Safari") > -1;
    var is_opera = navigator.userAgent.toLowerCase().indexOf("op") > -1;
    if ((is_chrome) && (is_safari)) { is_safari = false; }
    if ((is_chrome) && (is_opera)) { is_chrome = false; }
    return is_safari;
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
  async getloadLogsFeeds() {
    this.loader.show();
    var response = await this.layoutService.getloadLogsFeeds(GlobalConstants.clientId).toPromise();
      if (response) {
        this.logsFeed = response;
        this.Feeds = response;
        this.logFeedModal.show(this.Feeds);
        this.isLogFeedShow = true;
        this.loader.hide();
      }
  }
  logFeedEvent() {
    this.getloadLogsFeeds();
  }

  mainContent() {
    this.isLogFeedShow = false;
  }
  searchResultEvent(data) {
    this.searchResultData = data;
  }


  openAIModal() {
    this.openAIChatModal.show();
    jQuery("#aiLogo").attr("src", (jQuery("#showMe").attr("src")));
  }

  closeOpenAPIModal() {
    this.openAIChatModal.hide();
  }

  searchOpenAI() {

    if (this.openAISearchKeyword != "") {
      var newData = [];

      this.openAISearchModel.forEach((item) => {
        if (item.Type != "Processing")
          newData.push(item);
      });

      this.openAISearchModel = newData;

      this.openAISearchModel.push({
        Type: "Question",
        Message: this.openAISearchKeyword
      });

      this.openAISearchModel.push({
        Type: "Processing",
        Message: ""
      });

      this.layoutService.searchOpenAI(this.openAISearchKeyword)
        .subscribe(response => {
          if (response.Success == false) {
            this.toastr.error(response.Message);
          }
          else {
            this.openAISearchModel.push({
              Type: "Answer",
              Message: response.Message
            });

            var newData = [];

            this.openAISearchModel.forEach((item) => {
              if (item.Type != "Processing")
                newData.push(item);
            });

            this.openAISearchModel = newData;
            this.openAISearchKeyword = "";
          }
        }, error => {
          this.toastr.error("Some error occurs while search data");
          console.log('error: ', error);
        })
    }
    
  }

  newChat() {
    this.openAISearchModel = [];
  }

  topbarDropdownHide() {
    if (this.navigationType == 'topbar') {
      $('.topbar-dropdown-menu').removeClass('show');
    }
  }

  openPasswordGenerateModal() {
    this.passwordGenerateModal.show();
  }

  closeOpenPasswordGenerateModal() {
    this.passwordGenerateModal.hide();
  }

  openAISearch(open) {
    if (open) {
      this.aiSearchModal.show();
    } else {
      this.aiSearchModal.hide();
    }
  }

  get hideAppLink() {
    return localStorage.getItem('hideHelp') ? true : false;
  }
}
