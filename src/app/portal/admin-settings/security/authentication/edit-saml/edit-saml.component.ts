import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DomainElement } from '../models/response/authentication.model';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../service/authentication.service';
import { EditSAMLModel } from '../models/response/edit-saml.model';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'edit-saml',
  templateUrl: './edit-saml.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class EditSamlModal implements OnInit {
  @ViewChild('editSAMLModal', { static: true }) public editSAMLModal: ModalDirective;
  
  domainId: number;
  editSAMLModel: EditSAMLModel;
  editSAMLForm: UntypedFormGroup;
  idpCertName: string;
  idpCertFileValue: string;
  idpFiles: File[] = [];
  spCertName: string;
  spCertFileValue: string;
  spFiles: File[] = [];

  constructor(
    private toastr: ToastrService,
    private service: AuthenticationService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
    private translate:TranslateService
  ) { }

  ngOnInit() {
    this.editSAMLForm = this.fb.group({
      postLoginUrl: ['', [Validators.maxLength(256)]],
      postLogoutUrl: ['', [Validators.maxLength(256)]],
      redirectLoginUrl: ['', [Validators.maxLength(256)]],
      redirectLogoutUrl: ['', [Validators.maxLength(256)]],
      bindingType: [''],
      hashingAlgo: [''],
      spCertPassword: ['', [Validators.maxLength(256)]],
      signedAssertion: [''],
      signAuthReq: [''],
      sendUsername: [''],
      AutoCreateUsers: [''],
      fieldNameToDefineUserNameIdentity: ['', [Validators.maxLength(256)]]
  });
  }

  public show(item: DomainElement) {
    this.idpFiles = [];
    this.spFiles = [];
    this.editSAMLForm.reset();

    this.domainId = item.DomainID;
    this.getSAMLSettings(item.DomainID);
  }

  private async getSAMLSettings(id: number) {
    try {
      this.loader.show();

      const response = await this.service.getSAMLSettings(id).toPromise();

      this.editSAMLModel = response;
      this.editSAMLModal.show();

      this.editSAMLForm.patchValue({
        postLoginUrl: this.editSAMLModel.PostLoginUrl.Text,
        postLogoutUrl: this.editSAMLModel.PostLogoutUrl.Text,
        redirectLoginUrl: this.editSAMLModel.RedirectLoginUrl.Text,
        redirectLogoutUrl: this.editSAMLModel.RedirectLogoutUrl.Text,
        bindingType: this.editSAMLModel.BindingType.Value,
        hashingAlgo: this.editSAMLModel.HashingAlgo.Value,
        spCertPassword: this.editSAMLModel.spCertPassword.Text,
        signedAssertion: this.editSAMLModel.SignedAssertion.Value,
        signAuthReq: this.editSAMLModel.SignAuthReq.Value,
        sendUsername: this.editSAMLModel.SendUsername.Value,
        AutoCreateUsers: this.editSAMLModel.AutoCreateUsers.Value,
        fieldNameToDefineUserNameIdentity: this.editSAMLModel.FieldNameToDefineUserNameIdentity.Text
      });

      if (this.editSAMLModel.IDPSigningCertificate.CertFileValue) {
        this.idpFiles.push(new File([this.editSAMLModel.IDPSigningCertificate.CertFileValue], this.editSAMLModel.IDPSigningCertificate.FileName));
        this.idpCertName = this.editSAMLModel.IDPSigningCertificate.CertNameValue;
        this.idpCertFileValue = this.editSAMLModel.IDPSigningCertificate.CertFileValue;

      }

      if (this.editSAMLModel.SPRequestSigningCertificate.CertFileValue) {
        this.spFiles.push(new File([this.editSAMLModel.SPRequestSigningCertificate.CertFileValue], this.editSAMLModel.SPRequestSigningCertificate.FileName));
        this.spCertName = this.editSAMLModel.SPRequestSigningCertificate.CertNameValue;
        this.spCertFileValue = this.editSAMLModel.SPRequestSigningCertificate.CertFileValue;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingSAMLIDs'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();
      const formValues = this.editSAMLForm.value;
      const data = {
        Data: {
          DomainID: this.domainId,
          postLoginUrl: formValues.postLoginUrl,
          postLogoutUrl: formValues.postLogoutUrl,
          redirectLoginUrl: formValues.redirectLoginUrl,
          redirectLogoutUrl: formValues.redirectLogoutUrl,
          bindingType: formValues.bindingType,
          hashingAlgo: formValues.hashingAlgo,
          idpCertName: this.idpCertName,
          spCertName: this.spCertName,
          idpCertFile: this.idpCertFileValue,
          spCertFile: this.spCertFileValue,
          spCertPassword: formValues.spCertPassword,
          signedAssertion: formValues.signedAssertion,
          signAuthReq: formValues.signAuthReq,
          fieldNameToDefineUserNameIdentity: formValues.fieldNameToDefineUserNameIdentity,
          SendUsername: formValues.sendUsername,
          AutoCreateUsers: formValues.AutoCreateUsers
        }
      };

      const response = await this.service.saveIDPSettings(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.editSAMLModal.hide();
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileSavingIdp'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileSavingIdp'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public close() {
    this.editSAMLModal.hide();
  }

  public async onUpload(event, type: string) {
    try {
      const file = event.files[0];

      const formData: FormData = new FormData();
      formData.append('file', file, file.name);

      const response = await this.service.uploadIDPSigningCertificate(this.domainId, formData).toPromise();            

      if (response.Success === true) {

        if (type === 'IDP') {
          this.idpCertName = response.CertNameValue;
          this.idpCertFileValue = response.CertFileValue;        
        } else {
          this.spCertName = response.CertNameValue;
          this.spCertFileValue = response.CertFileValue;
        }

        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileUploadingFile'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileUploadingFile'));
      throw error;
    }
  }

  public updateModel(property: string, value: string) {
    this.editSAMLForm.controls[property].setValue(Number(value));
  }

}
