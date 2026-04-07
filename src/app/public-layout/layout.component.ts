import {
  Component,
  ViewEncapsulation,
  ElementRef, Renderer2,
  NgZone,
  ViewChild, HostBinding, OnInit
} from '@angular/core';
import {
  Router,
  Event as RouterEvent,
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError,
  ActivatedRoute,
} from '@angular/router';
import { AppConfig } from '../app.config';
import { KEYS } from '../services/keys';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { HttpClient } from '@angular/common/http';
import { SidebarComponent } from './sidebar/sidebar.component';
import { LayoutService } from './layout.service';
import { SharedService } from '../shared/shared.service';
import { CustomizerComponent } from '../shared/customizer/customizer.component';
import { BsModalService } from 'ngx-bootstrap/modal';
import { environment } from '../../environments/environment';
import { SidebarService } from './sidebar/sidebar.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../core/helpers/global-constants';
import { Subscription } from 'rxjs';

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
export class LayoutComponent implements OnInit {

  @ViewChild(SidebarComponent, { static: true }) sidebar: SidebarComponent;
  @ViewChild(CustomizerComponent, { static: true }) customizer: CustomizerComponent;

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

  displayLockAdminMessage: boolean;
  lockAdminMessage: string;
  QRCode: string;

  private paramsSub: Subscription;

  dateFormatForMoment: any;

  constructor(
    config: AppConfig,
    private storageManager: LocalStoreManager,
    el: ElementRef,
    router: Router,
    private renderer: Renderer2,
    private ngZone: NgZone,
    private http: HttpClient,
    private layoutService: LayoutService,
    private sharedService: SharedService,
    private _modalService: BsModalService,
    private sidebarService: SidebarService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private route: ActivatedRoute
  ) {

    Raphael.prototype.safari = function (): any { return; };
    this.el = el;
    this.config = config.getConfig();
    this.configFn = config;
    this.router = router;

    this.paramsSub = this.route.queryParams
      .subscribe(params => {
        if (params.Permalink) {
          GlobalConstants.setPermalink(params.Permalink);
        }
        else {
          this.router.navigate(['login']);
        }
      });
  }

  toggleSidebarListener(): void {
    this.sidebar.toggleExpand();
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
      
    }
    this.sidebar.toggleExpand();
  }
  _sidebarMouseLeave(): void {
    if (this.configFn.isScreen('lg') || this.configFn.isScreen('xl')) {
      this.collapseNavigation();
    }
    this.sidebar.toggleExpand();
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
    if (localStorage.getItem('nav-static') === 'true') {
      this.navStatic = true;
    }

    this.toogleZoom(false);
    this.layoutService.customizerChangeEmitted$.subscribe(res => {
      setTimeout(_ => {
        this.layoutOptions = res;
        if (res.dataGridColor) {
          //alert(res.dataGridColor);
        }
        this.toogleZoom(false);
      }, 10);
    });

    const $el = jQuery(this.el.nativeElement);
    this.$sidebar = $el.find('app-public-sidebar');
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

  }



  public toggleDisplaySettings(): void {
    this.customizer.toggleCustomizer();
  }

  public toogleZoom(zoom) {
    this.sharedService.toogleZoom(zoom);
  }
}
