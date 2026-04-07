import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription, timer } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { KEYS } from '../../../../../services/keys';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { SearchResult } from '../../../../../shared/models/search-result.model';
import { SharedService } from '../../../../../shared/shared.service';
import { AddContactComponent } from '../add-edit-user-modal/add-contact/add-contact.component';
import { AddEditUserModal } from '../add-edit-user-modal/add-edit-user.component';
import { SaveUserModel } from '../models/save-user.model';
import { UsersService } from '../service/users.service';

@Component({
  selector: 'add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss']
})
export class AddUserComponent implements OnInit {
  @ViewChild('addEditUserModal', { static: true }) addEditUserModal: AddEditUserModal;
  @ViewChild('addContactModal', { static: true }) addContactModal: AddContactComponent;
  
  private actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: string;
  saveUserModel: SaveUserModel = {} as SaveUserModel;
  contactTitle: any;
  searchResult: any[];
  isSearchContact: boolean;
  hideDescription: boolean;
  username: string;
  password: string;
  enablePasswordSetup: boolean;
  passwordError: boolean;
  encryptionKeyError: boolean;
  inviteUser: boolean;
  contact: any;
  canAddCustomEncKey: boolean = false;

  constructor(
    private toastr: ToastrService,
    private usersService: UsersService,
    private sharedService: SharedService,
    public loader: LoaderService,
    protected storageManager: LocalStoreManager,
    private translate:TranslateService
  ) { }

  ngOnInit(): void {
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
    this.saveUserModel.CustomEncryptionKey = "";
    this.saveUserModel.ConfirmCustomEncryptionKey = "";

    var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    if (currentUser.hasOwnProperty("keyRequired")) {
      if (currentUser["keyRequired"] == true) {
        this.canAddCustomEncKey = true;
      }
    }
  }
  
  public delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  public checkUsername() {
    const data = {
      Data: {
        Username: this.saveUserModel.Username
      }
    };

    this.usersService.checkUsername(data).subscribe(response => {
      if (response.Status === false) this.toastr.error(response.Message);
      if (response.Status === true) this.toastr.success(response.Message);
    }, error => {
      this.toastr.error(this.translate.instant('langCheckingUsernameError'));
      throw error;
    });
  }

  addContact(isEdit: boolean) {
    this.addContactModal.show(isEdit);
  }

  public selectContact(searchResult: SearchResult): void {
    if (!this.saveUserModel) {
      this.saveUserModel = {} as SaveUserModel;
    }
    this.saveUserModel.ContactID = searchResult.id;
    this.contact = searchResult.name;
    this.isSearchContact = false;
    this.searchResult = [];
  }

  public async onSubmit(addMore?: boolean) {
    try {
      this.loader.show();

      if (this.saveUserModel.ContactID === '0') {
        this.toastr.error(this.translate.instant('langPleaseSelectContact'));
        return;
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
          Disabled: false,
          AccessLevel: 10,
          AccessLevelInt: 0,
          AccessLevelIntValue: 0,
          Inventory: true,
          Add: true,
          Edit: true,
          Delete: true,
          Desktop: false,
          PasswordAccess: false,
          ChromePasswordExtension: false,
          AllowConnectwiseControl: false,
          PasswordAdmin: false,
          Directory: false,
          Mobile: false,
          AccessAdmin: false,
          FormsAdmin: false,
          DashboardAdmin: false,
          ExtensionAutoFillCredentials: false,
          UserDisableAccounts: '',
          UserDisableAgreements: '',
          UserDisableConfigItems: '',
          UserDisableContacts: '',
          UserDisableDevices: '',
          UserDisableDocuments: '',
          UserDisableKBs: '',
          UserDisableSites: '',
          UserDisableLists: '',
          UserDisableWorkHistory: '',
          UserDisableFileRepositories: '',
          UserDisableForms: '',
          PortalAuth: this.saveUserModel.PortalAuth,
          '2FA': this.saveUserModel.TwoFactorAuth,
          AA: this.saveUserModel.AuthAnvil,
          GAuthRequired: this.saveUserModel.GAuthRequired,
          Radius: this.saveUserModel.Radius,
          SecurityGroups: [],
          SendInvitation: this.inviteUser,
          EnablePasswordSetup: this.enablePasswordSetup,
          CustomKey: this.saveUserModel.CustomEncryptionKey,
          CustomKey2: this.saveUserModel.ConfirmCustomEncryptionKey
        }
      };

      

      if (data.Data.EnablePasswordSetup) {
        data.Data.Password = ""
        data.Data.ConfirmPassword = ""
      }

      const response = await this.usersService.save(data).toPromise();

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
        }
        else if (response.Success === false) {
          if (response.Message && response.Message.includes('Password Length must be greater than equal to ')) {
            this.toastr.error(response.Message+' ' + this.translate.instant('langCustomizePasswordSetting'),
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
          } else {
            this.toastr.error(response.Message,
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
          }
        } else {
          this.toastr.success(this.translate.instant('langUserSaveSuccessfully'));
          this.reset();

          if (!addMore) {
            const datagrid = await this.getObjects().toPromise();
            if (datagrid) {
              const user = datagrid.find(u => u.username === data.Data.Username);
              if (user) {
                this.editUser(user);
              }
            }
            else {
              this.toastr.error(this.translate.instant('langUserRetrievingError'));
            }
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

  hideHelp() {

  }

  public search(searchKey: string): void {
    this.isSearchContact = true;
    this.sharedService.contactSearch(searchKey).subscribe(response => {
      if (response.length == 0) {
        this.toastr.error(this.translate.instant('langNoContactFound'));
      } else {
        this.searchResult = response;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langSearchContactError'));
      throw error;
    });
  }

  /**
   * Updates the contact dropdown (contact comes from add-contact modal)
   */
   updateContact(contact) {
    this.selectUser(contact, 1);
  }

  public selectUser(result, val) {
    this.contact = result.name;
    this.saveUserModel.ContactID = result.id;
  }

  onClickOutside(e) {
    this.searchResult = null;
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

  onChangeAllowSetupPassword() {
    if (this.enablePasswordSetup == true) {
      this.inviteUser = true;
    }
  }

  reset() {
    this.saveUserModel = new SaveUserModel();
  }

  editUser(user: any) {
    this.addEditUserModal.show(user);
  }

  getObjects() {     
    this.loader.show();
    return this.usersService.getUsers()
      .pipe(
        take(1),
        map((response) => {
          if (response) {
            return response.dataGrid;
          } else {
            return null;
          }
        })
      );
  }
}
