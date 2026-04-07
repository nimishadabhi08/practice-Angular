import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  Renderer2,
  Input
} from '@angular/core';
import { ThemeConfigService } from '../../services/theme-config.service';
import { Subscription } from 'rxjs';
import { LayoutService } from '../../layout/layout.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { AppConfig } from '../../app.config';

@Component({
  selector: 'app-customizer',
  templateUrl: './customizer.component.html',
  styleUrls: ['./customizer.component.scss']
})
export class CustomizerComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('customizer', { static: true }) customizer: ElementRef;
  @Output() logFeedEvent = new EventEmitter<any>();
  @Input() isLogFeedShow: boolean = false;
  current_user: any;

  options = {
    direction: 'ltr',
    bgColor: 'white',
    transparentColor: '',
    bgImage: 'assets/images/sidebar-bg/01.jpg',
    bgImageDisplay: true,
    compactMenu: false,
    staticMenu: false,
    sidebarSize: 'sidebar-md',
    layout: 'Light',
    zoom: 'md',
    topbarNavigation: false,
    dataGridColor: 'black',
    topbarAlign: 'left',
    topbarBgImage: 'assets/images/topbar-bg/01.jpg',
    topbarBgImageDisplay: true,
  };
  size = 'sidebar-md';
  screenSize = 'md';
  isOpen = true;
  public config: any = {};
  layoutSub: Subscription;
  isBgImageDisplay = true;
  selectedBgColor: string = 'black';
  selectedBgImage: string = 'assets/images/sidebar-bg/01.jpg';
  selectedTopbarBgImage: string = 'assets/images/topbar-bg/01.jpg';
  selectedTLBgColor: string = '';
  selectedTLBgImage: string = '';
  feedButtonShow: boolean = true;
  selectedGridColor: string = '';
  isKBPortal: boolean = true;
  baseURL: string;
  configData: any;
  isTopbarBgImageDisplay = true;
  constructor(
    private elRef: ElementRef,
    private renderer: Renderer2,
    private layoutService: LayoutService,
    private configService: ThemeConfigService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private translate: TranslateService,
    private sidebarService: SidebarService,
    appConfig: AppConfig,
  ) {

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.configData = appConfig.getConfig();
    this.baseURL = this.configData.rootURL;
    this.layoutSub = layoutService.customizerChangeEmitted$.subscribe(
      options => {
        if (options) {
          if (options.bgColor) {
            this.selectedBgColor = options.bgColor;
            this.selectedBgImage = options.bgImage;
            this.selectedTopbarBgImage = options.topbarBgImage;
          }
        }
      }
    );
  }

  @Output() directionEvent = new EventEmitter<Object>();

  ngOnInit() {

    var storageOptions = "";
    if (this.current_user.hasOwnProperty("themeSettings")) {
      storageOptions = this.current_user.themeSettings;

      if (storageOptions && storageOptions != "") {

        var IsJsonString = function (str) {
          try {
            JSON.parse(str);
          } catch (e) {
            return false;
          }
          return true;
        }

        if (IsJsonString(storageOptions)) {
          this.options = JSON.parse(storageOptions);
          if (this.options.zoom == "true")
            this.options.zoom = "md";
          else if (this.options.zoom == "false")
            this.options.zoom = "lg";

          this.screenSize = this.options.zoom;
            
          this.config = {
            fromStorage: true,
            layout: {
              zoom: this.options.zoom,
              dir: this.options.direction,
              variant: this.options.layout,
              //staticMenu: this.current_user.staticLeftMenu && (this.current_user.staticLeftMenu === 'true' || this.current_user.staticLeftMenu === true) ? true : false,
              topbarNavigation: this.options.topbarNavigation,
              sidebar: {
                collapsed: this.options.compactMenu,
                backgroundColor: this.options.layout === 'Transparent' ? this.options.transparentColor : this.options.bgColor,
                backgroundImage: this.options.bgImageDisplay,
                backgroundImageURL: this.options.bgImage,
                topbarBackgroundImage: this.options.topbarBgImageDisplay,
                topbarBackgroundImageURL: this.options.topbarBgImage
              }
            },
            topbarAlign: this.options.topbarAlign ? this.options.topbarAlign : 'left'
          };

          this.selectedBgColor = this.options.bgColor;
          this.selectedBgImage = this.options.bgImage;
          this.selectedTopbarBgImage = this.options.topbarBgImage;
          this.selectedTLBgColor = this.options.transparentColor;
          this.selectedTLBgImage = this.options.bgImage;
          this.isBgImageDisplay = this.options.bgImageDisplay;
          this.isTopbarBgImageDisplay = this.options.topbarBgImageDisplay;
          this.size = this.options.sidebarSize;
          this.selectedGridColor = this.options.dataGridColor;
          this.layoutService.emitCustomizerChange(this.options,false);
        }
        else
          this.config = this.configService.templateConf;
      } else {
        this.config = this.configService.templateConf;
      }
      this.isOpen = false;

      if (this.config.layout.sidebar.size) {
        this.options.sidebarSize = this.config.layout.sidebar.size;
        this.size = this.config.layout.sidebar.size;
      }

      if (storageOptions == null
        || storageOptions == "") {
        this.layoutService.emitCustomizerChange(this.options, false);
      }
    }
    if (this.current_user.hasOwnProperty("GeneralDisabledFeatures") && this.current_user.GeneralDisabledFeatures) {
      var feature = this.current_user.GeneralDisabledFeatures.split(',');
      var isDisabledThere = feature.find((item) => item == 'DisableFeed');
      if (isDisabledThere) {
        this.feedButtonShow=false
      } else {
        this.feedButtonShow=true
      }
    }

    var serviceArea = localStorage.getItem("serviceArea");
    if (((serviceArea && serviceArea.toLowerCase() == "kb")
      || this.configData.rootURL.toLowerCase().includes("kb.siportal.com")
      || this.configData.rootURL.toLowerCase().includes("kb.itportal.com"))) {
      this.isKBPortal = true;
    }
    else
      this.isKBPortal = false;
  }

  ngAfterViewInit() {
    if (!this.config.fromStorage) {
      setTimeout(() => {
        if (this.config.layout.dir) {
          this.options.direction = this.config.layout.dir;
        }

        if (this.config.layout.variant) {
          this.options.layout = this.config.layout.variant;
        }
        if (this.config.layout.sidebar.collapsed != undefined) {
          this.options.compactMenu = this.config.layout.sidebar.collapsed;
        }

        if (this.config.layout.zoom) {
          this.options.zoom = this.config.layout.zoom;
        }

        if (
          this.config.layout.sidebar.backgroundColor &&
          this.config.layout.sidebar.backgroundColor != ''
        ) {
          this.options.bgColor = this.config.layout.sidebar.backgroundColor;
          this.selectedBgColor = this.config.layout.sidebar.backgroundColor;
        } else {
          this.options.bgColor = 'black';
          this.selectedBgColor = 'black';
        }

        if (this.config.layout.sidebar.backgroundImage != undefined) {
          this.options.bgImageDisplay = this.config.layout.sidebar.backgroundImage;
          this.isBgImageDisplay = this.config.layout.sidebar.backgroundImage;
        }
        if (this.config.layout.sidebar.backgroundImageURL) {
          this.options.bgImage = this.config.layout.sidebar.backgroundImageURL;
          this.selectedBgImage = this.config.layout.sidebar.backgroundImageURL;
        }


        if (this.config.layout.sidebar.topbarBackgroundImage != undefined) {
          this.options.topbarBgImageDisplay = this.config.layout.sidebar.topbarBackgroundImage;
          this.isTopbarBgImageDisplay = this.config.layout.sidebar.topbarBackgroundImage;
        }
        if (this.config.layout.sidebar.topbarBackgroundImageURL) {
          this.options.topbarBgImage = this.config.layout.sidebar.topbarBackgroundImageURL;
          this.selectedTopbarBgImage = this.config.layout.sidebar.topbarBackgroundImageURL;
        }

        if (this.options.layout === 'Transparent') {
          this.options.bgColor = 'black';
          this.selectedBgColor = 'black';
          this.options.bgImageDisplay = false;
          this.selectedTLBgColor = '';
          this.selectedBgImage = '';
          this.options.bgImage = '';
          this.isBgImageDisplay = false;
          this.options.topbarBgImageDisplay = false;
          this.isTopbarBgImageDisplay = false;
          this.selectedTopbarBgImage='';
          if (this.config.layout.sidebar.backgroundColor) {
            if (this.config.layout.sidebar.backgroundColor === 'bg-glass-1') {
              this.selectedTLBgImage = 'bg-glass-1';
              this.options.transparentColor = 'bg-glass-1';
            } else if (
              this.config.layout.sidebar.backgroundColor === 'bg-glass-2'
            ) {
              this.selectedTLBgImage = 'bg-glass-2';
              this.options.transparentColor = 'bg-glass-2';
            } else if (
              this.config.layout.sidebar.backgroundColor === 'bg-glass-3'
            ) {
              this.selectedTLBgImage = 'bg-glass-3';
              this.options.transparentColor = 'bg-glass-3';
            } else if (
              this.config.layout.sidebar.backgroundColor === 'bg-glass-4'
            ) {
              this.selectedTLBgImage = 'bg-glass-4';
              this.options.transparentColor = 'bg-glass-4';
            } else {
              this.options.transparentColor = this.config.layout.sidebar.backgroundColor;
              this.selectedTLBgColor = this.config.layout.sidebar.backgroundColor;
            }
          } else {
            this.options.bgColor = 'black';
            this.selectedBgColor = 'black';
            this.options.bgImageDisplay = false;
            this.options.topbarBgImageDisplay = false;
            this.selectedBgColor = '';
            this.selectedTLBgColor = '';
            this.selectedTLBgImage = 'bg-glass-1';
            this.options.transparentColor = 'bg-glass-1';
          }
        }
      }, 0);
    }
  }
  ngOnDestroy() {
    if (this.layoutSub) {
      this.layoutSub.unsubscribe();
    }
  }

  sendOptions() {
    this.directionEvent.emit(this.options);
    this.layoutService.emitChange(this.options);
  }

  bgImageDisplay(e) {
    if (e.target.checked) {
      this.options.bgImageDisplay = true;
      this.isBgImageDisplay = true;
    } else {
      this.options.bgImageDisplay = false;
      this.isBgImageDisplay = false;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  toggleCompactMenu(e) {
    var width = window.innerWidth;
    if (e.target.checked) {
      this.options.compactMenu = true;
      $('.compact_icon i').removeClass('fa-angle-left');
      $('.compact_icon i').addClass('fa-angle-right');
      this.setMenuItemCenter();
    } else {
      this.options.compactMenu = false;
      $('.navigation').css('position', 'unset');
      $('.compact_icon i').removeClass('fa-angle-right');
      $('.compact_icon i').addClass('fa-angle-left');
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  toggleTopbarNavigation(e) {
    if (e.target.checked) {
      this.options.topbarNavigation = true;
    } else {
      this.options.topbarNavigation = false;
    }
    this.config.layout.sidebar.backgroundImage = this.options.bgImageDisplay;
    this.config.topbarAlign = this.options.topbarAlign ? this.options.topbarAlign:'left';
    this.layoutService.emitCustomizerChange(this.options);
  }

  toggleStaticMenu(e) {
    if (e.target.checked) {
      this.options.staticMenu = true;
    } else {
      this.options.staticMenu = false;
    }

    this.sidebarService.saveUserStaticLeftMenu(this.options.staticMenu).subscribe((res: any) => {
      if (res && res.Success) {
        this.toastr.success(this.translate.instant('langStaticMenuSaved'));
      }
    }, (err) => {
      this.toastr.error(this.translate.instant('langStaticMenuError'));
      console.error(err);
    })

    this.layoutService.emitCustomizerChange(this.options);
  }

  changeSidebarWidth(e) {
    this.options.sidebarSize = e.target.value;
    this.size = e.target.value;
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  onLightLayout() {
    this.options.layout = 'Light';
    this.options.bgColor = 'man-of-steel';
    this.selectedBgColor = 'man-of-steel';
    if (this.isBgImageDisplay) {
      this.options.bgImageDisplay = true;
    }
    if (this.isTopbarBgImageDisplay) {
      this.options.topbarBgImageDisplay = true;
    }
    
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  onDarkLayout() {
    this.options.layout = 'Dark';
    this.options.bgColor = 'black';
    this.selectedBgColor = 'black';
    if (this.isBgImageDisplay) {
      this.options.bgImageDisplay = true;
    }
    if (this.isTopbarBgImageDisplay) {
      this.options.topbarBgImageDisplay = true;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  onTransparentLayout() {
    this.options.layout = 'Transparent';
    this.options.bgColor = 'black';
    this.selectedBgColor = 'black';
    this.options.bgImageDisplay = false;
    this.options.topbarBgImageDisplay = false;
    this.selectedBgColor = '';
    this.selectedTLBgColor = '';
    this.selectedTLBgImage = 'bg-glass-1';
    this.options.transparentColor = 'bg-glass-1';

    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  toggleCustomizer() {
    if (this.isOpen) {
      this.renderer.removeClass(this.customizer.nativeElement, 'open');
      this.isOpen = false;
    } else {
      this.renderer.addClass(this.customizer.nativeElement, 'open');
      this.isOpen = true;
    }
  }

  closeCustomizer() {
    this.renderer.removeClass(this.customizer.nativeElement, 'open');
    this.isOpen = false;
  }

  changeSidebarBgColor(color) {
    this.selectedBgColor = color;
    this.selectedTLBgColor = '';
    this.options.bgColor = color;
    if (this.isBgImageDisplay) {
      this.options.bgImageDisplay = true;
    }
    if (this.isTopbarBgImageDisplay) {
      this.options.topbarBgImageDisplay = true;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  changeSidebarBgImage(url) {
    this.selectedBgImage = url;
    this.selectedTLBgImage = '';

    // emit event to FUll Layout
    this.options.bgImage = url;
    if (this.isBgImageDisplay) {
      this.options.bgImageDisplay = true;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  changeSidebarTLBgColor(color) {
    this.selectedBgColor = '';
    this.selectedTLBgColor = color;
    this.selectedTLBgImage = '';
    this.options.transparentColor = color;
    this.options.bgImageDisplay = false;
    this.options.topbarBgImageDisplay = false;
    // emit event to FUll Layout

    this.layoutService.emitCustomizerChange(this.options);
  }

  changeSidebarTLBgImage(color) {
    this.selectedTLBgColor = '';
    this.selectedTLBgImage = color;
    this.options.transparentColor = color;
    this.options.bgImageDisplay = false;
    this.options.topbarBgImageDisplay = false;
    // emit event to FUll Layout

    this.layoutService.emitCustomizerChange(this.options);
  }

  public redirectToZoomKb() {
    window.open('http://kb.siportal.com/?U=8Y9Gs5Rv', '_blank');
  }

  toogleZoom(e) {
    //if (e.target.checked) {
    //  this.options.zoom = true;
    //} else {
    //  this.options.zoom = false;
    //}
    // emit event to FUll Layout
    this.options.zoom = e.target.value;
    this.setMenuItemCenter();
    this.layoutService.emitCustomizerChange(this.options);
  }

  logFeedShow() {
    this.logFeedEvent.emit();
  }


  changeDataGridColor() {
    this.options.dataGridColor = this.selectedGridColor;
    localStorage.setItem('dataGridColor', this.selectedGridColor);
    this.layoutService.emitCustomizerChange(this.options);
  }

  setMenuItemCenter() {
    if (this.options.compactMenu && this.options.zoom != 'lg')
      $('.navigation').css('position', 'absolute');
    else
      $('.navigation').css('position', 'unset');
  }

  onTopbarAlign(align) {
    this.options.topbarAlign = align;
    this.layoutService.emitCustomizerChange(this.options);
  }

  topbarBgImageDisplay(e) {
    if (e.target.checked) {
      this.options.topbarBgImageDisplay = true;
      this.isTopbarBgImageDisplay = true;
    } else {
      this.options.topbarBgImageDisplay = false;
      this.isTopbarBgImageDisplay = false;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

  changeTopbarBgImage(url) {
    this.selectedTopbarBgImage = url;
    this.options.topbarBgImage = url;
    if (this.isTopbarBgImageDisplay) {
      this.options.topbarBgImageDisplay = true;
    }
    // emit event to FUll Layout
    this.layoutService.emitCustomizerChange(this.options);
  }

}
