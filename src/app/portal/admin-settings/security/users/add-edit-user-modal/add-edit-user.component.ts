import { Component, OnInit, ViewEncapsulation, Output, EventEmitter, ViewChild, ChangeDetectorRef } from '@angular/core';
import { DataGrid } from '../models/users.model';
import { UsersService } from '../service/users.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UserModel, RadioOption, FluffyAccessLevelIntValue } from '../models/user.model';
import { SaveUserModel } from '../models/save-user.model';
import { CheckboxModel } from '../models/checkbox.model';
import { ToastrService } from 'ngx-toastr';
import { AddContactComponent } from './add-contact/add-contact.component';
import { timer, Subscription } from 'rxjs';
import { Utilities } from '../../../../../services/utilities';
import { SharedService } from '../../../../../shared/shared.service';
import { SearchResult } from '../../../../../shared/models/search-result.model';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../../components/loader/loader.service';
import Swal from 'sweetalert2';
import { DateFormatService } from '../../../../../services/date-format.service';


@Component({
  selector: 'add-edit-user',
  templateUrl: './add-edit-user.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditUserModal implements OnInit {
  private _actionsByElement = new Map<HTMLElement, Subscription>();
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditUserModal', { static: true }) public addEditUserModal: ModalDirective;
  @ViewChild('addContactModal', { static: true }) addContactModal: AddContactComponent;
    isAdd: boolean;

  /**
   * Incoming data from the list view.
   */
  userValue: DataGrid;

  /**
   * Incoming data from the API.
   */
  user: UserModel;

  /**
   * Use this object to add/edit a user.
   */
  saveUserModel: SaveUserModel;

  // Errors
  passwordError: boolean;
  encryptionKeyError: boolean;


  // Access Tab
  // accessTypeList: any[] = []; // Access dropdown
  // companyList: any[] = []; // Company dropdown

  accessLevelList: any[] = []; // Access Level dropdown
  selectedAccessLevel: RadioOption;

  accessLevelIntList: any[] = []; // If the user is a restricted one
  selectedAccessLevelInt: RadioOption;


  thirdLevelList: any[] = [];
  selectedThirdLevel: string;
  permissionList: any[] = []; // Permissions checkboxes
  disableAccessList: CheckboxModel[] = []; // Disable access checkboxes
  disableAccessFirstList: any[] = [];
  disableAccessSecondList: any[] = [];
  disableAccessThirdList: any[] = [];
  disabled: boolean;
  userDisabled: boolean;
  public portalDocumentationCheckbox: any;


  displayMFAError: boolean;
  countOfEnabledMFA: number;

  isAuthAnvil: boolean = false;
  enablePasswordSetup: boolean = false;
  inviteUser: boolean = false;
  currentUser: any;
  public contactTitle: string;
  public isSearchContact: boolean = false;
  public searchResult: SearchResult[] = [];
  public errorForSelectedAccessLevel: boolean = false;
  DuoAuthSettingList: any[] = [];
  YubiKeyAuthSettingList: any[] = [];
  paginationObject: any = 0;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  constructor(
    private service: UsersService,
    private toastr: ToastrService,
    private _utilities: Utilities,
    private _sharedService: SharedService,
    private translate: TranslateService,
    private loader: LoaderService,
    private _dateFormatService: DateFormatService
  ) {
    this.saveUserModel = new SaveUserModel();
    this.saveUserModel.UserID = 0;
    this.saveUserModel.Username = '';
    this.saveUserModel.ContactID = '0';
    this.saveUserModel.Password = '';
    this.saveUserModel.ConfirmPassword = '';
    this.saveUserModel.ResetPassword = false;
    this.saveUserModel.ClearPassword = false;
    this.saveUserModel.Disabled = false;
    this.saveUserModel.AccessLevel = 0;
    this.saveUserModel.PortalAuth = false;
    this.saveUserModel.TwoFactorAuth = false;
    this.saveUserModel.AuthAnvil = false;
    this.saveUserModel.GAuthRequired = false;
    this.saveUserModel.Radius = false;
    this.saveUserModel.EnablePasswordExpiration = false;
    //this.saveUserModel.PasswordAccessRule = true;
  }

  ngOnInit() {
    this.enablePasswordSetup = false;
    this.getDateTimeFormat();
  }

  public show(userRow?: DataGrid, paginationObject?): void {
    this.reset();
    const current_user = localStorage.getItem('current_user') ? JSON.parse(localStorage.getItem('current_user')) : '';
    if (current_user) {
      this.isAuthAnvil = current_user['AA']
    }
    this.isAdd = userRow === null ? true : false;
    this.userValue = this.isAdd === true ? null : userRow;
    const userId = this.isAdd === true ? 0 : this.userValue.UserID;
    this.paginationObject = paginationObject;
    this.getUser(userId);
    this.currentUser = current_user;
  }

  private reset() {
    this.isAdd = false;
    this.userValue = null;
    this.user = null;
    this.saveUserModel = new SaveUserModel();

    this.accessLevelList = [];
    this.selectedAccessLevel = {
      Value: '',
      Text: '',
      Selected: false
    };

    this.accessLevelIntList = [];
    this.selectedAccessLevelInt = {
      Value: '',
      Text: '',
      Selected: false
    };

    this.thirdLevelList = [];
    this.selectedThirdLevel = '';

    this.permissionList = [];
    this.disableAccessList = [];

    this.displayMFAError = false;
    this.countOfEnabledMFA = 0;

    this.isSearchContact = false;
    this.searchResult = [];
  }

  private async getUser(userId: number) {
    try {
      this.loader.show();

      const userResponse = await this.service.getSingleUser(userId).toPromise();

      if (userResponse.LimitedLicense === true) {
        this.toastr.error(userResponse.Error, null, { enableHtml: true, timeOut: 5000 });
        return;
      } else {
        this.user = userResponse;

        // Set up the initially displayed tab
        const tabIdentifierList = ['#tab-General', '#tab-Access', '#tab-MFA', '#tab-SecurityGroups'];
        tabIdentifierList.forEach(identifier => {
          const tabLink = document.querySelector(`[href='${identifier}']`);
          const tab = document.querySelector(identifier);
          if (identifier === '#tab-General') {
            tabLink.className = 'nav-link active';
            tab.className = 'tab-pane show active';
          } else {
            tabLink.className = 'nav-link';
            tab.className = 'tab-pane show';
          }

        });

        this.contactTitle = this.user.Tabs[0].Contact.FullName;

        // First level
        this.accessLevelList.push({
          label: 'Select Access Type',
          value: 'Select Access Type',
          Selected:true
        });
        this.selectedAccessLevel = this.accessLevelList[0];
        this.selectedAccessLevel.Value = this.accessLevelList[0].value.toString();
        this.user.Tabs[1].Sections[0].Dropdowns[0].AccessLevels.forEach((accessLevel: RadioOption) => {
          this.accessLevelList.push({
            label: accessLevel.Text,
            value: accessLevel.Value.toString()
          });
          if (userId != 0 && accessLevel.Selected) {
            this.selectedAccessLevel = accessLevel;
            this.selectedAccessLevel.Value = accessLevel.Value.toString()
          } 
        });
       
        // Second level
        this.user.Tabs[1].Sections[0].Dropdowns[1].AccessLevelInts.forEach((accessLevelInt: RadioOption) => {
          this.accessLevelIntList.push({
            label: accessLevelInt.Text,
            value: accessLevelInt.Value.toString()
          });

          if (accessLevelInt.Selected) {
            this.selectedAccessLevelInt = accessLevelInt;
            this.selectedAccessLevelInt.Value = accessLevelInt.Value.toString();
          }
        });

        // Third level
        for (let i = 0; i < this.user.Tabs[1].Sections[0].Dropdowns[2].AccessLevelIntValues.length; i++) {
          const element = this.user.Tabs[1].Sections[0].Dropdowns[2].AccessLevelIntValues[i];

          const ngDropdownList = [];
          let selectedItem: string = '';

          //element.Dropdowns[0].AccessLevelIntValuesJson = JSON.parse(element.Dropdowns[0].AccessLevelIntValues);

          element.Dropdowns[0].AccessLevelIntValues.forEach((item: FluffyAccessLevelIntValue) => {
            const keys = Object.keys(item);
            ngDropdownList.push({
              label: item[keys[1]],
              value: item[keys[0]].toString()
            });

            if (item.Selected) {
              selectedItem = item[keys[0]].toString();
            }
          });

          this.thirdLevelList.push({
            value: element.Value.toString(),
            dropdown: ngDropdownList
          });

          if (selectedItem) {
            this.selectedThirdLevel = selectedItem;
          }

        }

        // Get the Permissions checkboxes
        const originalPermissionList = Object.values(this.user.Tabs[1].Sections[1]);
        this.portalDocumentationCheckbox = originalPermissionList.find(item => item.Name === 'Inventory');

        if (this.isAdd === true)
          this.portalDocumentationCheckbox.Value = true;

        let i, j, temparray;
        const chunk = 5;

        if (originalPermissionList && originalPermissionList.length >= 12)
          [originalPermissionList[10], originalPermissionList[11]] = [originalPermissionList[11], originalPermissionList[10]];

        for (i = 1, j = originalPermissionList.length; i < j; i += chunk) {
          temparray = originalPermissionList.slice(i, i + chunk);
          this.permissionList.push(temparray);
        }

        // Get the Disable access checkboxes
        const originalDisableAccessList = Object.values(this.user.Tabs[1].Sections[2]);
        for (let i = 1; i < originalDisableAccessList.length; i++) {
          this.disableAccessList.push(
            {
              Name: originalDisableAccessList[i].Name,
              Value: originalDisableAccessList[i].Value,
              Text: originalDisableAccessList[i].Text,
              Note: originalDisableAccessList[i].Note
            });
        }

        if (this.disableAccessList && this.disableAccessList.length>0) {
          this.disableAccessList.sort((a, b) => {
            if (!a.Text) return 1;
            if (!b.Text) return -1;
            return a.Text.localeCompare(b.Text);
          });

          const third = Math.ceil(this.disableAccessList.length / 3);
          this.disableAccessFirstList = this.disableAccessList.slice(0, third);
          this.disableAccessSecondList = this.disableAccessList.slice(third, 2 * third);
          this.disableAccessThirdList = this.disableAccessList.slice(2 * third);
        }

        this.saveUserModel.UserID = !this.isAdd ? this.userValue.UserID : 0;
        this.saveUserModel.ContactID = !this.isAdd ? this.user.Tabs[0].Contact.ContactID ? this.user.Tabs[0].Contact.ContactID : '0' : '0';
        this.saveUserModel.Username = !this.isAdd ? this.userValue.username : '';
        this.saveUserModel.ResetPassword = this.user.Tabs[0].ResetPassword.Value;
        this.saveUserModel.ClearPassword = this.user.Tabs[0].ClearExistingPassword.Value !== undefined
          ? this.user.Tabs[0].ClearExistingPassword.Value
          : false;
        this.saveUserModel.EnablePasswordExpiration = this.user.Tabs[0].EnablePasswordExpiration.Value === 1
          ? true
          : false;
        if (!this.isAdd) {
          this.saveUserModel.ExpireDate = userResponse.Tabs[0]?.ExpireDate?.Text
            ? new Date(userResponse.Tabs[0].ExpireDate.Text)
            : null;
        } else {
          this.saveUserModel.ExpireDate = null;
        }
        //this.saveUserModel.PasswordAccessRule = this.user.Tabs[0].PasswordAccessRule !== undefined
        //  ? this.user.Tabs[0].PasswordAccessRule.Value
        //  : false;

        this.saveUserModel.Disabled = userResponse.Tabs[1].Sections[0].Disabled.Value;
        this.saveUserModel.PortalAuth = this.user.Tabs[2].Sections[0].PortalAuth.Value;
        this.saveUserModel.TwoFactorAuth = this.user.Tabs[2].Sections[0]['_2FA'].Value;
        this.saveUserModel.AuthAnvil = this.user.Tabs[2].Sections[1].AuthAnvil.Value;
        this.saveUserModel.GAuthRequired = this.user.Tabs[2].Sections[1].GAuthRequired.Value;
        this.saveUserModel.Radius = this.user.Tabs[2].Sections[1].Radius.Value;

        this.saveUserModel.DuoAuthRequired = this.user.Tabs[2].Sections[1].DuoAuthRequired.Value;

        this.saveUserModel.YubiKeyAuthRequired = this.user.Tabs[2].Sections[1].YubiKeyAuthRequired.Value;

        this.saveUserModel.Password = "";
        this.saveUserModel.ConfirmPassword = "";

        if (userId == 0)
           this.onChangeAccessList();

        this.userDisabled = this.saveUserModel.Disabled;

        this.DuoAuthSettingList = [];

        this.DuoAuthSettingList.push({
          label: "Select Duo Auth Account",
          value: "0"
        });

        this.user.Tabs[2].Sections[1].DuoAuthSettings.forEach((item:any) => {
          this.DuoAuthSettingList.push({
            label: item.Name,
            value: item.DuoAuthSettingID.toString()
          });
        });

        this.saveUserModel.DuoAuthSettingID = !this.isAdd ? this.user.Tabs[2].Sections[1].DuoAuthSettingID ? this.user.Tabs[2].Sections[1].DuoAuthSettingID : '0' : '0';

        this.saveUserModel.DuoAuthSettingID = this.saveUserModel.DuoAuthSettingID.toString();


        this.YubiKeyAuthSettingList = [];

        this.YubiKeyAuthSettingList.push({
          label: "Select YubiKey Auth Account",
          value: "0"
        });

        this.user.Tabs[2].Sections[1].YubiKeyAuthSettings.forEach((item: any) => {
          this.YubiKeyAuthSettingList.push({
            label: item.Name,
            value: item.YubiKeyAuthSettingID.toString()
          });
        });

        this.saveUserModel.YubiKeyAuthSettingID = !this.isAdd ? this.user.Tabs[2].Sections[1].YubiKeyAuthSettingID ? this.user.Tabs[2].Sections[1].YubiKeyAuthSettingID : '0' : '0';

        this.saveUserModel.YubiKeyAuthSettingID = this.saveUserModel.YubiKeyAuthSettingID.toString();

        this.addEditUserModal.show();
      }
    } catch (error) {
      console.log(error)
      this.toastr.error(this.translate.instant('langGettingUserError'));
      throw error;
    } finally {
      this.loader.hide();
    }

  }

  public onOptionClick(disabled: boolean) {
    if (disabled) {
      event.stopPropagation();
    }
  }

  public close() {
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditUserModal.hide();
  }

  public async onSubmit(closeModal?: boolean) {
    try {
      if (this.selectedAccessLevel.Value == 'Select Access Type') {
        this.toastr.error(this.translate.instant('langerrorForSelectedAccessLevel'));
        return;
      }

      this.loader.show();

      if (this.saveUserModel.ContactID === '0') {
        this.toastr.error(this.translate.instant('langPleaseSelectContact'));
        return;
      }

      if (this.countOfEnabledMFA > 1) {
        this.toastr.error(this.translate.instant('langChooseOneFormMFA'));
        return;
      }

      if (this.saveUserModel.DuoAuthRequired) {
        
        if (this.DuoAuthSettingList.length == 2)
          this.saveUserModel.DuoAuthSettingID = this.DuoAuthSettingList[1].value;

        if (this.saveUserModel.DuoAuthSettingID == "0" || this.saveUserModel.DuoAuthSettingID == "" || this.saveUserModel.DuoAuthSettingID == null) {
          this.toastr.error(this.translate.instant('langSelectDuoAuthAccount'));
          return;
        }
      }

      if (this.saveUserModel.YubiKeyAuthRequired) {

        if (this.YubiKeyAuthSettingList.length == 2)
          this.saveUserModel.YubiKeyAuthSettingID = this.YubiKeyAuthSettingList[1].value;

        if (this.saveUserModel.YubiKeyAuthSettingID == "0" || this.saveUserModel.YubiKeyAuthSettingID == "" || this.saveUserModel.YubiKeyAuthSettingID == null) {
          this.toastr.error(this.translate.instant('langSelectYubiKeyAuthAccount'));
          return;
        }
      }

      var accessLevel = this.selectedAccessLevel.Value;
      if (accessLevel == "-100" && this.permissionList[0].find(obj => obj.Name === 'Inventory').Value == false) {
        accessLevel = "100";
      } else if (accessLevel == "-1" && this.permissionList[0].find(obj => obj.Name === 'Inventory').Value == false) {
        accessLevel = "0";
        this.permissionList.forEach((obj) => {
          obj.forEach((item) => {
            if (item.Name == 'ExtensionAutoFillCredentials' || item.Name == 'Mobile' || item.Name == 'ChromePasswordExtension')
              return;
            else
              item.Value = false;
          })
        });
         }
      const data = {
        Data: {
          UserID: this.saveUserModel.UserID,
          ContactID: Number(this.saveUserModel.ContactID),
          Username: this.saveUserModel.Username,
          Password: this.saveUserModel.Password,
          AuthAnvil: this.saveUserModel.AuthAnvil,
          ConfirmPassword: this.saveUserModel.ConfirmPassword,
          ResetPassword: this.saveUserModel.ResetPassword,
          ClearPassword: this.saveUserModel.ClearPassword,
          PWExpire: this.saveUserModel.EnablePasswordExpiration,
          Disabled: this.userDisabled,
          AccessLevel: accessLevel,
          AccessLevelInt: this.selectedAccessLevelInt.Value,
          AccessLevelIntValue: this.selectedThirdLevel,
          Inventory: this.permissionList[0].find(obj => obj.Name === 'Inventory').Value,
          Add: this.permissionList[0].find(obj => obj.Name === 'Add').Value,
          Edit: this.permissionList[0].find(obj => obj.Name === 'Edit').Value,
          Delete: this.permissionList[0].find(obj => obj.Name === 'Delete').Value,
          Desktop: this.permissionList[1].find(obj => obj.Name === 'Desktop').Value,
          PasswordAccess: this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').Value,
          ChromePasswordExtension: this.permissionList[1].find(obj => obj.Name === 'ChromePasswordExtension').Value,
          AllowConnectwiseControl: this.permissionList[2].find(obj => obj.Name === 'AllowConnectwiseControl').Value,
          PasswordAdmin: this.permissionList[1].find(obj => obj.Name === 'PasswordAdmin').Value,
          Directory: this.permissionList[2].find(obj => obj.Name === 'Directory').Value,
          Mobile: this.permissionList[2].find(obj => obj.Name === 'Mobile').Value,
          AccessAdmin: this.permissionList[2].find(obj => obj.Name === 'AccessAdmin').Value,
          FormsAdmin: this.permissionList[2].find(obj => obj.Name === 'FormsAdmin').Value,
          ReportAdmin: this.permissionList[3].find(obj => obj.Name === 'ReportAdmin').Value,
          DashboardAdmin: this.permissionList[0].find(obj => obj.Name === 'DashboardAdmin').Value,
          KBAdmin: this.permissionList[3].find(obj => obj.Name === 'KBAdmin').Value,
          ExtensionAutoFillCredentials: this.permissionList[1].find(obj => obj.Name === 'ExtensionAutoFillCredentials').Value,
          UserDisableAccounts: this.disableAccessList.find(obj => obj.Name === 'UserDisableAccounts').Value,
          UserDisableAgreements: this.disableAccessList.find(obj => obj.Name === 'UserDisableAgreements').Value,
          UserDisableConfigItems: this.disableAccessList.find(obj => obj.Name === 'UserDisableConfigItems').Value,
          UserDisableContacts: this.disableAccessList.find(obj => obj.Name === 'UserDisableContacts').Value,
          UserDisableDevices: this.disableAccessList.find(obj => obj.Name === 'UserDisableDevices').Value,
          UserDisableDocuments: this.disableAccessList.find(obj => obj.Name === 'UserDisableDocuments').Value,
          UserDisableKBs: this.disableAccessList.find(obj => obj.Name === 'UserDisableKBs').Value,
          UserDisableSites: this.disableAccessList.find(obj => obj.Name === 'UserDisableSites').Value,
          UserDisableLists: this.disableAccessList.find(obj => obj.Name === 'UserDisableLists').Value,
          UserDisableWorkHistory: this.disableAccessList.find(obj => obj.Name === 'UserDisableWorkHistory').Value,
          UserDisableFileRepositories: this.disableAccessList.find(obj => obj.Name === 'UserDisableFileRepositories').Value,
          UserDisableForms: this.disableAccessList.find(obj => obj.Name === 'UserDisableForms').Value,
          PortalAuth: this.saveUserModel.PortalAuth,
          '_2FA': this.saveUserModel.TwoFactorAuth,
          AA: this.saveUserModel.AuthAnvil,
          GAuthRequired: this.saveUserModel.GAuthRequired,
          Radius: this.saveUserModel.Radius,
          SecurityGroups: this.getSelectedSecurityGroups(),
          SendInvitation: this.inviteUser,
          EnablePasswordSetup: this.enablePasswordSetup,
          CustomKey: this.saveUserModel.CustomEncryptionKey,
          CustomKey2: this.saveUserModel.ConfirmCustomEncryptionKey,
          DuoAuthRequired: this.saveUserModel.DuoAuthRequired,
          DuoAuthSettingID: this.saveUserModel.DuoAuthSettingID,
          YubiKeyAuthRequired: this.saveUserModel.YubiKeyAuthRequired,
          YubiKeyAuthSettingID: this.saveUserModel.YubiKeyAuthSettingID,
          ExpireDate: this.saveUserModel.ExpireDate ? this._sharedService.convertDate(this.saveUserModel.ExpireDate) : null
        }
      };

      if (data.Data.EnablePasswordSetup) {
        data.Data.Password = ""
        data.Data.ConfirmPassword = ""
      }

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Error) {
          {
            if (this.saveUserModel.UserID == 0) {
              this.toastr.show(response.Error,
                'Add user', {
                enableHtml: true,
                closeButton: true,
                timeOut: 10000,
                positionClass: "toast-bottom-full-width",
              });
            }
            else {
              this.toastr.show(response.Error,
                'Edit user', {
                enableHtml: true,
                closeButton: true,
                timeOut: 10000,
                positionClass: "toast-bottom-full-width",
              });
            }
          }

          if (closeModal) {
            this._emitter.emit();
            this.close();
          }
        }
        else if (response.Success === false) {
          if (response.Message && response.Message.includes('Password Length must be greater than equal to '))
          {
            this.toastr.error(response.Message + ' ' + this.translate.instant('langCustomizePasswordSetting'),
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
          }else {
            this.toastr.error(response.Message,
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
          }
        } else {
          this.toastr.success(this.translate.instant('langUserSaveSuccessfully'));
          this.saveUserModel.UserID = response.UserID;
          if (closeModal) {
            this._emitter.emit();
            this.close();
          }
        }
      } else {
        this.toastr.error(this.translate.instant('langSavingUserError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingUserError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private getSelectedSecurityGroups(): any[] {
    const result = [];
    this.user.Tabs[3].SecurityGroups.forEach(group => {
      if (group.Selected === true) {
        result.push({
          GroupID: group.GroupID
        });
      }
    });

    return result;
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  public selectUser(result, val) {
    this.contactTitle = result.name;
    this.saveUserModel.ContactID = result.id;
  }

  public onPasswordChange() {
    if (this.saveUserModel.Password !== this.saveUserModel.ConfirmPassword) {
      this.passwordError = true;
    } else {
      this.passwordError = false;
    }
  }

  public onEncryptionKeyChange() {
    if (this.saveUserModel.CustomEncryptionKey !== this.saveUserModel.ConfirmCustomEncryptionKey) {
      this.encryptionKeyError = true;
    } else {
      this.encryptionKeyError = false;
    }
  }

  addContact(isEdit: boolean) {
    this.addContactModal.show(isEdit);
  }

  /**
   * Updates the contact dropdown (contact comes from add-contact modal)
   */
  updateContact(contact) {
    this.selectUser(contact, 1);
  }

  public async ResetMFA(name: string) {
    try {

      const data = {
        Data: {
          UserID: this.userValue.UserID,
          Type: this.getTypeToResetMFA(name)
        }
      };

      const reset2FAResponse = await this.service.ResetMFA(data).toPromise();
      if (reset2FAResponse.Status === true) {
        this.toastr.success(reset2FAResponse.Message);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langResettingError'));
      throw error;
    }

  }

  private getTypeToResetMFA(name: string): string {
    switch (name) {
      case 'PortalAuth':
        return 'PortalAuth';

      case 'GAuthRequired':
        return 'GoogleAuth';

      default:
        return '';
    }
  }

  public onSecondLevelChange(): void {
    this.selectedThirdLevel = '';
  }

  public onMFAChange(): void {
    this.countOfEnabledMFA = 0;

    if (this.saveUserModel.PortalAuth == true) {
      this.countOfEnabledMFA++;
    }

    if (this.saveUserModel.TwoFactorAuth == true) {
      this.countOfEnabledMFA++;
    }

    if (this.saveUserModel.GAuthRequired == true) {
      this.countOfEnabledMFA++;
    }

    if (this.saveUserModel.DuoAuthRequired == true) {
      if (this.user.Tabs[2].Sections[1].DuoAuthSettings.length == 0) {
        var self = this;
        Swal.fire({
          icon: 'warning',
          title: "Warning",
          html: "Duo is not configured.  Please go to admin settings > integrations > authentication > duo to configure"
        }).then(function () {
          self.saveUserModel.DuoAuthRequired = false;
        });

        return;
      }

      this.countOfEnabledMFA++;
    }

    if (this.saveUserModel.YubiKeyAuthRequired == true) {
      if (this.user.Tabs[2].Sections[1].YubiKeyAuthSettings.length == 0) {
        var self = this;
        Swal.fire({
          icon: 'warning',
          title: "Warning",
          html: "YubiKey is not configured.  Please go to admin settings > integrations > authentication > yubikey to configure"
        }).then(function () {
          self.saveUserModel.YubiKeyAuthRequired = false;
        });

        return;
      }

      this.countOfEnabledMFA++;
    }

    if (this.saveUserModel.Radius == true) {
      this.countOfEnabledMFA++;
    }

    if (this.countOfEnabledMFA > 1) {
      this.displayMFAError = true;
    } else {
      this.displayMFAError = false;
    }
  }

  public updateEnablePasswordExpiration(value: string) {
    if (value === '1') {
      this.saveUserModel.EnablePasswordExpiration = true;
    } else {
      this.saveUserModel.EnablePasswordExpiration = false;
    }
  }

  public delayAction(element: HTMLElement, cb: Function, args: any) {
    if (this.addEditUserModal.isShown && !this._utilities.isNullOrWhiteSpace(this.contactTitle)) {
      let action = this._actionsByElement.get(element);
      if (action) {
        action.unsubscribe();
      }

      action = timer(500).subscribe(() => cb.apply(this, args));
      this._actionsByElement.set(element, action);
    }
  }

  public checkUsername() {
    const data = {
      Data: {
        Username: this.saveUserModel.Username
      }
    };

    this.service.checkUsername(data).subscribe(response => {
      if (response.Status === false) this.toastr.error(response.Message);
      if (response.Status === true) this.toastr.success(response.Message);
    }, error => {
      this.toastr.error(this.translate.instant('langCheckingUsernameError'));
      throw error;
    });
  }

  onChangeAllowSetupPassword() {
    if (this.enablePasswordSetup == true) {
      this.inviteUser = true;
    }
  }

  onChangeAccessList() {
    this.errorForSelectedAccessLevel = false;
    if (this.selectedAccessLevel.Value == "100") {
      //this.permissionList[1].find(obj => obj.Name === 'ChromePasswordExtension').disable = true;
      //this.permissionList[1].find(obj => obj.Name === 'AllowConnectwiseControl').disable = true;
      this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').disable = false;
      this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Add').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Add').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Edit').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Edit').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Delete').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Delete').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').Value = true;
    }
    else if (this.selectedAccessLevel.Value == "-1") {
      this.permissionList[0].find(obj => obj.Name === 'Inventory').Value = false;
    }
    else if (this.selectedAccessLevel.Value == "-100") {
      this.permissionList[0].find(obj => obj.Name === 'Add').disable = true;
      this.permissionList[0].find(obj => obj.Name === 'Edit').disable = true;
      this.permissionList[0].find(obj => obj.Name === 'Delete').disable = true;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').disable = true;
      this.permissionList[0].find(obj => obj.Name === 'Add').Value = false;
      this.permissionList[0].find(obj => obj.Name === 'Edit').Value = false;
      this.permissionList[0].find(obj => obj.Name === 'Delete').Value = false;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').Value = false;
      this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').disable = false;
      this.permissionList.forEach(innerArray => {
        innerArray.forEach(obj => obj.Value = false);
      });
    }

    else if (this.selectedAccessLevel.Value == "10") {
      this.permissionList[0].find(obj => obj.Name === 'Inventory').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Add').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Edit').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Delete').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Add').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Edit').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Delete').Value = true;
      this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').Value = false;
    }

    else if (this.selectedAccessLevel.Value == "1") {
      this.permissionList[0].find(obj => obj.Name === 'Inventory').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Inventory').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Add').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Edit').Value = true;
      this.permissionList[0].find(obj => obj.Name === 'Delete').Value = true;
    }

    else {
      this.permissionList[1].find(obj => obj.Name === 'ChromePasswordExtension').disable = false;
      this.permissionList[2].find(obj => obj.Name === 'AllowConnectwiseControl').disable = false;
      this.permissionList[1].find(obj => obj.Name === 'PasswordAccess').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Add').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Edit').disable = false;
      this.permissionList[0].find(obj => obj.Name === 'Delete').disable = false;
    }
  }

  isHidden(item): boolean {
    return this.selectedAccessLevel.Value == "-1" && (item.Name === "Inventory" || item.Name === "Delete" || item.Name === "Edit" || item.Name === "Add" || item.Name === "PasswordAccess" || item.Name === "DashboardAdmin" || item.Name === "Desktop"
      || item.Name === "PasswordAccess" || item.Name === "PasswordAdmin"  || item.Name === "AllowConnectwiseControl" || item.Name === "Directory"
      || item.Name === "AccessAdmin" || item.Name === "FormsAdmin" || item.Name === "ReportAdmin" || item.Name === "KBAdmin");
  }

  isHiddenMain(index):boolean {
  return this.selectedAccessLevel.Value == "-1" && index==0;
}

  onChangeUserDisable($event) {
    if ($event.checked)
      this.userDisabled = false;
    else
      this.userDisabled = true;
  }

  isAddEditDeletePermissionSelected() {
    if (this.permissionList[0].find(obj => obj.Name === 'Add').Value
      || this.permissionList[0].find(obj => obj.Name === 'Edit').Value
      || this.permissionList[0].find(obj => obj.Name === 'Delete').Value)
      return true;
    else
      return false;
  }

  public search(searchKey: string): void {
    this.isSearchContact = true;
    if (searchKey == "")
      this.searchResult = [];
    else {
      this._sharedService.contactSearch(searchKey, true).subscribe(response => {
        if (response.length == 0) {
          this.toastr.error(this.translate.instant('langNoContactFound'));
          this.searchResult = [];
        } else {
          this.searchResult = response;
        }
      }, error => {
        this.toastr.error(this.translate.instant('langSearchContactError'));
        throw error;
      });
    }
  }

  public selectContact(searchResult: SearchResult): void {
    this.saveUserModel.ContactID = searchResult.id;
    this.contactTitle = searchResult.name;
    this.isSearchContact = false;
    this.searchResult = [];
  }

  public onPermissionChange(event, item) {
    if (this.currentUser.PasswordAdmin === false && item.Name === 'PasswordAdmin' && item.Value === true) {
      this.toastr.error(this.translate.instant('langAskPasswordAdminForPermission'));
      item.Value = false;
      this.permissionList = this.permissionList.map(list => list.map(p => p.Name === 'PasswordAdmin' ? item : p));
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }
}
