import { AfterContentChecked, Component, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CredentialActions } from './models/credential-actions.enum';
import { CredentialTypesService } from './services/credential-types.service';

@Component({
  selector: 'app-credential-types-section',
  templateUrl: './credential-types-section.component.html',
  styleUrls: ['./credential-types-section.component.scss']
})
export class CredentialTypesSectionComponent implements OnInit, AfterContentChecked {
  @ViewChild('editFieldValueModal', { static: true }) public editFieldValueModal: ModalDirective;
  @ViewChild('removeFieldModal', { static: true }) public removeFieldModal: ModalDirective;
  
  @Input() itemType: string;

  private requested: boolean = false;

  options: any[] = [];
  credentials: any[] = [];
  moveToCredentialOptions: any[] = [];
  selectedField: any;

  fieldGroup: UntypedFormGroup;
  removeFieldGroup: UntypedFormGroup;

  public get fieldName(): AbstractControl { return this.fieldGroup.get('fieldName'); }
  public get oldfieldName(): AbstractControl { return this.fieldGroup.get('oldfieldName'); }
  public get moveTo(): AbstractControl { return this.removeFieldGroup.get('moveTo'); }

  constructor(
    private translate: TranslateService,
    private credentialService: CredentialTypesService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
    private toastr: ToastrService,
  ) {

  }

  ngAfterContentChecked(): void {
  }


  ngOnInit(): void {
    this.fieldGroup = this.fb.group({
      fieldName: ['', [Validators.required, Validators.maxLength(256)]],
      oldfieldName: ['', [Validators.maxLength(256)]],
    });

    this.removeFieldGroup = this.fb.group({
      moveTo: ['', Validators.required],
    });

    this.getOptions();
  }

  private getOptions() {
    this.options.push(
      {
        option: this.translate.instant('langAddCredentialType'),
        icon: 'fa fa-edit',
        value: CredentialActions.ADD_CREDENTIAL_TYPE,
      }
    );
  }

  /**
   * Obtain the credentials when itemType input has been set.
   * It will request this data only once. For refreshing please add a reference to this component
   * and call the {@link refreshCredentials} function. 
   */
  public async getCredentials() {
    if (this.itemType && this.itemType.length > 0) {
      try {
        const credentials = await this.credentialService.getCredentialTypes(this.itemType).toPromise();
        this.credentials = credentials.CredentialTypes;
      }
      catch (err) {
        console.error(`Error while requesting credentials for item type ${this.itemType}: ${err}`);
      }
    }
  }

  /**
   * Refresh the credentials
   */
  public refreshCredentials() {
    this.getCredentials();
  }

  onOptionClick(option: any) {
    switch(option.value) {
      case CredentialActions.ADD_CREDENTIAL_TYPE:
        break;
    }
  }

  addCredential() {
    this.selectedField = {
      Value: '',
    };

    this.fieldGroup.reset();
    this.editFieldValueModal.show();
  }

  editCredential(item: any) {
    if (item) {
      this.selectedField = { ...item };

      this.fieldGroup.patchValue({
        fieldName: item.Value,
        oldfieldName : item.Value
      });

      this.editFieldValueModal.show();
    }
  }

  async removeCredential(item: any) {
    this.moveToCredentialOptions = this.credentials.filter(c => c.Value !== item.Value);

    if (this.moveToCredentialOptions.length > 0) {
      this.selectedField = { ...item };


      const data = {
        Data: {
          CredentialType: 'Local',
          CredentialTypeField: 'Type',
          CredentialTypeValue: item.Value,
        },
        ItemType: this.itemType,
      };

      try {
        this.loader.show();

        const response = await this.credentialService.removeCredential(data).toPromise();

        if (response.Success === true) {
          this.refreshCredentials();
          if (response.Message) {
            this.toastr.success(response.Message);
          }
          else
            this.toastr.success(this.translate.instant('langCredentialTypeDeleted'));
          this.close();
        } else if (response.Success === false) {
          // Can Move
          this.removeFieldGroup.patchValue({
            moveTo: this.moveToCredentialOptions[0],
          });

          this.removeFieldModal.show();
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
          console.log('response: ', response);
        }

      } catch (error) {
        this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
        throw error;
      } finally {
        this.loader.hide();
      }
    }
    else {
      this.toastr.warning(this.translate.instant('langCantMoveCredentialNoDestination'));
    }
  }

  close() {
    this.fieldGroup.reset();
    this.editFieldValueModal.hide();
  }

  closeRemoveCredentialModal() {
    this.removeFieldModal.hide();
    this.removeFieldGroup.reset();
  }

  async save(closeModal: boolean = true) {
    if (!this.fieldGroup.valid) {
      return;
    }

    const data = {
      Data: {
        CredentialType: 'Local',
        CredentialTypeField: 'Type',
        CredentialTypeValueOld: this.oldfieldName.value,
        CredentialTypeValueNew: this.fieldName.value,
      },
      ItemType: this.itemType,
    };

    try {
      this.loader.show();

      const response = await this.credentialService.updateCredential(data).toPromise();

      if (response.Success === true) {
        this.refreshCredentials();
        this.toastr.success(response.Message);

        if (closeModal) {
          this.close();
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
        console.log('response: ', response);
      }


    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async moveCredential(source: any) {
    const data = {
      Data: {
        CredentialType: 'Local',
        CredentialTypeField: 'Type',
        CredentialTypeValue: source.Value,
        MoveToCredentialTypeValue: this.moveTo.value.Value
      },
      ItemType: this.itemType,
    };

    try {
      this.loader.show();

      const response = await this.credentialService.removeCredential(data).toPromise();

      if (response.Success === true) {
        this.refreshCredentials();
        this.toastr.success(response.Message);
        this.closeRemoveCredentialModal();
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
        console.log('response: ', response);
      }


    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileUpatingValue'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}
