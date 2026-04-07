import { Component, EventEmitter, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { BrandingService } from './service/branding.service';
import { BrandingModel, FavLogoRadioOption } from './models/response/branding-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { SharedService } from '../../../../shared/shared.service';
import { finalize } from 'rxjs/operators';
import { LoaderService } from '../../../../components/loader/loader.service';

import { ThemeLayoutEnum } from './models/theme.layout.enum';
import { ThemeSettingsKeysEnum } from './models/theme.settings.keys.enum';
import { ThemeSidebarSizeEnum } from './models/theme.sidebar.enum';
import { ThemeBackgroundColorEnum, ThemeTransparentBackgroundColorEnum } from './models/theme.bg.color.enum';
import { ThemeSidebarBackgroundImgEnum, ThemeSidebarTransparentBgImgEnum } from './models/theme.sidebar.bg.image';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-branding',
  templateUrl: './branding.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BrandingComponent implements OnInit {
    brandingModel: BrandingModel;
  brandingForm: UntypedFormGroup;
  public isFavLogoUpload: boolean = false;
  public istopLeftCornerLogoUpload: boolean = false;
  public currentUser: any;

  get customPortalUrl(): AbstractControl  { return this.brandingForm.get('customPortalUrl'); }
  get loginPageHeader(): AbstractControl  { return this.brandingForm.get('loginPageHeader'); }
  get disclaimer(): AbstractControl  { return this.brandingForm.get('disclaimer'); }
  get footer(): AbstractControl  { return this.brandingForm.get('footer'); }
  get favIcon(): AbstractControl  { return this.brandingForm.get('favIcon'); }
  get favLogoName(): AbstractControl  { return this.brandingForm.get('favLogoName'); }
  get topLeftCornerLogo(): AbstractControl  { return this.brandingForm.get('topLeftCornerLogo'); }
  get topLeftCornerLogoName(): AbstractControl  { return this.brandingForm.get('topLeftCornerLogoName'); }

  themeSettings: any = {};
  config: any = {};
  selectedBgColor: string;
  selectedTLBgColor: string;
  selectedBgImage: string;

  ThemeLayoutEnum = ThemeLayoutEnum;
  ThemeSettingsKeysEnum = ThemeSettingsKeysEnum;
  ThemeSidebarSizeEnum = ThemeSidebarSizeEnum;
  ThemeBackgroundColorEnum = ThemeBackgroundColorEnum;
  ThemeTransparentBackgroundColorEnum = ThemeTransparentBackgroundColorEnum;
  ThemeSidebarBackgroundImgEnum = ThemeSidebarBackgroundImgEnum;
  ThemeSidebarTransparentBgImgEnum = ThemeSidebarTransparentBgImgEnum;

  selectedTLBgImage: any;
  isBgImageDisplay: any;
  size: any;
  screenSize = 'md';
  @Output() refreshCenterLogo: EventEmitter<any> = new EventEmitter();

  constructor(
    private service: BrandingService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private _storageManager: LocalStoreManager,
    private _sharedService: SharedService,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {
    this.currentUser = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getBranding();
   }

  ngOnInit() {
    this.brandingForm = this.fb.group({
      favLogoName: [''],
      topLeftCornerLogoName: [''],
      enableBranding: ['', Validators.required],
      topLeftCornerLogo: ['', Validators.required],
      favIcon: ['', Validators.required],
      customPortalUrl: ['', Validators.maxLength(256)],
      loginPageHeader: ['', Validators.maxLength(256)],
      disclaimer: ['', Validators.maxLength(500)],
      footer: ['', Validators.maxLength(500)],
      CenterLeftMenuLogo:['']
    });
  }

  private async getBranding() {
    try {      
      this.loader.show();

      const response = await this.service.getBrandingInfo().toPromise();

      this._sharedService.setAdminSettingsTitle(response, this.translate.instant('langGettingBrandingInfoError'))
      
      this.brandingModel = response;

      this.brandingForm.patchValue({
        CenterLeftMenuLogo: this.brandingModel.Tabs[0].CenterLeftMenuLogo.Value == false || this.brandingModel.Tabs[0]['CenterLeftMenuLogo'].Value == '' || this.brandingModel.Tabs[0].CenterLeftMenuLogo.Value == 'False' ? false : true
      });
      this.brandingModel.Tabs[0].RebrandSmallLogo.Options[0].RadioOptions.forEach((item: FavLogoRadioOption) => {
        // Selected
        if (this.brandingModel.Tabs[0].RebrandSmallLogo.Value === Number(item.DocumentID)) {
          this.brandingForm.patchValue({
            topLeftCornerLogoName: item.Logo,
            topLeftCornerLogo: item.DocumentID
          });
        }
      });

      if (!this.brandingForm.value.topLeftCornerLogo) {
        this.brandingForm.patchValue({
          topLeftCornerLogoName: this.brandingModel.Tabs[0].RebrandSmallLogo.Options[0].RadioOptions[0].Logo,
          topLeftCornerLogo: this.brandingModel.Tabs[0].RebrandSmallLogo.Options[0].RadioOptions[0].DocumentID
        });
      }

      this.brandingModel.Tabs[0].RebrandFavLogo.Options[0].RadioOptions.forEach((item: FavLogoRadioOption) => {
        // Selected
        if (this.brandingModel.Tabs[0].RebrandFavLogo.Value === Number(item.DocumentID)) {
          this.brandingForm.patchValue({
            favLogoName: item.Logo,
            favIcon: item.DocumentID
          });
        }
      });

      if (!this.brandingForm.value.favIcon) {
        this.brandingForm.patchValue({
          favLogoName: this.brandingModel.Tabs[0].RebrandFavLogo.Options[0].RadioOptions[0].Logo,
          favIcon: this.brandingModel.Tabs[0].RebrandFavLogo.Options[0].RadioOptions[0].DocumentID
        });
      }

      this.brandingForm.patchValue({
        enableBranding: this.brandingModel.Tabs[0].Rebrand.Value.toString(),
        loginPageHeader: this.brandingModel.Tabs[0].LoginForm.Text,
        customPortalUrl: this.brandingModel.Tabs[0].CustomPortalURL.BrandingURL.Text,
        disclaimer: this.brandingModel.Tabs[0].RebrandMessage.Text,
        footer: this.brandingModel.Tabs[0].RebrandDisclaimer.Text
      });

      // Parse global themes
      this.initializeThemeConfig(this.brandingModel.Tabs[1].GlobalThemeSettings);


    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingBrandingInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {      
      this.loader.show();

      let data = {
        Data: {
          Rebrand: this.brandingForm.value.enableBranding === '1' ? true : false,
          RebrandSmallLogo: this.brandingForm.value.topLeftCornerLogo,
          RebrandFavLogo: this.brandingForm.value.favIcon,
          LoginForm: this.brandingForm.value.loginPageHeader,
          RebrandMessage: this.brandingForm.value.disclaimer,
          RebrandDisclaimer: this.brandingForm.value.footer,
          BrandingURL: this.brandingForm.value.customPortalUrl,
          CenterLeftMenuLogo: this.brandingForm.value.CenterLeftMenuLogo
        }
      };

      const response = await this.service.save(data).toPromise();
      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.refreshCenterLogo.emit();
        } else if (response.Success === false) {
          this.toastr.error(response.Message); 
        } else {
          this.toastr.error(this.translate.instant('langBrandingSaveError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langBrandingSaveError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public addFile(event, type: string): void {
    this.loader.show();
    const fileList = event.files;

    for (let i = 0; i < fileList.length; i++) {
      let url = `&ClientID=${this.currentUser.CompanyID}`;
      url += `&Type=${type}`;
      url += `&ID=${this.currentUser.CompanyID}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);

      this._sharedService.addFile(url, formData).pipe(
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        
        if (response.Status === 'OK') {
          this.toastr.success(response.Message);

          if (type === 'TopLeftLogo') {
            this.brandingForm.patchValue({
              topLeftCornerLogo: response.TopLeftLogoID
            });            
          } else if (type === 'FavIcon') {
            this.brandingForm.patchValue({
              favIcon: response.FavIconID
            });
          }

        } else {
          this.toastr.error(response.Message);
        }
      }, error => {
        this.toastr.error(this.translate.instant('langFileUploadFailed'));
        throw error;
      });
    } 
  }

  /**
 * Initialize the theme configuration given a string.
 * 
 * @param themeConfig is the theme configuration to be parsed
 */
  private initializeThemeConfig(themeConfig: any) {

    this.themeSettings = {
      zoom: "md",
      direction: 'rtl',
      layout: 'Light',
      topbarNavigation: false,
      compactMenu: false,
      bgColor: 'white',
      bgImageDisplay: true,
      bgImage: 'assets/images/sidebar-bg/01.jpg',
      transparentColor: '',
      sidebarSize: 'sidebar-md',
      staticMenu: false,
    };

    if (typeof themeConfig === 'string' && themeConfig != "" && themeConfig != null) {
      try {
        this.themeSettings = themeConfig;
      }
      catch (err) {
        this.themeSettings = {
          zoom: "md",
          direction: 'rtl',
          layout: 'Light',
          topbarNavigation: false,
          compactMenu: false,
          bgColor: 'white',
          bgImageDisplay: true,
          bgImage: 'assets/images/sidebar-bg/01.jpg',
          transparentColor: '',
          sidebarSize: 'sidebar-md',
          staticMenu: false,
        };
      }
    }
    else if (typeof themeConfig === 'object') {
      this.themeSettings = themeConfig;
    }

    if (this.themeSettings.zoom == "true")
      this.themeSettings.zoom = "md";
    else if (this.themeSettings.zoom == "false")
      this.themeSettings.zoom = "lg";

    this.config = {
      fromStorage: false,
      layout: {
        zoom: this.themeSettings.zoom,
        dir: this.themeSettings.direction,
        variant: this.themeSettings.layout,
        staticMenu: this.currentUser.staticLeftMenu && (this.currentUser.staticLeftMenu === 'true' || this.currentUser.staticLeftMenu === true) ? true : false,
        topbarNavigation: this.themeSettings.topbarNavigation,
        sidebar: {
          collapsed: this.themeSettings.compactMenu,
          backgroundColor: this.themeSettings.layout === 'Transparent' ? this.themeSettings.transparentColor : this.themeSettings.bgColor,
          backgroundImage: this.themeSettings.bgImageDisplay,
          backgroundImageURL: this.themeSettings.bgImage
        }
      }
    };

    this.selectedBgColor = this.themeSettings.bgColor;
    this.selectedBgImage = this.themeSettings.bgImage;
    this.selectedTLBgColor = this.themeSettings.transparentColor;
    this.selectedTLBgImage = this.themeSettings.bgImage;
    this.isBgImageDisplay = this.themeSettings.bgImageDisplay;
    this.size = this.themeSettings.sidebarSize;

    
  }

  changeSidebarBgColor(color: ThemeBackgroundColorEnum) {
    this.selectedBgColor = color;
    this.selectedTLBgColor = '';
    this.themeSettings.bgColor = color;
    if (this.isBgImageDisplay) {
      this.themeSettings.bgImageDisplay = true;
    }
  }

  changeSidebarTLBgColor(color: ThemeTransparentBackgroundColorEnum) {
    this.selectedBgColor = '';
    this.selectedTLBgColor = color;
    this.selectedTLBgImage = '';
    this.themeSettings.transparentColor = color;
    this.themeSettings.bgImageDisplay = false;
  }

  changeSidebarBgImage(url: ThemeSidebarBackgroundImgEnum) {
    this.selectedBgImage = url;
    this.selectedTLBgImage = '';

    // emit event to FUll Layout
    this.themeSettings.bgImage = url;
    if (this.isBgImageDisplay) {
      this.themeSettings.bgImageDisplay = true;
    }
  }

  changeSidebarTLBgImage(color: ThemeSidebarTransparentBgImgEnum) {
    this.selectedTLBgColor = '';
    this.selectedTLBgImage = color;
    this.themeSettings.transparentColor = color;
    this.themeSettings.bgImageDisplay = false;
  }

  /**
   * Sets the layout setting globally.
   * 
   * @param layout is the layout color to be set
   */
  changeLayout(layout: ThemeLayoutEnum) {
    this.themeSettings.layout = layout;
  }

  /**
   * Sets the size of the sidebar globally.
   * 
   * @param size is the sidebar size
   */
  changeSidebarSize(size: ThemeSidebarSizeEnum) {
    this.themeSettings.size = size;
  }

  async updateGlobalThemeSetting(isReset) {
    try {
      this.loader.show();

      let data = {
        Data: {
          GlobalThemeSettings: JSON.stringify(this.themeSettings)
        }
      };

      if (isReset) {
        data.Data.GlobalThemeSettings = "";
      }

      const response = await this.service.saveGlobalTheme(data).toPromise();

      if (response) {
        if (response.Success === true) {
          if (isReset)
            this.toastr.success(this.translate.instant('langDefaultThemSettingReset'));
          else
            this.toastr.success(this.translate.instant('langDefaultThemeSettingSaved'));
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langDefaultThemeSettingSavedError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langDefaultThemeSettingSavedError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  getBrandingURLPlaceHolder() {
    if (this.currentUser.CloudVersion)
      return this.brandingModel.Tabs[0].CustomPortalURL.BrandingURL.Placeholder;
    else
      return "Example: " + window.location.protocol + "//" + window.location.host;
  }
  GetValue(value) {
    if (value == '' || value == false)
      return false;
    else
      return true;
  }
}
