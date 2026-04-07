import { Component, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';
import { Utilities } from '../../services/utilities';
import { LoaderService } from '../../components/loader/loader.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'share-credentials',
  templateUrl: './share-credentials.template.html',
})

export class ShareCredentialComponent {
  router: Router;
  selectedContact: any = null;
  key: string;
  contacts: any[] = [];
  contactResult: any[] = [];
  clientId: number;
  accountId: number;
  loading: boolean = false;
  passwordId: number;
  type: string;
  shareCredentialExpiryPeriod: any = null;
  expirePeriod: string;
  description: string;
  canGenerateLink: boolean = false;
  selectedEmail: any = null;
  ShareNotes: boolean = false;
  @ViewChild('shareCredentialModal', { static: true }) public shareCredentialModal: ModalDirective;

  constructor(
    router: Router,
    protected sharedService: SharedService,
    private toastr: ToastrService,
    private utilities: Utilities,
    private loader: LoaderService,
    public translate: TranslateService
  ) {
    this.router = router;
  }

  show(clientId, accountId, type, credentials?) {
    //if (this.contacts.length > 0) {
    //  this.contactId = 0;
    //}
    this.selectedContact = null;
    this.canGenerateLink = false;
    this.ShareNotes = false;
    this.key = undefined;
    this.clientId = clientId;
    this.accountId = accountId;
    this.passwordId = credentials ? credentials.PasswordLocalID : '';
    this.type = type;
    //  this.contactCredential();
    this.getCredentialsExpiry();
    this.shareCredentialModal.show();
  }

  close() {
    this.shareCredentialModal.hide();
  }

  getCredentialsExpiry() {
    this.sharedService.getCredentialsExpiry().subscribe(response => {
      this.shareCredentialExpiryPeriod = response[0].ShareCredentialsExpiryPeriod;
      this.shareCredentialExpiryPeriod = [];
      response[0].ShareCredentialsExpiryPeriod.forEach((expiryPeriod: any) => {
        this.shareCredentialExpiryPeriod.push({
          label: expiryPeriod.FrequencyText,
          value: expiryPeriod.FrequencyValue.toString(),
        });
      });

      this.expirePeriod = this.shareCredentialExpiryPeriod[0].value;
    }, error => {
      this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    });
  }


  shareCredentials() {

    var contactRequired = true;
    if (this.canGenerateLink)
      contactRequired = false;

    if (contactRequired && (!this.selectedContact && !this.selectedEmail)) {
      this.toastr.error(this.translate.instant('langContactOrEmailRequired'));
      return;
    }
    if (this.selectedEmail && (!(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(this.selectedEmail)))) {
      this.toastr.error(this.translate.instant('langInvalidEmailAddress'));
      return;
    }
    this.loader.show();

    var contactId = "";
    if (this.selectedContact)
      contactId = this.selectedContact.id;
    this.sharedService.shareCredential(this.accountId, this.key, contactId, this.type, this.passwordId, this.expirePeriod, this.description, this.canGenerateLink, this.selectedEmail, this.ShareNotes).subscribe(async response => {
      if (response.Status == 'Success') {
        if (response.Link != '') {
          const result = await Swal.fire({
            icon: 'success',
            title: this.translate.instant('langLinkGenerated'),
            text: this.translate.instant('langCopyLink'),
            showCancelButton: false,
            showConfirmButton: true,
            backdrop: false,
            confirmButtonText: this.translate.instant('langCopy'),
          });
          if (result.isConfirmed) {
            this.utilities.copyToClipboard(response.Link);
            this.toastr.success(this.translate.instant('langKeyCopiedToClipboard'));
          }
        }
        else {
          this.toastr.success(this.translate.instant('langCredentialsSharedSuccess'));
          this.close();
        }
      } else {
        if (response.Error != '') {
          let error = response.Error + ' <br /><span>Click here to Copy</span>';
          this.toastr.error(error, "", { timeOut: 50000, tapToDismiss: false, enableHtml: true });

          setTimeout(() => {
            const that = this;
            if (document.querySelector(".toast-message")) {
              document.querySelector(".toast-message")['style']['cursor'] = "pointer";
              document.querySelector(".toast-message").addEventListener('click', () => {
                that.utilities.copyToClipboard(response.Error)
                that.toastr.success("Copied to clipboard")
              })
            }
          }, 500)

        } else
          this.toastr.error(this.translate.instant('langCredentialSharedFailed'));
      }
      this.loader.hide();
    }, error => {
      this.loader.hide();
    });
  }

  contactCredential() {
    this.loader.show();
    this.contacts = [];
    this.sharedService.credentialContact(this.clientId).subscribe(response => {
      if (response) {
        response.Dropdowns[0].Contacts.filter(x => {
          this.contacts.push({ label: x.Contact, value: x.ContactID });
        });
        this.selectedContact = null;
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  searchContacts(event): void {
    this.contactResult = [];
    this.contactResult = this.contacts.filter(c => c.label.startsWith(event.query));
  }

  onSearchSuggestionSelected(obj: any) {
    this.selectedContact = obj;
    this.selectedEmail = '';
  }

  onSearchByEmail(email: any) {
    this.selectedContact = null;
    this.selectedEmail = email;
}
}
