import { Component, OnInit, ViewEncapsulation, OnDestroy, ViewChild, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { MySettingsService } from '../../services/my-settings.service';
import { catchError, concatMap, finalize } from 'rxjs/operators';
import {
  MySettingsModel,
  DateFormat,
  TimeZone,
  RSSFeed,
  RadioOption,
  NotifyFrequency,
  SupportKey,
  ChromeExtenstionKey,
  ConnectwiseExtenstionKey,
  NotificationItem,
  Country
} from '../../models/my-settings/my-settings.model';
import { of, Subscription, throwError } from 'rxjs';
import {UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl, UntypedFormControl} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LogListModal } from '../../components/log-list-modal/log-list-modal.component';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { UserModel } from '../../models/user.model';
import { Language } from '../../models/my-settings/language.model';
import { AppConfig } from '../../../../app.config';
import * as CryptoJS from 'crypto-js';
import { Utilities } from '../../../../services/utilities';
import { DateFormatService } from '../../../../services/date-format.service';
import { AuthService } from '../../../../services/auth.service';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { ModalsService } from '../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../components/loader/loader.service';

declare let moment: any;


@Component({
  selector: 'app-my-settings',
  templateUrl: './my-settings.component.html',
  styleUrls: ['../../../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class MySettingsComponent implements OnInit, OnDestroy, AfterViewChecked {
  moment = moment;
  @ViewChild('logListModal', { static: true }) public logListModal: LogListModal;
  private _mySettingsSubscription: Subscription;
  public _currentUser: UserModel;

  public mySettingsModel: MySettingsModel;
  public supportKeys: SupportKey[];
  public supportCodeMessage: string;
  public displayChangePassword: boolean = true;

  public userSettingsGroup: UntypedFormGroup;
  public changePasswordGroup: UntypedFormGroup;
  public secretQuestionGroup: UntypedFormGroup;
  public notificationsGroup: UntypedFormGroup;
  public supportGroup: UntypedFormGroup;
  public chromeKeyGroup: UntypedFormGroup;
  public connectwiseKeyGroup: UntypedFormGroup;
  public dateFormatOptions: PrimeOption[] = [];
  public timeZoneOptions: PrimeOption[] = [];
  public displayFrequencyOptions: boolean;
  public frequencyOptions: PrimeOption[] = [];
  public displaySecurityQuestion: boolean = false;
  public displaySecurityAnswer: boolean = false;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  deleteNotificationTableTitle: string;

  config: any;
  languages: Language[] = [];

  submitted: boolean = false;
  ticketError: boolean = false;
  originalStaticLeftMenuOption: string;
  ConnectwiseExtensionDescription: string;

  chromeKeyNameError: boolean = false;
  defaultFileOpenOption: string = "";

  fileOpenOptions: PrimeOption[] = [];
  public countryOptions: PrimeOption[] = [];

  get currentPassword(): AbstractControl { return this.changePasswordGroup.get('currentPassword'); }
  get currentPasswordSecretQuestion(): AbstractControl { return this.secretQuestionGroup.get('currentPassword'); }
  get newPassword(): AbstractControl { return this.changePasswordGroup.get('newPassword'); }
  get confirmNewPassword(): AbstractControl { return this.changePasswordGroup.get('confirmNewPassword'); }
  get ticketNumber(): AbstractControl { return this.supportGroup.get('ticketNumber'); }
  get name(): AbstractControl { return this.chromeKeyGroup.get('name'); }
  get Name(): AbstractControl { return this.connectwiseKeyGroup.get('name'); }

  public chromeExtenstionKeys: ChromeExtenstionKey[];
  public connectwiseExtenstionKeys: ConnectwiseExtenstionKey[];
  public chromeExtensionKeyMessage: string;
  public connectwiseExtensionKeyMessage: string;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;


  constructor(
    public translate: TranslateService,
    private _service: MySettingsService,
    private _fb: UntypedFormBuilder,
    private _toastr: ToastrService,
    private _storageManager: LocalStoreManager,
    config: AppConfig,
    private _dateFormatService: DateFormatService,
    private _utilities: Utilities,
    private _authService: AuthService,
    private cdr: ChangeDetectorRef,
    private sidebarService: SidebarService,
    private modals: ModalsService,
    private loader: LoaderService,
  ) {
    this.getDateTimeFormat();
    this._currentUser = this._storageManager.getDataObject<UserModel>(KEYS.CURRENT_USER);
    this.displayChangePassword = this._currentUser.AD === false || !this._currentUser.SAMLLogBase;
    this.config = config.getConfig();
    this.getMySettings();
    this.getLanguages();
  }

  ngOnInit() {
    this.userSettingsGroup = this._fb.group({
      selectedDateFormat: [''],
      selectedTimeZone: [''],
      selectedPasswordAccessAlert: [false],
      selectedPasswordChangesAccessAlert: [false],
      defaultFileOpenOption: [''],
      selectedLanguage: [''],
      selectedCountryCode: [''],
      selectedStaticLeftMenu: ['0'],
    });

    this.changePasswordGroup = this._fb.group({
      currentPassword: new UntypedFormControl('', Validators.required),
      newPassword: new UntypedFormControl('', [Validators.required, Validators.minLength(3)]),
      confirmNewPassword: new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
    });

    this.secretQuestionGroup = this._fb.group({
      currentPassword: [''],
      securityQuestion: [''],
      securityAnswer: ['']
    });

    this.notificationsGroup = this._fb.group({
      selectedFrequency: ['']
    });

    this.supportGroup = this._fb.group({
      ticketNumber: ['', [Validators.required]]
    });

    this.chromeKeyGroup = this._fb.group({
      name: ['', [Validators.required]]
    });

    this.connectwiseKeyGroup = this._fb.group({
      name: ['', [Validators.required]]
    });
        
  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
  }

  private getLanguages() {
    this.languages.push({
      label: 'Dutch',
      Path: this.config.rootURL + '/portal3/img/flags/nl.png',
      Alternative: 'NL',
      value: 'NL'
    },
      {
        label: 'German',
        Path: this.config.rootURL + '/portal3/img/flags/de.png',
        Alternative: 'DE',
        value: 'DE'
      },
      {
        label: 'English',
        Path: this.config.rootURL + '/portal3/img/flags/en.png',
        Alternative: 'EN',
        value: 'EN'
      },
      {
        label: 'Spanish',
        Path: this.config.rootURL + '/portal3/img/flags/es.png',
        Alternative: 'ES',
        value: 'ES'
      },
      {
        label: 'French',
        Path: this.config.rootURL + '/portal3/img/flags/fr.png',
        Alternative: 'FR',
        value: 'FR'
      },
      {
        label: 'Italian',
        Path: this.config.rootURL + '/portal3/img/flags/it.png',
        Alternative: 'IT',
        value: 'IT'
      },
      {
        label: 'Portuguese',
        Path: this.config.rootURL + '/portal3/img/flags/br.png',
        Alternative: 'BR',
        value: 'BR'
      });

    if (!this._currentUser.Language) {
      this._currentUser.Language = 'EN';
    }
  }

  ngOnDestroy() {
    this._mySettingsSubscription.unsubscribe();
  }

  private getMySettings() {
    this.loader.show();
    this._mySettingsSubscription = this._service.getMySettings().pipe(
      finalize(() => this.loader.hide()),
    ).subscribe(
      response => {
        this.mySettingsModel = response;

        var ConnectwiseExtension = this.mySettingsModel.ChromeExtensionDescription
        this.ConnectwiseExtensionDescription= ConnectwiseExtension ? ConnectwiseExtension.replace('Browser','Connectwise'):'';

        this.getFileOpenOptions();

        this.mySettingsModel.ChromeExtenstionKeys.forEach((cek) => {
          if (cek.DateActivated != "") {
            var dateActivatedSpilt = cek.DateActivated.split(':');
            
            if (dateActivatedSpilt[2].indexOf("+") < 0 && dateActivatedSpilt[2].indexOf("-") < 0)
              cek.DateActivated = dateActivatedSpilt[0] + ":" + dateActivatedSpilt[1] + ":00-00:" + dateActivatedSpilt[3];
          }
          if (cek.LastConnected != "") {
            var dateLastConnectedSpilt = cek.LastConnected.split(':');

            if (dateLastConnectedSpilt[2].indexOf("+") < 0 && dateLastConnectedSpilt[2].indexOf("-") < 0)
              cek.LastConnected = dateLastConnectedSpilt[0] + ":" + dateLastConnectedSpilt[1] + ":00-00:" + dateLastConnectedSpilt[3];
          }
        });

        if (response.DefaultLanguage == null || response.DefaultLanguage == "")
          response.DefaultLanguage = "EN";

        this.userSettingsGroup.patchValue({
          defaultFileOpenOption: response.DefaultFileOpenOption ? response.DefaultFileOpenOption : '0',
          selectedLanguage: response.DefaultLanguage,
        });

        this.mySettingsModel.Dropdowns[1].DateFormats.forEach((item: DateFormat) => {
          this.dateFormatOptions.push({
            label: item.DateTimeFormatName,
            value: item.DateTimeFormatID
          });

          if (item.Selected) {
            this.userSettingsGroup.patchValue({
              selectedDateFormat: item.DateTimeFormatID
            });
          }
        });

        this.mySettingsModel.Dropdowns[0].TimeZones.forEach((item: TimeZone) => {
          this.timeZoneOptions.push({
            label: item.TimeZoneName,
            value: item.TimeZoneID
          });

          if (item.Selected) {
            this.userSettingsGroup.patchValue({
              selectedTimeZone: item.TimeZoneID
            });
          }
        });

        this.mySettingsModel.Dropdowns[3].NotifyFrequencies.forEach((item: NotifyFrequency) => {
          this.frequencyOptions.push({
            label: item.FrequencyText,
            value: item.FrequencyValue
          });
        });

        this.mySettingsModel.Dropdowns[2].PhoneCountryIDs.forEach((item: Country) => {
          this.countryOptions.push({
            label: item.CountryName,
            value: item.CountryID
          });
        });

        if (this.mySettingsModel.EmailAlert.Value) {
          this.displayFrequencyOptions = true;
          this.notificationsGroup.patchValue({
            selectedFrequency: this.mySettingsModel.EmailAlert.EmailAlertFrequency
          });
        }

        const selectedPasswordAccessAlert = this.mySettingsModel.PasswordAccessAlert.Options[0].RadioOptions
          .find(option => option.Selected === true).Value;
        const selectedPasswordChangesAccessAlert = this.mySettingsModel.PasswordChangesAlert.Options[0].RadioOptions
          .find(option => option.Selected === true).Value;

        this.userSettingsGroup.patchValue({
          selectedPasswordAccessAlert: selectedPasswordAccessAlert,
          selectedPasswordChangesAccessAlert: selectedPasswordChangesAccessAlert,
          selectedCountryCode: this._currentUser.PhoneCountryID
        });

        this.secretQuestionGroup.patchValue({
          securityQuestion: this.mySettingsModel.SecurityQuestion,
          securityAnswer: this.mySettingsModel.SecurityAnswer
        });

        this.supportKeys = this.mySettingsModel.SupportKeys;
        this.chromeExtenstionKeys = this.mySettingsModel.ChromeExtenstionKeys;

        // Sets the default selectedStaticLeftMenu option to 0 if not present on current_user
        // property on localStorage.
        if (this._currentUser && this._currentUser.staticLeftMenu) {
          const staticLeftMenuValue = this._currentUser.staticLeftMenu === 'true' || this._currentUser.staticLeftMenu === '1' ? '1' : '0';
          this.originalStaticLeftMenuOption = staticLeftMenuValue;
          this.userSettingsGroup.patchValue({
            selectedStaticLeftMenu: staticLeftMenuValue
          });
        }
        else {
          this.originalStaticLeftMenuOption = '0';
          this.userSettingsGroup.patchValue({
            selectedStaticLeftMenu: '0'
          });
        }
      },
      error => {
        this._toastr.error('Error while gettings User Settings.');
        throw error;
      }
    );
  }
  private getFileOpenOptions(): void {
    this.fileOpenOptions.push({
      label: 'Always ask',
      value: '0'
    });

    this.fileOpenOptions.push({
      label: 'View in Microsoft Office Online',
      value: 'o365View'
    });

    this.fileOpenOptions.push({
      label: 'Edit in Microsoft Office Online',
      value: 'o365'
    });

    this.fileOpenOptions.push({
      label: 'Download',
      value: 'download'
    });
  }

  public updateUserSettings() {
    const data = {
      Data: {
        DateTimeFormat: this.userSettingsGroup.value.selectedDateFormat,
        devicealert: this.mySettingsModel.EmailAlert.Value === '1' ? true : false,
        emailalert: this.userSettingsGroup.value.selectedPasswordAccessAlert === '1' ? true : false,
        passwordalert: this.userSettingsGroup.value.selectedPasswordChangesAccessAlert === '1' ? true : false,
        DisplayItemBoldInLists: false,
        p0: this.changePasswordGroup.value.currentPassword,
        p1: this.changePasswordGroup.value.newPassword,
        p2: this.changePasswordGroup.value.confirmNewPassword,
        s0: this.secretQuestionGroup.value.currentPassword,
        s1: this.secretQuestionGroup.value.securityQuestion,
        s2: this.secretQuestionGroup.value.securityAnswer,
        TimeZoneID: this.userSettingsGroup.value.selectedTimeZone,
        defaultFileOpenOption: this.userSettingsGroup.value.defaultFileOpenOption === '0'
          ? ''
          : this.userSettingsGroup.value.defaultFileOpenOption,
        PhoneCountryID: this.userSettingsGroup.value.selectedCountryCode,
        defaultLanguage: this.userSettingsGroup.value.selectedLanguage,
        staticLeftMenu: this.userSettingsGroup.value.selectedStaticLeftMenu === '1' ? 'true' : 'false',
      }
    };

    this.loader.show();

    this._service.updateUserSettings(data).pipe(
      concatMap(response => {
        if (response.Success === false) {
          this._toastr.error(response.Message);
        } else if (response.Success === true) {
          this._dateFormatService.initDateFormat();
          this._toastr.success(response.Message);
          this.currentPassword.reset();
          this.newPassword.reset();
          this.confirmNewPassword.reset();
          this.currentPasswordSecretQuestion.reset();

          this._currentUser.DateTimeFormat = this.userSettingsGroup.value.selectedDateFormat;
          this._currentUser.UserDateTimeFormat = this.userSettingsGroup.value.selectedDateFormat;
          this._storageManager.savePermanentData(this._currentUser, KEYS.CURRENT_USER);
        }

        if (this._currentUser.PhoneCountryID !== this.userSettingsGroup.value.selectedCountryCode) {
          return this._authService.checkPreviousLogin();
        } else {
          return of(null);
        }
      }),
      concatMap(user => {
        if (user) {
          this._currentUser = user;
          this._storageManager.savePermanentData(this._currentUser, KEYS.CURRENT_USER);
        }

        // Check if we should refresh the LeftMenu data with Refresh=1 property.
        // See sidebar.service.ts file for more information.
        const staticLeftMenuValue = this.userSettingsGroup.value.selectedStaticLeftMenu;
        if (this.originalStaticLeftMenuOption !== staticLeftMenuValue) {
          this.sidebarService.forceLeftMenuRefresh(staticLeftMenuValue === '1');
        }
        this.originalStaticLeftMenuOption = staticLeftMenuValue;

        // Update the currentUser.staticLeftMenu property manually
        const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
        if (currentUserStr) {
          try {
            const currentUser = JSON.parse(currentUserStr);
            if (currentUser) {
              currentUser.staticLeftMenu = staticLeftMenuValue === '1' ? true : false;
              localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(currentUser));
            }
          }
          catch (err) {
            console.warn(err);
          }
        }

        const selectedLanguageCode = this.userSettingsGroup.value.selectedLanguage;
        if (this._currentUser.Language != selectedLanguageCode) {
          this._currentUser.Language = selectedLanguageCode;
          this._storageManager.savePermanentData(this._currentUser, KEYS.CURRENT_USER);
          return this._service.selectLanguage(selectedLanguageCode);
        } else {
          return of(null);
        }
      }),
      finalize(() => this.loader.hide()),
    ).subscribe(response => {
      if (response) {
        location.reload();
      }
    }, error => {
      this._toastr.error('Error while updating User Settings.');
      throw error;
    });

  }

  public updateSecretQuestion() {
    this.updateUserSettings();
  }

  public switchSecurityTextVisibility(input: HTMLInputElement) {
    if (input.id === 'securityQuestion' && this.displaySecurityQuestion || input.id === 'securityAnswer' && this.displaySecurityAnswer) {
      return;
    }

    input.type = input.type === 'password' ? 'text' : 'password';
  }

  public switchDisplaySecurityText(input: HTMLInputElement) {
    if (input.id === 'securityQuestion') {
      this.displaySecurityQuestion = !this.displaySecurityQuestion;
      return;
    }

    if (input.id === 'securityAnswer') {
      this.displaySecurityAnswer = !this.displaySecurityAnswer;
      return;
    }
  }

  public testGAuthKey(input: HTMLInputElement) {
    const key = input.value;
    this._service.testGAuthKey(key).subscribe(response => {
      if (response.Valid) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while testing Google Key.');
      throw error;
    });
  }

  public switchRSS(item: RSSFeed, switchTo: boolean) {
    const type = this.getType(item.Name);

    this._service.switchRSS(type, switchTo).subscribe(response => {
      item.Active = !item.Active;
    }, error => {
      this._toastr.error('Error while changing RSS Status.');
      throw error;
    });
  }

  private getType(objectName: string): string {
    return objectName.substring(3);
  }

  public switchEmailAlert(option: RadioOption) {
    this.updateEmailAlert(option.Value);
  }

  private updateEmailAlert(value: string) {
    this._service.updateEmailAlert(value).subscribe(response => {
      if (response.Message === 'Email Alerting Removed!') {
        this.displayFrequencyOptions = false;
      } else if (response.Message === 'Select Email Alert Frequency') {
        this.displayFrequencyOptions = true;
      }

      this.mySettingsModel.EmailAlert.Value = !this.mySettingsModel.EmailAlert.Value;
      this._toastr.success(response.Message);
    }, error => {
      this._toastr.error('Error while updating Email Alert Frequency.');
      throw error;
    });
  }

  public updateNotifyFrequency() {
    const selectedFreq = this.notificationsGroup.value.selectedFrequency;
    this._service.updateNotifyFrequency(selectedFreq).subscribe(response => {
      this._toastr.success(response.Message);
    }, error => {
      this._toastr.error('Error while updating Notification Frequency.');
      throw error;
    });
  }

  valueChanges(event) {
    if (event) {
      let val = event.trim();
      if (!(/^-?(0|[1-9]\d*)?$/.test(val)) && val) {
        this.ticketError = true;
      } else {
        this.ticketError = false;
      }
    }
  }

  public generateSupportKey() {
    this.submitted = true;
    if (!this.supportGroup.valid || this.ticketError) {
      return;
    }
    const key = this.supportGroup.value.ticketNumber;
    this.ticketError = false;
    this._service.generateSupportKey(key).subscribe(async response => {
      this.supportKeys = response.SupportKeys;
      this.supportCodeMessage = response.SupportCode.replace(response.SupportCode2, "<b>" + response.SupportCode2 + "</b>");
      this.supportGroup.reset();
      this.ticketError = false;

      // Notify user
      const result = await Swal.fire({
        icon: 'success',
        title: this.translate.instant('langSupportKeyGenerated'),
        text: this.translate.instant('langSupportKeyGeneratedDescription'),
        showCancelButton: false,
        showConfirmButton: true,
        backdrop: false,
        confirmButtonText: this.translate.instant('langCopy'),
      });
      if (result.isConfirmed) {
        this._utilities.copyToClipboard(response.SupportCode2);
        this._toastr.success(this.translate.instant('langSupportKeyCopiedToClipboard'));
      }
    }, error => {
      this._toastr.error('Error while generating Support Key.');
      throw error;
    });
  }

  public getLogDetails(ticketNumber: string) {
    this.loader.show();
    this._service.getLogDetails(ticketNumber).subscribe(response => {
      if (response.UserAccessLogs.LogCount === 0 && response.AdminAccessLogs.LogCount === 0) {
        this._toastr.error('No Logs Found.');
      } else {
        this.logListModal.show(response);
      }
      this.loader.hide();
    }, error => {
      this._toastr.error('Error while getting Log Details.');
      throw error;
    });
  }

  public onLogActiveChange(item: SupportKey) {
    const data = {
      Data: {
        TicketID: item.TicketID
      }
    };

    this._service.switchSupportKeyState(data).pipe(
      concatMap((response) => {
        this._toastr.info(response.Message);
        return of(response);
      }),
      catchError((error) => {
        item.Active = !item.Active;
        this._toastr.error('Error while changing Support Key State.');
        return throwError(error);
      }),
      concatMap(result => this._service.getMySettings()),
      catchError((error) => {
        this._toastr.error('Error while gettings User Settings.');
        return throwError(error);
      })
    ).subscribe(mySettings => {
      this.supportKeys = mySettings.SupportKeys;
    });
  }

  public deleteNotification(tableTitle: string, notification: NotificationItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Notification ${notification.Frequency}?`;
    this.confirmationMessageHeader = `Delete Notification`;
    this.confirmationId = notification.NotifyID.toString();
    this.confirmationType = 'DeleteNotification';
    this.deleteNotificationTableTitle = tableTitle;
    this.objectID = notification.NotifyID;
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteNotification': this.confirmDeleteNotification(id);
        break;
      case 'DeleteChromeExtensionKey': this.confirmDeleteChromeExtensionKey(id);
        break;
      case 'DeleteCWExtensionKey': this.confirmDeleteCwExtensionKey(id);
        break;
    }
  }

  private confirmDeleteNotification(id: string) {
    const notifyId = Number(id);

    const data = {
      ItemType: 'NotifyObject',
      ItemID: notifyId,
      Data: {}
    };

    this._service.deleteNotification(data).subscribe(response => {
      if (response.Status === true) {

        for (let i = 0; i < this.mySettingsModel.IndividualObjectNotifications.length; i++) {
          const table = this.mySettingsModel.IndividualObjectNotifications[i];

          if (table.Title === this.deleteNotificationTableTitle) {
            table.Notifications = table.Notifications.filter(i => i.NotifyID !== notifyId);
          }
        }

        this._toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while deleting Notification');
      throw error;
    });
  }

  generateChromeExtensionKey() {
    this.submitted = true;
    if (!this.chromeKeyGroup.valid) {
      return;
    }
    this.loader.show();
    const name = this.chromeKeyGroup.value.name;
    this.chromeExtensionKeyMessage = "";
    this._service.generateChromeExtensionKey(name).subscribe(async response => {
      this.loader.hide();
      if (response) {
        if (response.Status === false) {
          this._toastr.error(response.Message);
        }
        else {
          this.chromeExtenstionKeys = response.ChromeExtenstionKeys;
          this.chromeExtensionKeyMessage = CryptoJS.AES.encrypt(response.Key, "CHr0m3ExtenS10n").toString();
          const result = await Swal.fire({
            icon: 'success',
            title: this.translate.instant('langKeyGenerated'),
            text: this.translate.instant('langKeyGeneratedDescription'),
            showCancelButton: false,
            showConfirmButton: true,
            backdrop: false,
            confirmButtonText: this.translate.instant('langCopy'),
          });
          if (result.isConfirmed) {
            this._utilities.copyToClipboard(this.chromeExtensionKeyMessage);
            this._toastr.success(this.translate.instant('langKeyCopiedToClipboard'));
          }
        }
      }
      else {
        this._toastr.error('Error while generating chrome extension key.');
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while generating chrome extension key.');
      throw error;
    });
  }

  copyChromeExtensionKey(item) {
    this._service.copyChromeExtensionKey(item.ChromeID).subscribe(response => {
      if (response.Status === true) {
        if (this._utilities.copyToClipboard(CryptoJS.AES.encrypt(response.Key, "CHr0m3ExtenS10n").toString()))
          this._toastr.success('Key copied');
        else
          this._toastr.error('Error while copying key');
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while copying key');
      throw error;
    });
  }

  logOutChromeExtension(item) {
    const body = new URLSearchParams();
    body.set('chrome_authorization', item.ChromeID);
    body.set('LoginCompany', encodeURIComponent(this._currentUser.CompanyName));
    this._service.logoutChromeExtension(item.ChromeID, this._currentUser.CompanyName).subscribe(response => {
      if (response.Status === true) {
        this._toastr.success("Deactivated Successfully.");
        this.getChromeExtensionKeyList();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while logout from chrome extension');
      throw error;
    });
  }

  delChromeExtensionKey(item) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected password extension key for ${item.Name}?`;
    this.confirmationMessageHeader = `Delete Chrome Extension Key`;
    this.confirmationId = item.ChromeID.toString();
    this.confirmationType = 'DeleteChromeExtensionKey';
    this.objectID = item.ChromeID;
  }

  private confirmDeleteChromeExtensionKey(id: string) {
    this._service.delChromeExtensionKey(id).subscribe(response => {
      if (response.Status === true) {
        this.chromeExtenstionKeys = this.chromeExtenstionKeys.filter(x => x.ChromeID != id);
        this._toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while deleting chrome extension key');
      throw error;
    });
  }

  getChromeExtensionKeyList() {
    this._service.getChromeExtensionKeyList().subscribe(response => {
      this.chromeExtenstionKeys = response;
    }, error => {
      this._toastr.error('Error while getting chrome extension key list');
      throw error;
    });
  }

  getCWExtensionKeyList() {
    this._service.getConnectwiseExtensionKeyList().subscribe(response => {
      this.connectwiseExtenstionKeys = response;
    }, error => {
      this._toastr.error('Error while getting ConnectWise extension key list');
      throw error;
    });
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
          this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
          this.dateFormatForMoment = response.DatePickerFormat; 
      });
  }

  showEdgeMessage() {
    this.modals.enqueue({
      icon: 'info',
      title: "Info",
      html: this.translate.instant("langInstallEdgeExentsionMessage")
    }, DefaultPriorities.SHOW_EDGE_MESSAGE)
      .toPromise()
      .then(function () {
        window.open(`https://support.microsoft.com/en-us/microsoft-edge/add-turn-off-or-remove-extensions-in-microsoft-edge-9c0ec68c-2fbc-2f2c-9ff0-bdc76f46b026`, '_blank')
      }
    );
  }

  generateConnectwiseExtensionKey() {
    this.submitted = true;
    if (!this.connectwiseKeyGroup.valid) {
      return;
    }
    this.loader.show();
    const name = this.connectwiseKeyGroup.value.name;
    this.connectwiseExtensionKeyMessage = "";
    this._service.generateConnectwiseExtensionKey(name).subscribe(async response => {
      this.loader.hide();
      if (response) {
        if (response.Status === false) {
          this._toastr.error(response.Message);
        }
        else {
          this.connectwiseExtenstionKeys = response.CWControlExtenstionKeys;
          if (response.Key) {
            this.connectwiseExtensionKeyMessage = CryptoJS.AES.encrypt(JSON.stringify(response.Key), "C0nNectW1s3ExtenS10n").toString();
            const result = await Swal.fire({
              icon: 'success',
              title: this.translate.instant('langKeyGenerated'),
              text: this.translate.instant('langKeyGeneratedDescription'),
              showCancelButton: false,
              showConfirmButton: true,
              backdrop: false,
              confirmButtonText: this.translate.instant('langCopy'),
            });
            if (result.isConfirmed) {
              this._utilities.copyToClipboard(this.connectwiseExtensionKeyMessage);
              this._toastr.success(this.translate.instant('langKeyCopiedToClipboard'));
            }
          }
        }
      }
      else {
        this._toastr.error(this.translate.instant('langGeneratingConnectwiseKeyError'));
      }
    }, error => {
      this.loader.hide();
      this._toastr.error(this.translate.instant('langGeneratingConnectwiseKeyError'));
      throw error;
    });
  }

  logOutCWExtension(item) {
    const body = new URLSearchParams();
    body.set('cw_authorization' , item.CWCONTROLID);
    body.set('LoginCompany', encodeURIComponent(this._currentUser.CompanyName));
    this._service.logoutConnectwiseExtension(body).subscribe(response => {
      if (response.Status === true) {
        this._toastr.success(this.translate.instant('langDeactivatedSuccessfully'));
        this.getCWExtensionKeyList();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error(this.translate.instant('langLogoutConnectwiseExtensionError'));
      throw error;
    });
  }

  copyCWExtensionKey(item) {
    this._service.copyCWExtensionKey(item.CWCONTROLID).subscribe(response => {
      if (response.Status === true) {
        if (this._utilities.copyToClipboard(CryptoJS.AES.encrypt(JSON.stringify(response.Key), "C0nNectW1s3ExtenS10n").toString()))
          this._toastr.success('Key copied');
        else
          this._toastr.error(this.translate.instant('langCopykeyError'));
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error(this.translate.instant('langCopykeyError'));
      throw error;
    });
  }

  delCWExtensionKey(item) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected ConnectWise extension key for ${item.Name}?`;
    this.confirmationMessageHeader = `Delete ConnectWise Extension Key`;
    this.confirmationId = item.CWCONTROLID.toString();
    this.confirmationType = 'DeleteCWExtensionKey';
    this.objectID = item.CWCONTROLID;
  }

  private confirmDeleteCwExtensionKey(id: string) {
    this._service.delCwExtensionKey(id).subscribe(response => {
      if (response.Status === true) {
        this.connectwiseExtenstionKeys = this.connectwiseExtenstionKeys.filter(x => x.CWCONTROLID != id);
        this._toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error(this.translate.instant('langDeleteConnectwiseExtensionError'));
      throw error;
    });
  }
}
