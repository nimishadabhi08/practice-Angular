import { Component, OnInit, ViewEncapsulation, ViewChild, ElementRef } from '@angular/core';
import { AuthenticationService } from './service/authentication.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationModel, DomainElement } from './models/response/authentication.model';
import { UntypedFormBuilder, UntypedFormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { EditSamlModal } from './edit-saml/edit-saml.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Utilities } from '../../../../services/utilities';
import { AppConfig } from '../../../../app.config';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-authentication',
  templateUrl: './authentication.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AuthenticationComponent implements OnInit {
  @ViewChild('editSAMLModal', { static: true }) editSAMLModal: EditSamlModal;
  
  authenticationModel: AuthenticationModel;

  addInputIsOpen: boolean;

  SAMLForm: UntypedFormGroup;



  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  rootURL: string = '';
  errorMessage: string = "";
  get domainName(): AbstractControl  { return this.SAMLForm.get('domainName'); }

  constructor(
    private service: AuthenticationService,
    private router: Router,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
    private translate: TranslateService,
    protected utilities: Utilities,
    private _config: AppConfig,
    private sharedService : SharedService
  ) {
    this.SAMLForm = this.fb.group({
        domainName: ['', [Validators.required, Validators.maxLength(100)]]
    });
    this.rootURL = this._config.config.rootURL;
    this.getAuthentication();
  }

  ngOnInit() {
  }

  private async getAuthentication() {
    this.loader.show();
    const response = await this.service.getAuthentication().toPromise();
    if (response) {
      if (response.hasOwnProperty("Success") && response.Success == false) {
        this.errorMessage = response.Message;
        //this.toastr.error(this.translate.instant(response.Message));
        this.loader.hide();
      }
      else {
        this.errorMessage = "";
        this.authenticationModel = response;
        this.sharedService.setAdminSettingsTitle(response, "");
        this.loader.hide();
      }
    }
  }


  public openAddInputBox(): void {
    this.addInputIsOpen = true;
  }

  public closeAddInputBox(value: boolean): void {
    this.addInputIsOpen = !value;
  }

  public updateADAuth(value: string) {
    this.authenticationModel.Tabs[0].ADAuth.Value = Number(value);
  }

  public async onSubmit(form) {
    try {
      const data = {
        Data: {
          ADAuth: this.authenticationModel.Tabs[0].ADAuth.Value,
          ADDomain: this.authenticationModel.Tabs[0].ADDomain.Text,
          ADProxy: this.authenticationModel.Tabs[0].ADProxy.Text
        }
      };

      const response = await this.service.submit(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileSubmitActiveDirectoryAuth'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileSubmitActiveDirectoryAuth'));
      throw error;
    }
  }

  public async addDomain() {
    try {
      const formValue = this.SAMLForm.value;
      const data = {
        Data: {
          Domain: formValue.domainName,
          SAML: 1
        }
      };

      const response = await this.service.addDomain(data).toPromise();

      if (response.Success === true) {
        this.SAMLForm.reset();
        this.getAuthentication();
        this.toastr.success(response.Message);
      } else if (response.Success === false || response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileAddingDomain'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileAddingDomain'));
      throw error;
    }
  }

  public deleteDomain(item: DomainElement): void {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Domain ${item.Domain}?`;
    this.confirmationMessageHeader = `Delete Domain`;
    this.confirmationId = item.DomainID.toString();
    this.confirmationType = 'DeleteDomain';
    this.objectID = 0;
  }

  public confirmationEvent(val): void {
    switch (this.confirmationType) {
      case 'DeleteDomain': this.confirmDeleteDomain(val);
        break;
    }
  }

  public closeConfirmation(): void {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  private async confirmDeleteDomain(id: string) {
    try {
      const response = await this.service.deleteDomain(id).toPromise();

      if (response.Status === 'success') {
        this.authenticationModel.Tabs[1].Domains =
          this.authenticationModel.Tabs[1].Domains.filter((domain: DomainElement) => domain.DomainID !== Number(id));

        this.toastr.success(this.translate.instant('langDomainDeleteSuccess'));
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDeleteDomain'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileDeleteDomain'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public reset() {
    this.getAuthentication();
  }

  public editSAML(item: DomainElement) {
    this.editSAMLModal.show(item);
  }

  copyIdentity() {
    if (this.utilities.copyToClipboard(this.rootURL + '/portal3/asp.net/SAML/saml/sso'))
      this.toastr.success(this.translate.instant('langIdentityCopied'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileIdentityCopied'));
  }

  public async updateSAMLAutoCreateUsers(event: any) {
    try {
      this.loader.show();
      const response = await this.service.updateSAMLAutoCreateUsers(this.authenticationModel.Tabs[0].AutoCreateUsers).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false || response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorOccurs'));
      }
      this.loader.hide();
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorOccurs'));
      throw error;
    }
  }
}
