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
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
import { SideMenuItem } from '../../shared/models/menu-item.model';
import Swal from 'sweetalert2';

const fireRefreshEventOnWindow = function () {
  const evt = document.createEvent('HTMLEvents');
  evt.initEvent('resize', true, false);
  window.dispatchEvent(evt);
};

@Component({
  selector: 'app-public-sidebar',
  templateUrl: './sidebar.template.html',
  styleUrls: ['./sidebar.style.scss'],
})

export class SidebarComponent implements OnInit, OnDestroy {
  private _subscriptions = new Subscription();
  private static excludedMenuRIds = ['ListList'];
  private _actionsByElement = new Map<HTMLElement, Subscription>();
  @Output() modalEmit: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('sidebarBgImage', { static: true }) sidebarBgImage: ElementRef;
  @ViewChild('wrapper', { static: true }) wrapper: ElementRef;

  options: any = {};
  showSidebar: boolean = false;
  layoutSub: Subscription;
  bgColor = 'black';
  bgImage = 'assets/images/sidebar-bg/01.jpg';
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

  private paramsSub: Subscription;
  bKBPermalink: boolean = false;

  constructor(
    private cdRef: ChangeDetectorRef,
    config: AppConfig,
    el: ElementRef,
    router: Router,
    location: Location,
    protected sidebarService: SidebarService,
    private storageManager: LocalStoreManager,
    private currentCompanyService: CurrentCompanyService,
    private renderer: Renderer2,
    private layoutService: LayoutService,
    private themeConfigService: ThemeConfigService,
    protected sharedService: SharedService,
    private elementRef: ElementRef,
    private route: ActivatedRoute,
    @Inject(DOCUMENT) private document: Document,
  ) {

    this.$el = jQuery(el.nativeElement);
    this.config = config.getConfig();
    this.configFn = config;
    this.router = router;
    this.location = location;
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER_PUBLIC);
    this.baseURL = this.config.rootURL;

    this.paramsSub = route.queryParams.subscribe(params => {
      if (params['bKBPermalink']) {
        this.bKBPermalink = true;
      }
      else
        this.bKBPermalink = false;

    })

