import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { concatMap } from 'rxjs/operators';
import { AddCredentialComponent } from '../../add-edit-credentials/add-edit-credentials.component';
import { AdditionalCredentialComponent } from '../../additional-credentials/additional-credentials.component';
import { ShareCredentialComponent } from '../../share-credentials/share-credentials.component';
import { Utilities } from '../../../services/utilities';
import { SharedService } from '../../shared.service';
import { throwError } from 'rxjs';
import { RenameCredentialTypeComponent } from '../../rename-credential-type/rename-credential-type.component';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { Helpers } from '../../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../components/loader/loader.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'credentials-tab',
  templateUrl: './credentials-tab.component.html',
  styleUrls: ['./credentials-tab.component.scss']
})
export class CredentialsTabComponent implements OnInit {
  @ViewChild('addEditCredentialModal', { static: true }) addEditCredentialModal: AddCredentialComponent;
  @ViewChild('additionalCredentials', { static: true }) additionalCredentials: AdditionalCredentialComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild('renameCredentialTypeModal', { static: true }) renameCredentialTypeModal: RenameCredentialTypeComponent;

  @Input() credentials: any;
  @Input() currentUser: any;
  @Input() itemType: string;
  @Input() itemId: any;
  @Input() clientId: any;
  @Input() credentialType: any[] = [];
  @Input() isActive: boolean;
  @Input() passwordAccess: boolean = false;
  @Input() response: any = {};

  @Output() refreshCredentials = new EventEmitter();

  credentialsAdd: any;
  errorhtml: string;
  isConfirmation: boolean;
  confirmationMessage: string;
  confirmationMessageHeader: string;
  confirmationId: string;
  confirmationType: string;
  isAddCredential: boolean;
  credentialsTypeError: boolean = false;
  credentialsUsernameError: boolean = false;
  newType: boolean = false;
  requestingCredentials: boolean = false;
  canEdit: boolean = true;

  constructor(
    private sharedService: SharedService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    private modals: ModalsService,
    private translate: TranslateService,
    private loader: LoaderService
  ) { }

  ngOnInit() {
    this.passwordAccess = Helpers.CheckPasswordAccess(this.response, this.currentUser);
  }

  ngAfterContentChecked() {
    //if (this.itemId && (this.clientId || this.itemType.toLowerCase() == "kb") && !this.credentials && this.requestingCredentials === false && this.isActive) {
    //  this.refreshCredentials.emit();
    //  this.requestingCredentials = true;
    //}
    this.passwordAccess = Helpers.CheckPasswordAccess(this.response, this.currentUser);
  }

  openCredential() {
    this.setCredentialAddModel();
    this.additionalCredentials.show(this.itemType, this.itemId, this.clientId, this.credentialType, this.credentialsAdd, this.credentials);
    this.errorhtml = '';
  }

  credentialTypeChange(event) {
    if (event.value) {
      this.newType = false;
      this.credentialsAdd.Type = event.value;
    } else {
      this.credentialsAdd.Type = '';
      this.newType = true;
    }
  }

  setCredentialAddModel(val?) {
    if (val) {
      this.credentials = val;
      var existings = this.credentialType.filter(col => col.label === val.NewCredentialTypeAdd.label);
      if (existings.length == 0)
        this.credentialType.push(val.NewCredentialTypeAdd);
    }

    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: this.itemType,
    };
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  editCredential(credentials) {
    credentials.accountID = this.itemId;
    credentials.clientID = this.clientId;
    credentials.typeDropdown = this.credentialType;
    credentials.CredentialSharing = this.credentials.CredentialSharing;
    this.addEditCredentialModal.show(credentials, false);
  }

