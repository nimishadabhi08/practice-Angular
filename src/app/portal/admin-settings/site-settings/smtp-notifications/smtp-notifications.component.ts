import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { SmtpNotificationsService } from './service/smtp-notifications.service';
import { SMTPNotificationsModel, RadioOption, ExpiringFrequency } from './models/response/smtp-notifications.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../shared/shared.service';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';

@Component({
  selector: 'app-smtp-notifications',
  templateUrl: './smtp-notifications.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SmtpNotificationsComponent implements OnInit {
    smtpNotificationsModel: SMTPNotificationsModel;

  outboundSmtpServerForm: UntypedFormGroup;
  loginFailureForm: UntypedFormGroup;
  loginSuccessfulForm: UntypedFormGroup;
  expiringItemsForm: UntypedFormGroup; 
  changeControlForm: UntypedFormGroup;
  dnsForm: UntypedFormGroup;
  certificatesForm: UntypedFormGroup;
  alertingCompanyStatusesForm: UntypedFormGroup;
  alertingCompanyStatus: any;
  changeControlSubscription: any;
  dnsNotification: any;
  certificatesNotification: any;
  loginFailureSubscriptions: any;
  loginSuccessSubscriptions: any;
  office365AuthSettingsForm: UntypedFormGroup;

  loginFailureFrequencyOptions: any[] = [];
  loginSuccessfulFrequencyOptions: any[] = [];
  changeControlFrequencyOptions: any[] = [];
  expirationOptions: any[] = [];
  office365AuthSettings: any[] = [];


  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  allCompanyStatus: any[] = [];
  newType: boolean = false;
  isUseMicrosoft365: boolean = false;


  get smtpServer(): AbstractControl  { return this.outboundSmtpServerForm.get('smtpServer'); }
  get smtpPort(): AbstractControl  { return this.outboundSmtpServerForm.get('smtpPort'); }
  get expirationFromEmailAddress(): AbstractControl  { return this.outboundSmtpServerForm.get('expirationFromEmailAddress'); }
  get otherFromEmailAddress(): AbstractControl  { return this.outboundSmtpServerForm.get('otherFromEmailAddress'); }
  get sendToEmailAddress(): AbstractControl  { return this.outboundSmtpServerForm.get('sendToEmailAddress'); }
  get smtpUserName(): AbstractControl  { return this.outboundSmtpServerForm.get('smtpUserName'); }
  get smtpPassword(): AbstractControl  { return this.outboundSmtpServerForm.get('smtpPassword'); }

  get loginFailureEmailAddress(): AbstractControl  { return this.loginFailureForm.get('loginFailureEmailAddress'); }

  get loginSuccessfulEmailAddress(): AbstractControl  { return this.loginSuccessfulForm.get('loginSuccessfulEmailAddress'); }

  get changeControlEmailAddress(): AbstractControl  { return this.changeControlForm.get('changeControlEmailAddress'); }

  get dnsEmailAddress(): AbstractControl  { return this.dnsForm.get('dnsEmailAddress'); }
  get certificatesEmailAddress(): AbstractControl  { return this.certificatesForm.get('certificatesEmailAddress'); }
  get companyStatus(): AbstractControl  { return this.alertingCompanyStatusesForm.get('companyStatus'); }

  get expiringDeviceEmailsTo(): AbstractControl  { return this.expiringItemsForm.get('expiringDeviceEmailsTo'); }
  get expiringAgreementEmailsTo(): AbstractControl  { return this.expiringItemsForm.get('expiringAgreementEmailsTo'); }
  get expiringAccountEmailsTo(): AbstractControl  { return this.expiringItemsForm.get('expiringAccountEmailsTo'); }
  get expiringKBEmailsTo(): AbstractControl  { return this.expiringItemsForm.get('expiringKBEmailsTo'); }
  get expiringConfigurationEmailsTo(): AbstractControl  { return this.expiringItemsForm.get('expiringConfigurationEmailsTo'); }
  get expiringDocumentEmailsTo(): AbstractControl { return this.expiringItemsForm.get('expiringDocumentEmailsTo'); }

  testEmailError: string = "";
  outboundEmailNotificationsError: boolean = false;
  currentUser: any;
  constructor(
    private service: SmtpNotificationsService,
    private router: Router,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService: SharedService,
    private _storageManager: LocalStoreManager
  ) {
    this.getSmtpNotifications();
    this.currentUser = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.outboundSmtpServerForm = this.fb.group({
      useMicrosoft365: [false],
      enableOutboundSmtp: [false],
      useSSL: [false],
      useTLS: [false],
      useAuthentication: [false],
      smtpServer: ['', [Validators.required, Validators.maxLength(256)]],
      smtpPort: ['', [Validators.required, Validators.maxLength(256)]],
      smtpUserName: ['', [Validators.maxLength(256)]],
      smtpPassword: ['', [Validators.maxLength(256)]],
      expirationFromEmailAddress: ['', [Validators.maxLength(100)]],
      otherFromEmailAddress: ['', [Validators.maxLength(100)]],
      sendToEmailAddress: ['', [Validators.maxLength(100)]],
      selectedoffice365AuthSettings: ['']
    });

    this.loginFailureForm = this.fb.group({
      loginFailureEmailAddress: ['', [Validators.maxLength(256)]],
      selectedLoginFailureFrequency: ['', [Validators.required]]
    });

    this.loginSuccessfulForm = this.fb.group({
      loginSuccessfulEmailAddress: ['', [Validators.maxLength(256)]],
      selectedLoginSuccessfulFrequency: ['', [Validators.required]]
    });

    this.changeControlForm = this.fb.group({
      changeControlEmailAddress: ['', [Validators.maxLength(256)]],
      selectedChangeControlFrequency: ['', [Validators.required]]
    });

    this.dnsForm = this.fb.group({
      dnsEmailAddress: ['', [Validators.maxLength(256)]]
    });

    this.certificatesForm = this.fb.group({
      certificatesEmailAddress: ['', [Validators.maxLength(256)]]
    });

    this.alertingCompanyStatusesForm = this.fb.group({
      companyStatus: ['', [Validators.maxLength(256)]]
    });

    this.expiringItemsForm = this.fb.group({
      expiringDeviceEmailsTo: ['', [Validators.maxLength(256)]],
      selectedDeviceEmailsExpiration: [''],
      selectedUIExpiration: [''],
      expiringAgreementEmailsTo: ['', [Validators.maxLength(256)]],
      selectedAgreementEmailsExpiration: [''],
      expiringAccountEmailsTo: ['', [Validators.maxLength(256)]],
      selectedAccountEmailsExpiration: [''],
      expiringKBEmailsTo: ['', [Validators.maxLength(256)]],
      selectedKBEmailsExpiration: [''],
      expiringConfigurationEmailsTo: ['', [Validators.maxLength(256)]],
      expiringDocumentEmailsTo: ['', [Validators.maxLength(256)]],
      selectedConfigurationEmailsExpiration: [''],
      selectedDocumentEmailsExpiration : [''],
      sendIndividualEmailsForEachExpiringItem: [false],
      sendCompanyTeamsEmailsForExpiringItem: [false]
    });
  }

  private async getSmtpNotifications() {
    try {
      this.loader.show();

      const response = await this.service.getSmtpNotifications().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.smtpNotificationsModel = response;
      this.outboundSmtpServerForm.patchValue({
        enableOutboundSmtp: this.smtpNotificationsModel.Tabs[0].SMTPEnable.Value,
        useSSL: this.smtpNotificationsModel.Tabs[0].SMTPUseSSL.Value,
        useTLS: this.smtpNotificationsModel.Tabs[0].SMTPUseTLS.Value,
        useAuthentication: this.smtpNotificationsModel.Tabs[0].SMTPAuthenticate.Value,
        smtpServer: this.smtpNotificationsModel.Tabs[0].SMTPServer.Text,
        smtpPort: this.smtpNotificationsModel.Tabs[0].SMTPPort.Text,
        expirationFromEmailAddress: this.smtpNotificationsModel.Tabs[0].ExpirationsEmail.Text,
        otherFromEmailAddress: this.smtpNotificationsModel.Tabs[0].SMTPFrom.Text,
        sendToEmailAddress: this.smtpNotificationsModel.Tabs[0].TestEmail.Text,
        smtpUserName: this.smtpNotificationsModel.Tabs[0].SMTPSendUsername.Text,
        smtpPassword: this.smtpNotificationsModel.Tabs[0].SMTPSendPassword.Text,
      });

      // Login Failure
      this.loginFailureFrequencyOptions = [];
      this.smtpNotificationsModel.Tabs[1].LoginFailureFrequency.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.loginFailureFrequencyOptions.push({
          label: item.FrequencyText,
          value: item.FrequencyValue
        });

        if (item.Selected) {
          this.loginFailureForm.patchValue({
            loginFailureEmailAddress: '',
            selectedLoginFailureFrequency: item.FrequencyValue
          });
        }
      });     

      if (!this.loginFailureForm.value.selectedLoginFailureFrequency) {
        this.loginFailureForm.patchValue({
          selectedLoginFailureFrequency: this.loginFailureFrequencyOptions[0].value
        });
      }

      // Login Successful
      this.loginSuccessfulFrequencyOptions = [];
      this.smtpNotificationsModel.Tabs[2].LoginSuccessFrequency.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.loginSuccessfulFrequencyOptions.push({
          label: item.FrequencyText,
          value: item.FrequencyValue
        });

        if (item.Selected) {
          this.loginSuccessfulForm.patchValue({
            loginSuccessfulEmailAddress: '',
            selectedLoginSuccessfulFrequency: item.FrequencyValue
          });
        }
      });

      if (!this.loginSuccessfulForm.value.selectedLoginSuccessfulFrequency) {
        this.loginSuccessfulForm.patchValue({
          selectedLoginSuccessfulFrequency: this.loginSuccessfulFrequencyOptions[0].value
        });
      }

      // Expiring Items
      if (this.smtpNotificationsModel && this.smtpNotificationsModel.Tabs[3].ExpiringTopRightFrequencyTitle) {
        this.smtpNotificationsModel.Tabs[3].ExpiringTopRightFrequencyTitle = this.translate.instant('langExpiringTopRightFrequencyTitle');
      }

      this.expirationOptions = [];
      this.smtpNotificationsModel.Tabs[3].Dropdowns[0].ExpiringFrequencies.forEach((item: ExpiringFrequency) => {
        this.expirationOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.office365AuthSettings = [];
      this.smtpNotificationsModel.Tabs[0].SMTPAuthSettingID.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.office365AuthSettings.push({
          label: item.Server,
          value: item.AuthSettingID
        });
        if (item.Selected) {
          this.outboundSmtpServerForm.patchValue({
            selectedoffice365AuthSettings: item.AuthSettingID,
            useMicrosoft365:true
          });
          this.fetchSMTPFrom(item.AuthSettingID);
          this.isUseMicrosoft365 = true;
        }
        else
          this.isUseMicrosoft365 = false;
      })

      this.office365AuthSettings.unshift({ label: "Select Microsoft 365 Application", value: 0 });

      

      const tab = this.smtpNotificationsModel.Tabs.find(t => t.Title === 'Expiring Items');

      this.expiringItemsForm.patchValue({
        selectedDeviceEmailsExpiration: tab.ExpiringDeviceFrequency || tab.ExpiringDeviceFrequency !== '0' ? tab.ExpiringDeviceFrequency.toString() : '30',
        selectedUIExpiration: tab.ExpiringTopRightFrequency || tab.ExpiringTopRightFrequency !== '0' ? tab.ExpiringTopRightFrequency.toString() : '30',
        selectedAgreementEmailsExpiration: tab.ExpiringAgreementFrequency || tab.ExpiringAgreementFrequency !== '0' ? tab.ExpiringAgreementFrequency.toString() : '30',
        selectedAccountEmailsExpiration: tab.ExpiringAccountFrequency || tab.ExpiringAccountFrequency !== '0' ? tab.ExpiringAccountFrequency.toString() : '30',
        selectedKBEmailsExpiration: tab.ExpiringKBFrequency || tab.ExpiringKBFrequency !== '0' ? tab.ExpiringKBFrequency.toString() : '30',
        selectedConfigurationEmailsExpiration: tab.ExpiringConfigObjectFrequency || tab.ExpiringConfigObjectFrequency !== '0' ? tab.ExpiringConfigObjectFrequency.toString() : '30',
        selectedDocumentEmailsExpiration: tab.ExpiringDocumentFrequency || tab.ExpiringDocumentFrequency !== '0' ? tab.ExpiringDocumentFrequency.toString() : '30',
        expiringDeviceEmailsTo: tab.ExpiringDevices.Text,
        expiringAgreementEmailsTo: tab.ExpiringAgreements.Text,
        expiringAccountEmailsTo: tab.ExpiringAccounts.Text,
        expiringKBEmailsTo: tab.ExpiringKBs.Text,
        expiringConfigurationEmailsTo: tab.ExpiringConfigObjects.Text,
        expiringDocumentEmailsTo: tab.ExpiringDocuments.Text,
        sendIndividualEmailsForEachExpiringItem: tab.ExpiringIndividualNotifications.Value,
        sendCompanyTeamsEmailsForExpiringItem: tab.ExpiringGroupNotifications.Value
      });

      // Change Control
      this.changeControlFrequencyOptions = [];
      this.smtpNotificationsModel.Tabs[4].Frequency.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.changeControlFrequencyOptions.push({
          label: item.FrequencyText,
          value: item.FrequencyValue
        });

        if (item.Selected) {
          this.changeControlForm.patchValue({
            changeControlEmailAddress: '',
            selectedChangeControlFrequency: item.FrequencyValue
          });
        }
      });

      
      if (!this.changeControlForm.value.selectedChangeControlFrequency) {
        this.changeControlForm.patchValue({
          selectedChangeControlFrequency: this.changeControlFrequencyOptions[0].value
        });
      }

      // DNS
      this.dnsForm.patchValue({
        dnsEmailAddress: ''
      });

      // Certificates
      this.certificatesForm.patchValue({
        certificatesEmailAddress: ''
      });

      this.loginFailureSubscriptions = null;
      this.loginFailureSubscriptions = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'Login Failure Subscriptions');

      this.loginSuccessSubscriptions = null;
      this.loginSuccessSubscriptions = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'Login Success Subscriptions');

      this.alertingCompanyStatus = null;
      this.alertingCompanyStatus = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'Alerting Company Statuses');

      this.changeControlSubscription = null;
      this.changeControlSubscription = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'Change Control Subscriptions');

      this.dnsNotification = null;
      this.dnsNotification = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'DNS');

      this.certificatesNotification = null;
      this.certificatesNotification = this.smtpNotificationsModel.EmailNotifications.find(i => i.Title === 'Certificates');

      // All Company Status
      this.allCompanyStatus = [];
      this.smtpNotificationsModel.AllCompanyStatuses.filter(x => {
        this.allCompanyStatus.push({ label: x.Status, value: x.Status })
      })

      this.allCompanyStatus = this.allCompanyStatus.filter(x => !this.alertingCompanyStatus.Notifications.some( (status) => x['label'] == status['Email'] ))

      this.allCompanyStatus.unshift({
        label: 'Select',
        value: ''
      });

      this.alertingCompanyStatusesForm.patchValue({
        companyStatus: ''
      });

      if (this.smtpNotificationsModel && this.smtpNotificationsModel.Tabs[0] && this.smtpNotificationsModel.Tabs[0].SMTPFrom)
        this.smtpNotificationsModel.Tabs[0].SMTPFrom.Title = this.translate.instant('langSenderEmailNotifications');

      if (this.smtpNotificationsModel && this.smtpNotificationsModel.Tabs[0] && this.smtpNotificationsModel.Tabs[0].ExpirationsEmail)
        this.smtpNotificationsModel.Tabs[0].ExpirationsEmail.Title = this.translate.instant('langSenderEmailExpirations');

      this.companyStatus.reset();
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSMTPNotifError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public deleteNotification(id: number, itemName: string): void {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Notification ${itemName}?`;
    this.confirmationMessageHeader = `Delete Notification`;
    this.confirmationId = id.toString();
    this.confirmationType = 'Delete';
    this.objectID = id;
  }

  deleteNotifyStatus(id: number, itemName: string): void {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Email Notification ${itemName}?`;
    this.confirmationMessageHeader = `Delete Email Notification`;
    this.confirmationId = itemName;
    this.confirmationType = 'DeleteNotifyStatus';
    this.objectID = id;
  }

  deleteNotifyEmail(id: number, itemName: string): void {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Email Notification ${itemName}?`;
    this.confirmationMessageHeader = `Delete Email Notification`;
    this.confirmationId = id.toString();
    this.confirmationType = 'DeleteNotifyEmail';
    this.objectID = id;
  }

  public confirmationEvent(id): void {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteNotification(id);
        break;

      case 'DeleteNotifyStatus': this.confirmDeleteNotifyStatus(id);
      break;

      case 'DeleteNotifyEmail': this.confirmDeleteNotifyEmail(id);
    }
  }

  private async confirmDeleteNotification(id: string) {
    try {
      const data = {
        ItemType: 'NotifyObject',
        ItemID: id,
        Data: {}
      };

      const response = await this.service.deleteNotification(data).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message);
        this.getSmtpNotifications();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDeletingNotifError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langDeletingNotifError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteNotifyStatus(itemName: string) {
    try {
      const data = {
        ItemType: 'NotifyStatus',
        Data: {
          Status: itemName
        }
      };

      const response = await this.service.deleteNotification(data).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message);
        this.getSmtpNotifications();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDeletingEmailNotifError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langDeletingEmailNotifError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteNotifyEmail(id: string) {
    try {
      const data = {
        ItemType: 'NotifyEmail',
        ItemID: id,
        Data: {}
      };

      const response = await this.service.deleteNotification(data).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message);
        this.getSmtpNotifications();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDeletingEmailNotifError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langDeletingEmailNotifError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public closeConfirmation(): void {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public async sendTestEmail() {
    try {
      this.testEmailError = "";
      this.loader.show();
      const data = {
        Data: {
          TestEmail: this.outboundSmtpServerForm.value.sendToEmailAddress,
          SMTPUseSSL: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useSSL,
          SMTPUseTLS: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useTLS,
          SMTPAuthenticate: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useAuthentication,
          SMTPServer: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpServer,
          SMTPPort: this.isUseMicrosoft365 ? 0 : this.outboundSmtpServerForm.value.smtpPort,
          SMTPSendUsername: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpUserName,
          SMTPSendPassword: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpPassword,
          SMTPFrom: this.outboundSmtpServerForm.value.otherFromEmailAddress,
          SMTPAuthSettingID: this.isUseMicrosoft365 ? this.outboundSmtpServerForm.value.selectedoffice365AuthSettings : '',
        }
      };
      
      const response = await this.service.sendTestEmail(data).toPromise();

      if (response.Status || response.Success) {
        this.loader.hide();
        this.toastr.success(this.translate.instant('langTestEmailSent'));
      } else if (!response.Success) {
        this.loader.hide();
        //this.toastr.error(response.Message, null, {
        //  enableHtml: true,
        //  timeOut : 5000
        //});
        this.testEmailError = response.Message;
      } else {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langSendingTestEmailError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langSendingTestEmailError'));
      throw error;
    }
  }

  public onOutboundSMTPServerFormSubmit() {
    this.updateSettings();
  }

  public onLoginFailureFormSubmit() {
    this.updateSettings();
  }

  public onLoginSuccessfulFormSubmit() {
    this.updateSettings();
  }

  public onChangeControlFormSubmit() {
    this.updateSettings();
  }

  public onDnsFormSubmit() {
    this.updateSettings();
  }

  public onCertificatesFormSubmit() {
    this.updateSettings();
  }

  public onAlertingCompanyStatusesFormSubmit() {
    this.updateSettings();
  }

  public onExpiringItemsFormSubmit() {
    this.updateSettings();
  }

  private async updateSettings() {
    try {
      if (this.isUseMicrosoft365 && this.outboundSmtpServerForm.value.selectedoffice365AuthSettings == 0) {
        this.toastr.error(this.translate.instant('langPleaseSelectMicrosoft365Application'),
          '', {
          enableHtml: true,
          timeOut: 5000,
        });
        return;
      }
      this.outboundEmailNotificationsError = false;
      if (this.outboundSmtpServerForm.value.enableOutboundSmtp && !this.outboundSmtpServerForm.value.otherFromEmailAddress) {
        this.outboundEmailNotificationsError = true;
        this.navigateToTab('tab-outboundSmtpServer');
        return;
      }
      else if (this.currentUser.CloudVersion && this.outboundSmtpServerForm.value.smtpServer === 'mail.it-portal.com' && (this.outboundSmtpServerForm.value.otherFromEmailAddress && !this.outboundSmtpServerForm.value.otherFromEmailAddress.includes('itportal.com')))
      {
        this.toastr.warning(this.translate.instant('langReliableEmail'),
          '', {
          enableHtml: true,
          timeOut: 5000,
        });
      }
      const data = {
        Data: {
          SMTPEnable: this.outboundSmtpServerForm.value.enableOutboundSmtp,
          SMTPUseSSL: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useSSL,
          SMTPUseTLS: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useTLS,
          SMTPAuthenticate: this.isUseMicrosoft365 ? false : this.outboundSmtpServerForm.value.useAuthentication,
          SMTPServer: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpServer,
          SMTPPort: this.isUseMicrosoft365 ? 0 : this.outboundSmtpServerForm.value.smtpPort,
          SMTPSendUsername: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpUserName,
          SMTPSendPassword: this.isUseMicrosoft365 ? '' : this.outboundSmtpServerForm.value.smtpPassword,
          ExpirationsEmail: this.outboundSmtpServerForm.value.expirationFromEmailAddress,
          SMTPFrom: this.outboundSmtpServerForm.value.otherFromEmailAddress,
          TestEmail: this.outboundSmtpServerForm.value.sendToEmailAddress,
          LoginFailureRecipient: this.loginFailureForm.value.loginFailureEmailAddress,
          LoginFailureFrequency: this.loginFailureForm.value.selectedLoginFailureFrequency,
          LoginSuccessRecipient: this.loginSuccessfulForm.value.loginSuccessfulEmailAddress,
          LoginSuccessFrequency: this.loginSuccessfulForm.value.selectedLoginSuccessfulFrequency,
          ExpiringDevices: this.expiringItemsForm.value.expiringDeviceEmailsTo,
          ExpiringDeviceFrequency: this.expiringItemsForm.value.selectedDeviceEmailsExpiration,
          ExpiringTopRightFrequency: this.expiringItemsForm.value.selectedUIExpiration,
          ExpiringAgreements: this.expiringItemsForm.value.expiringAgreementEmailsTo,
          ExpiringAgreementFrequency: this.expiringItemsForm.value.selectedAgreementEmailsExpiration,
          ExpiringAccounts: this.expiringItemsForm.value.expiringAccountEmailsTo,
          ExpiringAccountFrequency: this.expiringItemsForm.value.selectedAccountEmailsExpiration,
          ExpiringKBs: this.expiringItemsForm.value.expiringKBEmailsTo,
          ExpiringKBFrequency: this.expiringItemsForm.value.selectedKBEmailsExpiration,
          ExpiringConfigObjects: this.expiringItemsForm.value.expiringConfigurationEmailsTo,
          ExpiringConfigObjectFrequency: this.expiringItemsForm.value.selectedConfigurationEmailsExpiration,
          ExpiringIndividualNotifications: this.expiringItemsForm.value.sendIndividualEmailsForEachExpiringItem,
          ExpiringGroupNotifications: this.expiringItemsForm.value.sendCompanyTeamsEmailsForExpiringItem,
          EmailRecipient: this.changeControlForm.value.changeControlEmailAddress,
          Frequency: this.changeControlForm.value.selectedChangeControlFrequency,
          DNSRecipient: this.dnsForm.value.dnsEmailAddress,
          CertificatesRecipient: this.certificatesForm.value.certificatesEmailAddress,
          InactiveCompanyStatus: this.alertingCompanyStatusesForm.value.companyStatus,
          ExpiringDocuments: this.expiringItemsForm.value.expiringDocumentEmailsTo,
          ExpiringDocumentFrequency: this.expiringItemsForm.value.selectedDocumentEmailsExpiration,
          SMTPAuthSettingID: this.isUseMicrosoft365 ? this.outboundSmtpServerForm.value.selectedoffice365AuthSettings : '',
        }
      };
      
      const response = await this.service.updateSettings(data).toPromise();

      if (response.Success) {
        this.getSmtpNotifications();
        this.setLoginSettingData();
        this.toastr.success(response.Message);
      } else if (!response.Success) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langUpdatingSettingError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdatingSettingError'));
      throw error;
    }
  }

  setLoginSettingData() {
    var setting = GlobalConstants.settings;
    if (setting) {
      if (setting.ExpiringDeviceFrequency != this.expiringItemsForm.controls.selectedDeviceEmailsExpiration.value)
        setting.ExpiringDeviceFrequency = this.expiringItemsForm.controls.selectedDeviceEmailsExpiration.value

      else if (setting.ExpiringAgreementFrequency != this.expiringItemsForm.controls.selectedAgreementEmailsExpiration.value)
        setting.ExpiringAgreementFrequency = this.expiringItemsForm.controls.selectedAgreementEmailsExpiration.value

      else if (setting.ExpiringAccountFrequency != this.expiringItemsForm.controls.selectedAccountEmailsExpiration.value)
        setting.ExpiringAccountFrequency = this.expiringItemsForm.controls.selectedAccountEmailsExpiration.value

      else if (setting.ExpiringKBFrequency != this.expiringItemsForm.controls.selectedKBEmailsExpiration.value)
        setting.ExpiringKBFrequency = this.expiringItemsForm.controls.selectedKBEmailsExpiration.value

      else if (setting.ExpiringConfigObjectFrequency != this.expiringItemsForm.controls.selectedConfigurationEmailsExpiration.value)
        setting.ExpiringConfigObjectFrequency = this.expiringItemsForm.controls.selectedConfigurationEmailsExpiration.value

      else if (setting.ExpiringDocumentFrequency != this.expiringItemsForm.controls.selectedDocumentEmailsExpiration.value)
        setting.ExpiringDocumentFrequency = this.expiringItemsForm.controls.selectedDocumentEmailsExpiration.value


      GlobalConstants.settings = setting;
    }
  }

  allowSendTest() {
    if (this.isUseMicrosoft365) {
      return true;
    }
    else {
      if (!this.outboundSmtpServerForm.valid) {
        return true;
      }
    }

    return false;
  }

  fetchSMTPFrom(authSettingID) {
    this.smtpNotificationsModel.Tabs[0].SMTPAuthSettingID.Options[0].RadioOptions.forEach((item: any) => {
      if (item.AuthSettingID == authSettingID) {
        this.outboundSmtpServerForm.patchValue({
          expirationFromEmailAddress: item.SMTPUsername,
          otherFromEmailAddress: item.SMTPUsername
        });
      }
    })
  }

  onChangeAuthSetting(event) {
    var authSettingID = event.value;
    this.fetchSMTPFrom(authSettingID);
  }

  navigateToTab(tabId: string): void {
    try {
      // Remove 'active' class from all tab links
      const tabLinks = document.querySelectorAll('#tabs33 .nav-link');
      tabLinks.forEach((tab) => tab.classList.remove('active'));

      // Add 'active' class to the clicked tab link
      const targetLink = document.querySelector(`#tabs33 .nav-link[href="#${tabId}"]`);
      if (targetLink) {
        targetLink.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Hide all tab panes
      const tabPanes = document.querySelectorAll('.tab-content .tab-pane');
      tabPanes.forEach((pane) => {
        pane.classList.remove('active', 'show');
      });

      // Show the targeted tab pane
      const targetPane = document.getElementById(tabId);
      if (targetPane) {
        targetPane.classList.add('active', 'show');
      }
    } catch (error) {
      console.error(error);
    }
  }
}