    this.getPageSettings();
  }

  ngOnInit(): void {
    this.initTemplate();
    this.getLeftMenu();


  }

  mergeParams(p1, p2) {
    return Object.assign({}, p1, p2);
  }

  getPageSettings() {

    this.layoutService.getSettings(GlobalConstants.getPermalink()).subscribe(res => {
      if (res) {
        if (res.Error) {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: res.Error
          }).then((result) => {
            this.router.navigate(['login']);
          })
        }
        else {
          if (res.image && res.icon) {
            this.logoPath = this.baseURL + res.image;
            this.iconPath = this.baseURL + res.icon;
          }
          else {
            this.logoPath = 'assets/images/itportal-small-v4.png';
            this.iconPath = 'assets/images/icon.png';
          }
        }
      } else {
        this.logoPath = 'assets/images/itportal-small-v4.png';
        this.iconPath = 'assets/images/icon.png';
      }

      this.loginSettings = res;
    });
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

  getLeftMenu() {
    this.sidebarService.getLeftMenu(GlobalConstants.getPermalink()).subscribe(res => {
      if (res) {
        if (res.Error) {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: res.Error
          }).then((result) => {
            this.router.navigate(['login']);
          })
        }
        else {
          this._onMenuUpdate(res);
        }
      }
    });
  }

  getListings(subItem) {
    this.router.navigateByUrl(`/app/${subItem.link}`);
  }

  logout() {
    this.router.navigate(['/login']);
  }

  routing(val) {
    this.router.navigate([val]);
  }

  private _onMenuUpdate(response) {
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

    if (response.Error && response.Error.search('logged') !== -1) {
      this.router.navigate(['/app/error']);
    }
    else if (response.AccessDenied) {
      this.menusList = [];
    } else {
      this.menusList = response.filter(x => x.caption != 'Companies');
      this.companyList = response.filter(x => x.caption == 'Companies');

      if (this.bKBPermalink)
        this.menusList = this.menusList.filter(x => x.caption == "Back" || x.caption == "Login");

      for (let colIndex = 0; colIndex < this.menusList.length; colIndex++) {
        const col = this.menusList[colIndex];
        col.id = `m-${colIndex}`;
        col.showMenu = false;


        switch (col.caption) {
          case 'Public Document List':
            col.link = 'documents';
            col.queryParams = { ...col.queryParams, Permalink: GlobalConstants.public.permalink };
            break;
          case 'Public Knowledge Base Article List':
            col.link = 'kbs';
            col.queryParams = { ...col.queryParams, Permalink: GlobalConstants.public.permalink };
            break;
          case 'Public Form List':
            col.link = 'forms';
            col.queryParams = { ...col.queryParams, Permalink: GlobalConstants.public.permalink };
            break;
          case 'Login':
          case 'Back':
            col.link = '/login';
            break;
        }
      };

      this.loading = false;
    }
  }

  private initTemplate() {
    // event emitter call from customizer

    //this.layoutSub = this.layoutService.customizerChangeEmitted$.subscribe(
    //  options => {

    //    console.log(options);

    //    if (options) {
    //      this.options = options;
    //      if (options.bgColor) {
    //        this.bgColor = options.bgColor;
    //      }
    //      if (options.bgImage) {
    //        this.bgImage = options.bgImage;
    //        this.renderer.setAttribute(
    //          this.sidebarBgImage.nativeElement,
    //          'style',
    //          'background-image: url("' + this.bgImage + '")'
    //        );
    //      }

    //      if (options.bgImageDisplay === true) {
    //        this.bgImage = options.bgImage;
    //        this.renderer.setAttribute(
    //          this.sidebarBgImage.nativeElement,
    //          'style',
    //          'display: block; background-image: url("' + this.bgImage + '")'
    //        );
    //      } else if (options.bgImageDisplay === false) {
    //        this.bgImage = '';
    //        // this.renderer.setAttribute(this.sidebarBgImage.nativeElement, 'style', 'display: none');
    //        this.renderer.setAttribute(
    //          this.sidebarBgImage.nativeElement,
    //          'style',
    //          'background-image: none'
    //        );
    //      }

    //      if (options.compactMenu === true) {
    //        this.renderer.addClass(this.wrapper.nativeElement, 'nav-collapsed');
    //        this.renderer.addClass(
    //          this.wrapper.nativeElement,
    //          'menu-collapsed'
    //        );
    //      } else if (options.compactMenu === false) {
    //        if (
    //          this.wrapper.nativeElement.classList.contains('nav-collapsed')
    //        ) {
    //          this.renderer.removeClass(
    //            this.wrapper.nativeElement,
    //            'nav-collapsed'
    //          );
    //          this.renderer.removeClass(
    //            this.wrapper.nativeElement,
    //            'menu-collapsed'
    //          );
    //        }
    //      }

    //      if (options.layout === 'Light') {
    //        this.renderer.removeClass(this.document.body, 'layout-dark');
    //        this.renderer.removeClass(this.document.body, 'layout-transparent');
    //        this.renderer.removeClass(this.document.body, 'bg-hibiscus');
    //        this.renderer.removeClass(this.document.body, 'bg-purple-pizzazz');
    //        this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
    //        this.renderer.removeClass(this.document.body, 'bg-electric-violet');
    //        this.renderer.removeClass(this.document.body, 'bg-portage');
    //        this.renderer.removeClass(this.document.body, 'bg-tundora');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-1');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-2');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-3');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-4');
    //      } else if (options.layout === 'Dark') {
    //        if (this.document.body.classList.contains('layout-transparent')) {
    //          this.renderer.removeClass(
    //            this.document.body,
    //            'layout-transparent'
    //          );
    //          this.renderer.removeClass(this.document.body, 'bg-hibiscus');
    //          this.renderer.removeClass(
    //            this.document.body,
    //            'bg-purple-pizzazz'
    //          );
    //          this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
    //          this.renderer.removeClass(
    //            this.document.body,
    //            'bg-electric-violet'
    //          );
    //          this.renderer.removeClass(this.document.body, 'bg-portage');
    //          this.renderer.removeClass(this.document.body, 'bg-tundora');
    //          this.renderer.removeClass(this.document.body, 'bg-glass-1');
    //          this.renderer.removeClass(this.document.body, 'bg-glass-2');
    //          this.renderer.removeClass(this.document.body, 'bg-glass-3');
    //          this.renderer.removeClass(this.document.body, 'bg-glass-4');

    //          this.renderer.addClass(this.document.body, 'layout-dark');
    //        } else {
    //          this.renderer.addClass(this.document.body, 'layout-dark');
    //        }
    //      } else if (options.layout === 'Transparent') {
    //        this.renderer.addClass(this.document.body, 'layout-transparent');
    //        this.renderer.addClass(this.document.body, 'layout-dark');
    //        this.renderer.addClass(this.document.body, 'bg-glass-1');
    //      }

    //      if (options.transparentColor) {
    //        this.renderer.removeClass(this.document.body, 'bg-hibiscus');
    //        this.renderer.removeClass(this.document.body, 'bg-purple-pizzazz');
    //        this.renderer.removeClass(this.document.body, 'bg-blue-lagoon');
    //        this.renderer.removeClass(this.document.body, 'bg-electric-violet');
    //        this.renderer.removeClass(this.document.body, 'bg-portage');
    //        this.renderer.removeClass(this.document.body, 'bg-tundora');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-1');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-2');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-3');
    //        this.renderer.removeClass(this.document.body, 'bg-glass-4');
    //        this.renderer.addClass(
    //          this.document.body,
    //          options.transparentColor
    //        );
    //      }
    //    }
    //  }
    //);

    this.options = {
      direction: 'ltr',
      bgColor: 'white',
      transparentColor: '',
      bgImage: 'assets/images/sidebar-bg/01.jpg',
      bgImageDisplay: true,
      compactMenu: true,
      staticMenu: false,
      sidebarSize: 'sidebar-md',
      layout: 'Light',
      zoom: true
    };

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
  }

  ngOnDestroy() {
    if (this.layoutSub) {
      this.layoutSub.unsubscribe();
    }

    this._subscriptions.unsubscribe();
  }

  onClick(event) {
    // initialize window resizer event on sidebar toggle click event
    setTimeout(() => {
      fireRefreshEventOnWindow();
    }, 300);
  }

  toggleExpand() {
    this.showSidebar = !this.showSidebar;
  }

  public expandSidebar(): void {
    this.showSidebar = true;
  }

  hideSidebar(event?) {
    if (event) {
      event.stopPropagation();
    }

    this.showSidebar = false;
  }

  toggleCollapse(item, list, listId) {
    const el = document.getElementById(listId);
    if (el) {
      const searchInput = el.querySelector<HTMLElement>('.sidebar-search-input');
      if (searchInput) {
        setTimeout(() => searchInput.focus(), 0);
      }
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
  }

  getIcon(icon) {
    if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1) {
      return icon;
    } else {
      return "fa " + icon;
    }
  }
  getIconFAS(icon) {
    return icon.replace('fa', 'fas');
  }

  openExternalLink(url) {
    window.open(this.baseURL + url, '_blank');
  }

  addProp(obj: any, key: string, value: any) {
    return { ...obj, [key]: value };
  }
}