  deleteCredential(credential) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete credential ?';
    this.confirmationMessageHeader = 'Delete Credential';
    this.confirmationId = credential.PasswordLocalID;
    this.confirmationType = 'Credential';
  }

  shareCredential(credential) {
    this.shareCredentialModal.show(this.clientId, this.itemId, this.itemType, credential);
  }

  closeCredential(value) {
    this.isAddCredential = !value;
    if (this.credentialsTypeError)
      this.credentialsTypeError = !this.credentialsTypeError;
    if (this.credentialsUsernameError)
      this.credentialsUsernameError = !this.credentialsUsernameError;
  }

  editCredentialConfirm(val) {
    this.refreshCredentials.emit();
  }

  confirmDeleteCredential(val: number) {
    if (val) {
      this.sharedService.deleteCredential(val).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            var findcredentialType = this.credentials.LocalCredentials.find(x => x.PasswordLocalID == val);
            this.credentialType = this.credentialType.filter(x => x.label != findcredentialType.Type);
            this.credentials.LocalCredentials = this.credentials.LocalCredentials.filter(x => x.PasswordLocalID != val);
            this.toastr.success(this.translate.instant('langCredentialsDeleteSuccess'));
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langCredentialsDeleteFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
    }
  }

  addCredential() {
    if (this.credentialsAdd.Type == '0') {
      this.credentialsTypeError = true;
      this.toastr.error(this.translate.instant('langPleaseSelectType'));
    } else if (this.credentialsAdd.Type && (this.credentialsAdd.Username == '' || this.credentialsAdd.Password == '')) {
      this.credentialsUsernameError = true;
      this.credentialsTypeError = false;
      this.toastr.error(this.translate.instant('langEnterUsernameAndPassword'));
    } else {
      this.credentialsAdd.ItemID = this.itemId;

      const data = {
        ItemType: this.itemType,
        ItemID: this.credentialsAdd.ItemID,
        Username: this.credentialsAdd.Username,
        Password: this.credentialsAdd.Password,
        Description: this.credentialsAdd.Description,
        Url: this.credentialsAdd.Url,
        Type: this.credentialsAdd.Type
      };

      this.sharedService.checkPassword(this.credentialsAdd.Password).pipe(
        concatMap((cp) => {
          if (cp && cp.Success === 'Success') {
            return this.sharedService.addCredential(data, this.clientId);
          } else {
            return throwError(cp);
          }
        })
      ).subscribe((response: any) => {
        if (response && response.Save === 'Success') {
          this.credentials.LocalCredentials.push({
            Description: this.credentialsAdd.Description,
            Password: this.credentialsAdd.Password,
            Type: this.credentialsAdd.Type,
            Url: this.credentialsAdd.Url,
            Username: this.credentialsAdd.Username,
            PasswordLocalID: response.NewID,
            credentialID: response.NewID,
            credentialType: 'LocalPassword'
          });
          if (this.credentials['LocalCredentials'].length > 10) {
            this.credentials.grouped = this.utilities.groupBy(this.credentials['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          this.closeCredential(true);
          this.newType = false;
          this.setCredentialAddModel();
          this.toastr.success(this.translate.instant('langCredentialsSavedSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        }
      }, error => {
        this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        throw error;
      });

    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  renameCredentialType(credential) {
    this.renameCredentialTypeModal.show(this.itemType, credential.Type);
  }

  onCredentialRenamed(event: { oldValue: string, newValue: string }) {
    this.refreshCredentials.next();
    this.renameCredentialTypeModal.close();
  }

  public showLocalCredentialsNotes(record) {
    this.modals.enqueue({
      title: "Notes",
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }, DefaultPriorities.LOCAL_CREDENTIALS_NOTES).subscribe();
  }

  generateOTP(item) {
    this.loader.show();
    this.sharedService.getAdditionalCredentialOTP(item.PasswordLocalID)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Success) {
            try {
              var message = response.Message;
              var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
              if (message.Error || message.ERROR)
                this.toastr.error(message.Error || message.ERROR);
              else {
                this.utilities.copyToClipboard(message.OTP);
                var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
                this.toastr.success(copyCodeMessage, null, {
                  enableHtml: true
                });
              }
            }
            catch (e) {
              console.error(e);
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
          else {
            var message = response.Message;
            if (message.Error || message.ERROR) {
              this.toastr.error(message.Error || message.ERROR);
            }
            else if (typeof response.Message === 'string') {
              this.toastr.error(response.Message);
            }
            else {
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
        }
      },
        (err) => {
          this.loader.hide();
          console.error(err);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      );
  }
  getRecoveryCode(credentials: any) {
    this.loader.show();
      this.sharedService.getAdditionalCredentialTwoFARecoveryCodes(credentials.PasswordLocalID).subscribe(response => {
        if (response) {
          if (response.Success) {
            Swal.fire({
              icon: 'info',
              title: this.translate.instant('lang2faRecoveryCodes'),
              html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
              confirmButtonText: 'Ok',
              showCancelButton: false,
            });
            this.loader.hide();
          }
          else {
            this.toastr.error(response.Message);
            this.loader.hide();
          }
        }
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
     
  }
}
