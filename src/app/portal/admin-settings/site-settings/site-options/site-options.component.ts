import { Component, OnInit, ViewEncapsulation, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { SiteOptionsService } from './service/site-options.service';
import { SiteOptionsModel, ETimeZone, SiteDateFormat, Companies, Country, MainContact, RadioOption } from './models/response/site-options.model';
import { UserInfoStateService } from './../../../../core/servies/state/user-info-state.service';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DirectionEnum } from '../forms/models/direction.enum';
import { Utilities } from '../../../../services/utilities';
import { DatePipe } from '@angular/common';
import { LoaderService } from '../../../../components/loader/loader.service';
import * as dayjs from 'dayjs';
import * as customParseFormat from 'dayjs/plugin/customParseFormat';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../../../../src/app/services/date-format.service';
import { SharedService } from './../../../../../../src/app/shared/shared.service';
import { forEach } from 'lodash';
import { ModalProgressComponent } from '../../../../shared/components/modal-progress/modal-progress.component';
import { finalize } from 'rxjs/operators';

dayjs.extend(customParseFormat);

@Component({
  selector: 'app-site-options',
  templateUrl: './site-options.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SiteOptionsComponent implements OnInit {
  @ViewChild(ModalProgressComponent) modalProgress: ModalProgressComponent;
  @ViewChild('addCompanyContactTypeModal', { static: true }) public addCompanyContactTypeModal: ModalDirective;
  @ViewChild('mainContactPullDownModal', { static: true }) public mainContactPullDownModal: ModalDirective;
  @Output() refreshMenuForce: EventEmitter<boolean> = new EventEmitter();
  siteOptionsModel: SiteOptionsModel;
  timeZoneOptions: any[] = [];
  selectedTimeZone: any;
  dateFormatOptions: PrimeOption[] = [];
  phoneFormatOptions: PrimeOption[] = [];
  shareEmailLanguageOptions: PrimeOption[] = [];
  selectedDateFormat: any;
  selectedPhoneFormat: any;
  publicGlobalPassword: string = '';
  siteModelResponse: any = {};

  companyContactTypeForm: UntypedFormGroup;
  isEditMainContact: boolean = false;

  requestTimeOutRequiredError: boolean;
  requestTimeOutMaxLengthError: boolean;
  requestTimeOutNumericError: boolean;
  requestTimeOutMinimumError: boolean;
  NotAllowRequestTimeoutSet: boolean;

  defaultTimeOutRequiredError: boolean;
  defaultTimeOutMaxLengthError: boolean;
  defaultTimeOutNumericError: boolean;
  defaultTimeOutMinimumError: boolean;
  NotAllowDefalutTimeoutSet: boolean;


  get companyContactType(): AbstractControl { return this.companyContactTypeForm.get('companyContactType'); }
  get icon(): AbstractControl { return this.companyContactTypeForm.get('icon'); }
  get type(): AbstractControl { return this.companyContactTypeForm.get('type'); }

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  types: PrimeOption[] = [];
  deviceTypes: PrimeOption[] = [];

  selectedMainContact: MainContact;
  selectedShareEmailLanguage: any = "";
  directionEnum = DirectionEnum;
  currentUser: any;
  config: any = {};

  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  maxObjects: number;
  currentCount: number;
  fileRequestErrors = [];
  currentFile: string = '';
  requestTimeOutwarning: boolean;
  fileIndexResponse: string = '';
  companiesSingular: string = '';
  companiesPlural: string = '';
  showHideTitle: string = '';
  hideShowOptions: any[] = [];
  hideShowValue: any = '';
  mainContactOption: any;
  rowIndexUpdate: any;
  mainContactHideTittle: any = '';

  requestTimeOut1440MaximumError: boolean;
  requestTimeOut480MaximumError: boolean;
  requestDefaultTimeOut1440MaximumError: boolean;
  requestDefaultTimeOut480MaximumError: boolean;
  requestDefaultTimeOutwarning: boolean;
  unsavedChanges: boolean;
  @ViewChild('RequestTimeOut') RequestTimeOut!: ElementRef<HTMLInputElement>;
  @ViewChild('DefaultTimeOut') DefaultTimeOut!: ElementRef<HTMLInputElement>;
  constructor(
    private utilities: Utilities,
    private _fb: UntypedFormBuilder,
    private service: SiteOptionsService,
    private router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private _userInfoStateService: UserInfoStateService,
    private datePipe: DatePipe,
    private loader: LoaderService,
    private translate: TranslateService,
    private _dateFormatService: DateFormatService,
    private sharedService: SharedService,
  ) {
    this.getSiteOptions();
    this.getDateTimeFormat();
  }

  ngOnInit() {
    this.types.push({
      label: "User",
      value: "user"
    });

    this.types.push({
      label: "Group",
      value: "group"
    });

    this.types.push({
      label: "Contact",
      value: "contact"
    });

    this.companyContactTypeForm = this._fb.group({
      companyContactType: ['', [Validators.required, Validators.maxLength(256)]],
      type: ['user', Validators.required],
      icon: ['', Validators.maxLength(256)]
    });

  }

  /**
   * Calls the getDeviceTypes method for obtaining and populating the dropdowns.
   */
  private async getDeviceTypes() {
    try {
      this.loader.show();
      const response = await this.service.getDeviceTypes().toPromise();
      if (response && response.length > 0) {
        this.deviceTypes = response.map(d => ({
          label: d.DeviceTypeCingular,
          value: d.DeviceTypeCingular,
        }));
      }
    }
    catch (err) {
      console.error(err);
    }
    finally {
      this.loader.hide();
    }
  }

  private async getSiteOptions() {
    try {
      var self = this;
      this.loader.show();
      const response = await this.service.getSiteOptions().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      await this.getDeviceTypes();

      if (response.TestingEndDate) {
        response.TestingEndDate.Text = new Date(response.TestingEndDate.Text);
      }
      this.siteModelResponse = response;

      if (this.siteModelResponse && this.siteModelResponse.Tabs && this.siteModelResponse.Tabs.length > 0) {
        if (this.siteModelResponse.Tabs[3].AllowPublicObjects && this.siteModelResponse.Tabs[3].AllowPublicObjects.Options) {
          var index = this.siteModelResponse.Tabs[3].AllowPublicObjects.Options.findIndex((option) => option.Name == 'PublicKBs');
          this.siteModelResponse.Tabs[3].AllowPublicObjects.Options[index].Text = 'Public KBs';
        }
        if (this.siteModelResponse?.Tabs?.[4]?.DefaultTimeOut) {
          this.siteModelResponse.Tabs[4].DefaultTimeOut.Text = this.siteModelResponse?.Tabs?.[4]?.DefaultTimeOut.Text <= '0' ? null : this.siteModelResponse?.Tabs?.[4]?.DefaultTimeOut.Text;
        }
        if (this.siteModelResponse?.Tabs?.[4]?.RequestTimeOut) {
          this.siteModelResponse.Tabs[4].RequestTimeOut.Text = this.siteModelResponse?.Tabs?.[4]?.RequestTimeOut.Text <= '0' ? null : this.siteModelResponse?.Tabs?.[4]?.RequestTimeOut.Text;
        }

        var AdditionalOptionsIndex = self.siteModelResponse.Tabs.findIndex((Tab) => Tab.Title == 'Options');
        if (AdditionalOptionsIndex != -1 && self.siteModelResponse.Tabs[AdditionalOptionsIndex]['AdditionalOptionsToDisable'] && self.siteModelResponse.Tabs[AdditionalOptionsIndex]['AdditionalOptionsToDisable']['Options']) {
          var workHistoryIndex = self.siteModelResponse.Tabs[AdditionalOptionsIndex]['AdditionalOptionsToDisable']['Options'].findIndex((option) => option.Name == 'DisableWorkHistory');
          if (workHistoryIndex != -1)
            self.siteModelResponse.Tabs[AdditionalOptionsIndex]['AdditionalOptionsToDisable']['Options'][workHistoryIndex].Text = 'Disable In Review';
        }
      }

      if (this.siteModelResponse.Tabs[5])
        this.siteModelResponse.MainContacts = this.siteModelResponse.Tabs[5].CompanyContactTypes;

      this.siteOptionsModel = this.siteModelResponse;
      //this.siteOptionsModel.Tabs[6].Options.forEach((item) => {
      //  var data = item.Text.split('!<ac>!');
      //  item['Singular'] = data[0]
      //  item['Plural'] = data[1]
      //});

      response.Tabs[4].Dropdowns[0].SiteTimeZones.forEach((item: ETimeZone) => {
        this.timeZoneOptions.push({
          label: item.TimeZoneName,
          value: item.TimeZoneID
        });

        if (item.Selected) {
          this.selectedTimeZone = {
            label: item.TimeZoneName,
            value: item.TimeZoneID
          };
        }
      });

      var index = response.Tabs[2].AdditionalOptionsToDisable.Options.findIndex((item) => item.Name == 'HideCredentialsTab');
      if (index != -1)
        response.Tabs[2].AdditionalOptionsToDisable.Options.splice(index, 1);

      index = response.Tabs[2].AdditionalOptionsToDisable.Options.findIndex((item) => item.Name == 'HideDashboardsFromCompanyUsers');
      if (index != -1)
        response.Tabs[2].AdditionalOptionsToDisable.Options.splice(index, 1);

      response.Tabs[2].AdditionalOptionsToDisable.Options.forEach((item) => {
        if (item.Name == 'DisableFeed')
          item.Text = this.translate.instant('langDisableFeeds');
        if (item.Name == 'DisableSavePrintOptions')
          item.Text = item.Text.replace('Listings', 'Datagrids');
        if (item.Name == 'HidePortalObjectListOptionsColumn')
          item.Text = item.Text.replace('Lists', 'datagrids');
      });

      response.Tabs[4].RequestTimeOut.Title = response.Tabs[4].RequestTimeOut.Title.replace('Minute', 'Minutes');
      response.Tabs[4].DefaultTimeOut.Title = response.Tabs[4].DefaultTimeOut.Title.replace('Minute', 'Minutes');

      if (!this.selectedTimeZone) {
        if (response.Tabs[4].Dropdowns[0].SiteTimeZones && response.Tabs[4].Dropdowns[0].SiteTimeZones.length > 0) {
          this.selectedTimeZone = {
            label: response.Tabs[4].Dropdowns[0].SiteTimeZones[0].TimeZoneName,
            value: response.Tabs[4].Dropdowns[0].SiteTimeZones[0].TimeZoneID
          };
        }
      }

      response.Tabs[4].Dropdowns[1].SiteDateFormats.forEach((item: SiteDateFormat) => {
        this.dateFormatOptions.push({
          label: item.DateTimeFormatName,
          value: item.DateTimeFormatID
        });

        if (item.Selected) {
          this.selectedDateFormat = {
            label: item.DateTimeFormatName,
            value: item.DateTimeFormatID
          };
        }
      });

      if (!this.selectedDateFormat) {
        this.selectedDateFormat = {
          label: response.Tabs[4].Dropdowns[1].SiteDateFormats[0].DateTimeFormatName,
          value: response.Tabs[4].Dropdowns[1].SiteDateFormats[0].DateTimeFormatID
        };
      }

      response.Tabs[4].Dropdowns[2].SitePhoneCountryIDs.forEach((item: Country) => {
        this.phoneFormatOptions.push({
          label: item.CountryName,
          value: item.CountryID
        });

        if (item.Selected) {
          this.selectedPhoneFormat = {
            label: item.CountryName,
            value: item.CountryID
          };
        }
      });

      if (!this.selectedPhoneFormat) {
        this.selectedPhoneFormat = {
          label: this.phoneFormatOptions[0].label,
          value: this.phoneFormatOptions[0].value
        };
      }

      response.Tabs[4].Dropdowns[3].ShareEmailLanguages.forEach((item: RadioOption) => {
        this.shareEmailLanguageOptions.push({
          label: item.Text,
          value: item.Value,
        });

        if (item.Selected) {
          this.selectedShareEmailLanguage = item.Value;
        }
      })

      this.currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

      //// Update the default Server and PC Import field values if they are not provided
      //if (!this.siteOptionsModel.Tabs[4].ImportTypeServer.Text || this.siteOptionsModel.Tabs[4].ImportTypeServer.Text.length === 0) {
      //  this.siteOptionsModel.Tabs[4].ImportTypeServer.Text = 'Server';
      //}

      //if (!this.siteOptionsModel.Tabs[4].ImportTypePC.Text || this.siteOptionsModel.Tabs[4].ImportTypePC.Text.length === 0) {
      //  this.siteOptionsModel.Tabs[4].ImportTypePC.Text = 'PC';
      //}

      response.Tabs[5].Dropdowns[0].ContactTypeAccessUsers.forEach((item) => {
        this.hideShowOptions.push({
          label: item.Text,
          value: item.Value,
          selected: item.Selected
        });
       
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSiteOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public navigateToFroalaOptions(): void {
    window.open('https://www.froala.com/wysiwyg-editor/docs/options#imageDefaultWidth', '_blank');
  }

  public async onSubmit() {
    if (this.requestTimeOutRequiredError === true
      || this.requestTimeOutMaxLengthError === true
      || this.requestTimeOutNumericError === true
      || this.requestTimeOutMinimumError === true
      || this.requestTimeOut1440MaximumError === true
      || this.requestTimeOut480MaximumError === true
      || this.NotAllowRequestTimeoutSet === true) {
      this.toastr.error(this.translate.instant('langReviewFormErrorsBelow'));
      return;
    }
    else if (this.defaultTimeOutRequiredError === true
      || this.defaultTimeOutMaxLengthError === true
      || this.defaultTimeOutNumericError === true
      || this.defaultTimeOutMinimumError === true
      || this.NotAllowDefalutTimeoutSet === true
      || this.requestDefaultTimeOut1440MaximumError === true
      || this.requestDefaultTimeOut480MaximumError === true ) {
      this.toastr.error(this.translate.instant('langReviewFormErrorsBelow'));
      return;
    }

    try {
      this.loader.show();
      var data = {
        Data: {
          Lock: false,
          // Maintenance mode section
          UIVersion: this.siteOptionsModel.Tabs[0].UIVersion.Value,
          ForceUIVersion: this.siteOptionsModel.Tabs[0].ForceUIVersion.Value && this.siteOptionsModel.Tabs[0].ForceUIVersion.Value === 1 ? true : false,
          EnableTesting: this.siteOptionsModel.TestingEnabled.Value
            && (this.siteOptionsModel.TestingEnabled.Value === 1 || this.siteOptionsModel.TestingEnabled.Value === true)
            ? true
            : false,
          TestingEndDate: this.siteOptionsModel.TestingEndDate.Text
            && (this.siteOptionsModel.TestingEnabled.Value === 1 || this.siteOptionsModel.TestingEnabled.Value === true)
            ? this.siteOptionsModel.TestingEndDate.Text
            : '',

          ShareEmailLanguage: this.selectedShareEmailLanguage,


          // Global access section
          DisableAccounts: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableAccounts').Value,
          DisableAgreements: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableAgreements').Value,
          DisableConfigItems: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableConfigItems').Value,
          DisableContacts: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableContacts').Value,
          DisableDevices: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableDevices').Value,
          DisableDocuments: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableDocuments').Value,
          DisableKBs: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableKBs').Value,
          DisableSites: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableSites').Value,
          DisableLists: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableLists').Value,
          DisableForms: this.siteOptionsModel.Tabs[1].GlobalDisableAccessSettings.Options.find((i: Companies) => i.Name === 'DisableForms').Value,
          // Options section
          DisableWorkHistory: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisableWorkHistory').Value,
          DisableSavePrintOptions: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisableSavePrintOptions').Value,
          DisablePasswordSharing: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisablePasswordSharing').Value,
          DisableMyPasswordList: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisableMyPasswordList').Value,
          DisableKBPermalinks: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'DisableKBPermalinks').Value,
          Disable2FALoginPageOptions: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'Disable2FALoginPageOptions').Value,
          HidePortalObjectListOptionsColumn: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HidePortalObjectListOptionsColumn').Value,
          //HideSynopsisInCompanyGroupList: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideSynopsisInCompanyGroupList').Value,
          HideUserActivity: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideUserActivity').Value,
          HideKBCategories: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideKBCategories').Value,
          HideScoreboard: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideScoreboard').Value,
          HideOutOfServiceObjects: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideOutOfServiceObjects').Value,
          HideChangesFromCompanyUsers: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'HideChangesFromCompanyUsers').Value,
          HideDashboardsFromCompanyUsers: true,
          HideCredentialsTab: false,
          DisableFileRepositories: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisableFileRepositories').Value,
          AddClient: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'AddClient').Value,
          AllowMassDelete: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'AllowMassDelete').Value,
          FNF: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'FNF').Value,
          MSP: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'MSP').Value,
          HideKBs: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'HideKBs').Value,
          DisplayRelationships: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'DisplayRelationships').Value,
          //SynopsisOption: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'SynopsisOption').Value,
          DisplayQRCodes: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'DisplayQRCodes').Value,
          //Force15MinuteTimeout: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'Force15MinuteTimeout').Value,
          RequestTimeOut: this.siteOptionsModel.Tabs[4].RequestTimeOut.Text || null,
          DefaultTimeOut: this.siteOptionsModel.Tabs[4].DefaultTimeOut?.Text || null,
          DisplayInBrowser: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'DisplayInBrowser').Value,
          AllowAddTypes: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'AllowAddTypes').Value,
          DoNotPropogateCompanyDenyEditPermissions: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'DoNotPropogateCompanyDenyEditPermissions').Value,
          DoNotPropogateCompanyDenyDeletePermissions: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'DoNotPropogateCompanyDenyDeletePermissions').Value,
          AutoCreateUsers: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'AutoCreateUsers').Value,
          RegisterUsers: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'RegisterUsers').Value,
          //staticLeftMenu: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'StaticLeftMenu').Value ? true : false,
          EnableUTF8: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'EnableUTF8').Value,
          AllowUsersToAddContactsToGroups: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'AllowUsersToAddContactsToGroups').Value,
          // Publishing section
          PublicKBs: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'PublicKBs').Value,
          PublicForms: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'PublicForms').Value,
          PublicDocuments: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'PublicDocuments').Value,
          HidePublicMenus: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'HidePublicMenus').Value,
          AllowPublicKey: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'AllowPublicKey').Value,
          RestrictKBPublishing: this.siteOptionsModel.Tabs[3].AllowPublicObjects.Options.find((i: Companies) => i.Name === 'RestrictKBPublishing').Value,

          // Others section
          GoogleKey: this.siteOptionsModel.Tabs[4].GoogleKey.Text,
          UpdateKey: this.siteOptionsModel.Tabs[4].ExternalUpdatingKey.Text,
          //strPC: this.siteOptionsModel.Tabs[4].ImportTypePC.Text,
          //strServer: this.siteOptionsModel.Tabs[4].ImportTypeServer.Text,
          SiteTimeZoneID: this.selectedTimeZone.value,
          SitePhoneCountryID: this.selectedPhoneFormat.value,
          SiteDateTimeFormat: this.selectedDateFormat.value,
          strCompanies: this.siteOptionsModel.Tabs[4].Companies.Text,
          FrolaEditorOptions: this.siteOptionsModel.Tabs[4].FroalaOptions.Text,
          PublicGlobalPassword: this.siteOptionsModel.Tabs[4].PublicGlobalPassword.Text,
          DisableFeed: this.siteOptionsModel.Tabs[2].AdditionalOptionsToDisable.Options.find((i: Companies) => i.Name === 'DisableFeed').Value,
          //GlobalThemeSettings: JSON.stringify(this.themeSettings),
          NewNavigationMenu: this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'NewNavigationMenu') ? this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'NewNavigationMenu').Value : false
        }
      };

      //var RenameObjectTypes = [];
      //var ObjectTypeConfiguration = [];
      //this.siteOptionsModel.Tabs[6].Options.forEach((item: any) => {
      //  RenameObjectTypes.push({
      //    ObjectText: item.Singular,
      //    ObjectType: item.Title,
      //    ObjectTextPlural: item.Plural
      //  });
      //  ObjectTypeConfiguration.push({
      //    Value: item.Singular,
      //    Type: item.Title,
      //    ValuePlural: item.Plural
      //  });
      //})
      //RenameObjectTypes.push({
      //  ObjectText: this.companiesSingular,
      //  ObjectType: 'Companies',
      //  ObjectTextPlural: this.companiesPlural
      //});
      data.Data.TestingEndDate = data.Data.TestingEndDate ? this.sharedService.convertDate(data.Data.TestingEndDate).toString() : '';
      //data.Data["RenameObjectTypes"] = RenameObjectTypes;
      var companyContactTypes = [];
      this.siteOptionsModel.Tabs[5].CompanyContactTypes.forEach((item: MainContact) => {
        var obj = {
          "ID": item.ID,
          "CompanyAccess": item.FullSecurityAccess,
          "SendEmailList": item.SendEmail,
          "HideContactType": item.HideContactType,
          "ContactTypeAccessUsers": item.ContactTypeAccessUsers
        }
        companyContactTypes.push(obj);

        data.Data['CompanyAccess_' + item.ID] = item.FullSecurityAccess;
        data.Data['SendEmail_' + item.ID] = item.SendEmail;
        if (item.IsDefaultManager)
          data.Data['DefaultManager'] = item.ID;
        if (item.IsDefaultEngineer)
          data.Data['DefaultEngineer'] = item.ID;
        if (item.IsDefaultContact)
          data.Data['DefaultContact'] = item.ID;

        data.Data['HideContactType_' + item.ID] = item.HideContactType;
        data.Data['ContactTypeAccessUsers_' + item.ID] = item.ContactTypeAccessUsers;
      });
      data.Data['CompanyContactTypes'] = companyContactTypes;

      const response = await this.service.updateSettings(data).toPromise();

      if (response.Success === true) {
        this.unsavedChanges = false;
        //localStorage.removeItem('ObjectTypeConfiguration');
        //localStorage.setItem('ObjectTypeConfiguration', JSON.stringify(ObjectTypeConfiguration));
        var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
        if (setting) {
          setting['NewNavigationMenu'] = data.Data['NewNavigationMenu'];
          this.storageManager.savePermanentData(setting, KEYS.LOGIN_SETTING);
        }

        this.toastr.success(response.Message);
        setTimeout(() => {
          this.toastr.warning(this.translate.instant('langNeedToLogoffToReflect'));
        }, 1000);
        this.mainContactOption='';
        this.rowIndexUpdate = '';
        const userData = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

        if (userData == null) {
          this.router.navigate(['/login']);
        }
        else {
          userData.PhoneCountryID = this.selectedPhoneFormat.value ? this.selectedPhoneFormat.value : 'US';
          userData.SiteDateTimeFormat = this.selectedDateFormat.value;
          userData.FNF = this.siteOptionsModel.Tabs[2].OptionsToEnable.Options.find((i: Companies) => i.Name === 'FNF').Value.toString() == 'true';

          if (userData.GeneralDisabledFeatures == null || userData.GeneralDisabledFeatures == undefined) {
            userData.GeneralDisabledFeatures = "";
          }

          const index = userData.GeneralDisabledFeatures.indexOf("DisplayQRCodes");
          if (index > -1 && !data.Data.DisplayQRCodes) {
            userData.GeneralDisabledFeatures = userData.GeneralDisabledFeatures.slice(0, index) + userData.GeneralDisabledFeatures.slice(index + 15);
          } else {
            userData.GeneralDisabledFeatures += `DisplayQRCodes,`
          }

          if (data.Data.HideKBCategories && !userData.GeneralDisabledFeatures.includes('HideKBCategories')) {
            userData.GeneralDisabledFeatures += 'HideKBCategories,';
          } else if (!data.Data.HideKBCategories && userData.GeneralDisabledFeatures.includes('HideKBCategories')) {
            userData.GeneralDisabledFeatures = userData.GeneralDisabledFeatures.replace('HideKBCategories,', '');
          }


          if (data.Data.DisableMyPasswordList && !userData.GeneralDisabledFeatures.includes('DisableMyPasswordList')) {
            userData.GeneralDisabledFeatures += 'DisableMyPasswordList,';
          } else if (!data.Data.DisableMyPasswordList && userData.GeneralDisabledFeatures.includes('DisableMyPasswordList')) {
            userData.GeneralDisabledFeatures = userData.GeneralDisabledFeatures.replace('DisableMyPasswordList,', '');
          }

          if (data.Data.DisplayRelationships && !userData.GeneralDisabledFeatures.includes('DisplayRelationships')) {
            userData.GeneralDisabledFeatures += 'DisplayRelationships,';
          } else if (!data.Data.HideKBCategories && userData.GeneralDisabledFeatures.includes('DisplayRelationships')) {
            userData.GeneralDisabledFeatures = userData.GeneralDisabledFeatures.replace('DisplayRelationships,', '');
          }
          this.storageManager.savePermanentData(userData, KEYS.CURRENT_USER);

          if (this.siteOptionsModel.Tabs[4].FroalaOptions)
            localStorage.setItem('FrolaEditorOptions', this.siteOptionsModel.Tabs[4].FroalaOptions.Text);

          this.refreshMenuForce.emit(true);
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langSaveSiteOptionError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveSiteOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  switchUIVersion(value: string) {
    this.siteOptionsModel.Tabs[0].UIVersion.Value = Number(value);
  }

  switchForceUIVersion(value: string) {
    this.siteOptionsModel.Tabs[0].ForceUIVersion.Value = Number(value);
  }

  setMainContactValue(contact: MainContact, type: any, $event) {

    if (type != "FullSecurityAccess" && type != "SendEmail" && type !="HideContactType") {
      this.siteOptionsModel.Tabs[5].CompanyContactTypes.forEach((item: MainContact) => {
        item[type] = false;
      });
    }

    contact[type] = $event.target.checked;
    this.unsavedChanges = true;
  }

  addClientContactType() {

    this.companyContactTypeForm.patchValue({
      companyContactType: "",
      type: "user",
      icon: ""
    });

    this.isEditMainContact = false;
    this.selectedMainContact = null;
    this.addCompanyContactTypeModal.show();
  }

  closeCompanyContactTypeModal() {
    this.addCompanyContactTypeModal.hide();
  }

  public async onSubmitCompanyContactType() {
    try {
      this.loader.show();

      var type = this.companyContactTypeForm.value.type;

      var data = {
        Data: {
          ID: "0",
          ClientContactType: this.companyContactTypeForm.value.companyContactType,
          Icon: this.companyContactTypeForm.value.icon,
          IsItGroup: false,
          ShowUsersOnly: true
        }
      };

      if (!this.isEditMainContact) {
        switch (type) {
          case "user":
            data.Data.ShowUsersOnly = true;
            data.Data.IsItGroup = false;
            if (!data.Data.Icon)
              data.Data.Icon = "fa fa-contact";
            break;
          case "group":
            data.Data.ShowUsersOnly = false;
            data.Data.IsItGroup = true;
            if (!data.Data.Icon)
              data.Data.Icon = "fa fa-company";
            break;
          case "contact":
            data.Data.ShowUsersOnly = false;
            data.Data.IsItGroup = false;
            if (!data.Data.Icon)
              data.Data.Icon = "fa fa-contact";
            break;
        }
      }
      else {
        data.Data.ID = this.selectedMainContact.ID.toString();
        delete data.Data.IsItGroup;
        delete data.Data.ShowUsersOnly;
      }

      const response = await this.service.SubmitClientContactType(data).toPromise();

      if (response.Status === true) {
        this.getSiteOptions();
        this.addCompanyContactTypeModal.hide();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langSaveClientContactTypeError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveClientContactTypeError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  deleteMainContact(type) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete main contact ' + type.Name + '?';
    this.confirmationMessageHeader = 'Delete Main Contact';
    this.confirmationId = type.ID;
    this.confirmationType = 'CompanyContactType';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'CompanyContactType': this.confirmDeleteCompanyContactType(val);
        break;
    }
  }

  confirmDeleteCompanyContactType(val: number) {
    if (val) {

      var data = {
        Data: {
          ID: val
        }
      }
      this.service.deleteCompanyContactType(data).subscribe(response => {
        if (response) {
          if (response.Status == true) {
            this.toastr.success(this.translate.instant('langMainContactDeleteSuccess'));
            this.siteOptionsModel.Tabs[5].CompanyContactTypes = this.siteOptionsModel.Tabs[5].CompanyContactTypes.filter(x => x.ID != val);
            this.siteOptionsModel.MainContacts = this.siteOptionsModel.Tabs[5].CompanyContactTypes;
          } else {
            this.toastr.error(response.Message);
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(this.translate.instant('langMainContactDeleteError'));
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

  doEditMainContact(mainContact: MainContact) {
    var type = "user";
    if (mainContact.ShowUsersOnly) {
      type = "user";
    }
    if (mainContact.IsItGroup) {
      type = "group";
    }
    if (!mainContact.ShowUsersOnly && !mainContact.IsItGroup) {
      type = "contact";
    }

    this.companyContactTypeForm.patchValue({
      companyContactType: mainContact.Name,
      type: type,
      icon: mainContact.Icon
    });

    this.isEditMainContact = true;
    this.selectedMainContact = mainContact;
    this.addCompanyContactTypeModal.show();
  }

  public async movePosition(contact: MainContact, direction: DirectionEnum) {

    console.log(contact);
    console.log(this.siteOptionsModel.MainContacts);
    if (direction === DirectionEnum.Previous
      && this.siteOptionsModel.MainContacts[0].ID === contact.ID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.siteOptionsModel.MainContacts[this.siteOptionsModel.MainContacts.length - 1].ID === contact.ID) {
      return;
    }

    const currentPosition: number =
      this.utilities.getElementPositionInArray(this.siteOptionsModel.MainContacts, 'ID', contact.ID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = {
      Data: {
        ID: contact.ID,
        DisplayOrder: desiredPosition
      }
    };


    const editOrderResponse = await this.service.changeCompanyContactTypeOrder(data).toPromise();

    if (editOrderResponse.Success === true) {
      this.utilities.moveElementInArray(this.siteOptionsModel.MainContacts, currentPosition - 1, desiredPosition - 1);
      this.recalculateMainContactOrders();
      this.toastr.success(editOrderResponse.Message);
    } else if (editOrderResponse === false) {
      this.toastr.error(editOrderResponse.Message);
    }


  }

  private recalculateMainContactOrders(): void {
    for (let i = 0; i < this.siteOptionsModel.MainContacts.length; i++) {
      const element = this.siteOptionsModel.MainContacts[i];
      element.DisplayOrder = i + 1;
    }
  }



  /**
   * Callback for the request timeout input change.
   * 
   * @param event is the event associated with the change
   */
  onRequestTimeoutChange(event: any) {
    const value = event.target.value;

    if (value == '')
      this.NotAllowDefalutTimeoutSet = false;

    if (this.siteOptionsModel.Tabs[4].DefaultTimeOut.Text && value) 
      this.NotAllowRequestTimeoutSet = true;
    else
      this.NotAllowRequestTimeoutSet = false;
    //if (!value || value.length === 0) {
    //  this.requestTimeOutRequiredError = true;
    //}
    //else {
    //  this.requestTimeOutRequiredError = false;
    //}

    if (value && value.length > 10) {
      this.requestTimeOutMaxLengthError = true;
    }
    else {
      this.requestTimeOutMaxLengthError = false;
    }

    if (value && isNaN(value)) {
      this.requestTimeOutNumericError = true;
    }
    else {
      if (parseInt(value) < 15) 
        this.requestTimeOutMinimumError = true;
      else
        this.requestTimeOutMinimumError = false;

      if (parseInt(value) > 480)
        this.requestTimeOutwarning = true;
      else
        this.requestTimeOutwarning = false;

      if (this.currentUser.CloudVersion) {
        if (parseInt(value) > 480)
          this.requestTimeOut480MaximumError = true;
        else
          this.requestTimeOut480MaximumError = false;
      } else {
        if (parseInt(value) > 1440)
          this.requestTimeOut1440MaximumError = true;
        else
          this.requestTimeOut1440MaximumError = false;
      }
      this.requestTimeOutNumericError = false;
    }
    
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();

      });
  }

  async startFileIndex() {
    this.modalProgress.show();
    this.service.executeFileIndexProcess()
      .pipe(
        finalize(() => {
          this.modalProgress.close(false);

          if (this.fileRequestErrors.length == 0) {
            this.fileIndexResponse = "<span class='text-success'>" + this.maxObjects + " file(s) indexed successfully.</span>";
          }
          else {
            var successCount = this.maxObjects - this.fileRequestErrors.length;
            var errorMessage = successCount == 0 ? this.fileRequestErrors.length + " file(s) occurs error while indexing" : successCount + " File(s) has been successfully indexed.<br>" + this.fileRequestErrors.length + "File(s) occurs error while indexing";
            this.fileIndexResponse = "<span class='text-warning'>" + errorMessage + "</span>";
          }

          this.getSiteOptions();
        }),
      )
      .subscribe(response => {
        this.maxObjects = response.maxObjects;
        this.currentCount = response.count;
        this.currentFile = response.fileName;

        if (response.currentItem.Success == false || response.currentItem.hasOwnProperty('Error')) {
          this.fileRequestErrors.push(
            {
              'FileName': response.fileName,
              'Message': response.currentItem.Message || response.currentItem.Error
            });
        }
      });
  }

  cancelFileIndexing() {
    // Calling the subject to emit will stop the execution of password migration
    this.service.stopFileInxedProcess.next();
  }

  changehideShow(row, value, rowIndex) { 
    row.HideContactType = value;
    if (value) {
      this.mainContactOption = row.ContactTypeAccessUsers;
      this.rowIndexUpdate = rowIndex;
      this.mainContactHideTittle = row.Name;
      this.mainContactPullDownModal.show()
    }
    else {
      this.unsavedChanges = true;
      this.siteOptionsModel.Tabs[5].CompanyContactTypes[this.rowIndexUpdate]['ContactTypeAccessUsers'] = 0;
    }
  }

  updateMainContactHideOption(event?) {
    if (event)
      this.mainContactOption = event.value;

    this.siteOptionsModel.Tabs[5].CompanyContactTypes[this.rowIndexUpdate]['ContactTypeAccessUsers'] = this.mainContactOption;
  }

  saveMainContactHideOption() {
    this.siteOptionsModel.Tabs[5].CompanyContactTypes[this.rowIndexUpdate]['ContactTypeAccessUsers'] = this.mainContactOption;
    this.mainContactPullDownModal.hide()
    this.unsavedChanges = true;
  }

  closeMainContactModal() {
    this.mainContactPullDownModal.hide();
  }

  hideLabel(contact: any) {
    if (this.hideShowOptions) {
      var findOption = this.hideShowOptions.find((obj) => obj.value == contact.ContactTypeAccessUsers);
      if (findOption)
        return contact.Name+' Is Hidden For '+findOption.label;
    }
  }

  onDefaultTimeOutChange(event: any) {
    const value = event.target.value;

    if (value=='') 
      this.NotAllowRequestTimeoutSet = false;

    if (this.siteOptionsModel.Tabs[4].RequestTimeOut.Text && value) 
      this.NotAllowDefalutTimeoutSet = true;
     else
      this.NotAllowDefalutTimeoutSet = false;

   
    if (value && value.length > 10) {
      this.defaultTimeOutMaxLengthError = true;
    }
    else {
      this.defaultTimeOutMaxLengthError = false;
    }

    if (value && isNaN(value)) {
      this.defaultTimeOutNumericError = true;
    }
    else {
      if (parseInt(value) < 15) {
        this.defaultTimeOutMinimumError = true;
      }
      else
        this.defaultTimeOutMinimumError = false;

      if (parseInt(value) > 480)
        this.requestDefaultTimeOutwarning = true;
      else
        this.requestDefaultTimeOutwarning = false;

      if (this.currentUser.CloudVersion) {
        if (parseInt(value) > 480)
          this.requestDefaultTimeOut480MaximumError = true;
        else
          this.requestDefaultTimeOut480MaximumError = false;
      } else {
        if (parseInt(value) > 1440)
          this.requestDefaultTimeOut1440MaximumError = true;
        else
          this.requestDefaultTimeOut1440MaximumError = false;
      }

      this.defaultTimeOutNumericError = false;
    }
  }
  
  openMainContactReport(): void {
    // Get the current URL from the browser
    const baseUrl = window.location.origin;
	
    // Define the relative URL
    const relativeUrl = '/support/?rID=SQLQuery&Identifier=dpv7ntOy';

    // Combine the current URL and relative URL
    const fullUrl = baseUrl + relativeUrl;

    // Open the URL in a new tab
    window.open(fullUrl, '_blank');
  }  

  onTabChange() {
    this.checkDisableForRequestOrDefaultTimeout();
  }

  checkDisableForRequestOrDefaultTimeout(): void {
    if (this.RequestTimeOut && this.DefaultTimeOut) {
      const RequestTimeOut = this.RequestTimeOut.nativeElement.value;
      const DefaultTimeOut = this.DefaultTimeOut.nativeElement.value;

      const isValue1Int = RequestTimeOut !== '' && !isNaN(Number(RequestTimeOut)) && Number.isInteger(Number(RequestTimeOut)) && Number(RequestTimeOut) > 0;
      const isValue2Int = DefaultTimeOut !== '' && !isNaN(Number(DefaultTimeOut)) && Number.isInteger(Number(DefaultTimeOut)) && Number(DefaultTimeOut) > 0;

      // Disable the second input if the first input is a valid integer
      this.DefaultTimeOut.nativeElement.disabled = isValue1Int;

      // Disable the first input if the second input is a valid integer
      this.RequestTimeOut.nativeElement.disabled = isValue2Int;

      // If both inputs are empty, enable both
      if ((RequestTimeOut === '' && DefaultTimeOut === '')
        || (RequestTimeOut === null && DefaultTimeOut === null)
        || (Number(RequestTimeOut) === 0 && Number(DefaultTimeOut) === 0)) {
        this.RequestTimeOut.nativeElement.disabled = false;
        this.DefaultTimeOut.nativeElement.disabled = false;
      }
    }
  }
}
