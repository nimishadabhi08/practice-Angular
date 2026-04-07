import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { InputModel, OptionModel, RadioOptionItem, AccountModel, AccountRadioOption } from '../models/configuration-import.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';

@Component({
  selector: 'create-repository-modal',
  templateUrl: './create-repository.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CreateRepositoryComponent implements OnInit {
  @ViewChild('createRepositoryModal', { static: true }) public createRepositoryModal: ModalDirective;
  @Output() public testRepositoryEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() public submit: EventEmitter<any> = new EventEmitter<any>();
  public createRepositoryGroup: UntypedFormGroup;
  public nameModel: InputModel;
  public descriptionModel: InputModel;
  public pathModel: InputModel;
  public folderTypeModel: OptionModel;
  public accessLevelModel: OptionModel;
  public accountModel: AccountModel;
  public folderTypeOptions: PrimeOption[];
  public accessLevelOptions: PrimeOption[];
  public accountOptions: PrimeOption[];

  get name(): AbstractControl  { return this.createRepositoryGroup.get('name'); }
  get description(): AbstractControl  { return this.createRepositoryGroup.get('description'); }
  get path(): AbstractControl  { return this.createRepositoryGroup.get('path'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    this.createRepositoryGroup = this._fb.group({
      name: ['', [Validators.required, Validators.maxLength(255)]],
      description: ['', [Validators.maxLength(255)]],
      path: ['', [Validators.required, Validators.maxLength(255)]],
      folderType: [''],
      access: [''],
      account: ['']
    });
  }

  public show(
    name: InputModel, 
    description: InputModel, 
    path: InputModel, 
    folderType: OptionModel, 
    accessLevel: OptionModel, 
    account: AccountModel) {
    this.reset();

    this.nameModel = name;
    this.descriptionModel = description;
    this.pathModel = path;
    this.folderTypeModel = folderType;
    this.accessLevelModel = accessLevel;
    this.accountModel = account;

    folderType.Options[0].RadioOptions.forEach((item: RadioOptionItem) => {
      this.folderTypeOptions.push({
        label: item.Text,
        value: item.Value
      });

      if (item.Selected) {
        this.createRepositoryGroup.patchValue({
          folderType: item.Value
        });
      }
    });

    accessLevel.Options[0].RadioOptions.forEach((item: RadioOptionItem) => {
      this.accessLevelOptions.push({
        label: item.Text,
        value: item.Value
      });

      if (item.Selected) {
        this.createRepositoryGroup.patchValue({
          access: item.Value
        });
      }
    });

    account.Options[0].RadioOptions.forEach((item: AccountRadioOption) => {
      this.accountOptions.push({
        label: item.AccountName,
        value: item.AccountID
      });
    });

    if (!this.createRepositoryGroup.get('folderType').value) {
      this.createRepositoryGroup.patchValue({
        folderType: this.folderTypeOptions[0].value
      });
    }

    if (!this.createRepositoryGroup.get('access').value) {
      this.createRepositoryGroup.patchValue({
        access: this.accessLevelOptions[0].value
      });
    }

    if (!this.createRepositoryGroup.get('account').value) {
      this.createRepositoryGroup.patchValue({
        account: this.accountOptions[0].value
      });
    }

    this.createRepositoryModal.show();
  }

  private reset() {
    this.createRepositoryGroup.reset();
    this.nameModel = null;
    this.descriptionModel = null;
    this.pathModel = null;
    this.folderTypeModel = null;
    this.accessLevelModel = null;
    this.accountModel = null;
    this.folderTypeOptions = [];
    this.accessLevelOptions = [];
    this.accountOptions = [];
  }

  public close() {
    this.createRepositoryModal.hide();
  }

  public testRepository() {
    if (this.path.invalid) {
      this.path.markAsTouched();
      this.path.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        accountID: 0,
        FileShare: this.createRepositoryGroup.value.folderType,
        Path: this.createRepositoryGroup.value.path
      }
    };

    this.testRepositoryEvent.emit(data);
  }

  public addRepository() {
    if (this.createRepositoryGroup.invalid) {
      this.createRepositoryGroup.markAllAsTouched();
      this.createRepositoryGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        RepositoryID: 0,
        RepositoryName: this.createRepositoryGroup.value.name,
        Description: this.createRepositoryGroup.value.description,
        Path: this.createRepositoryGroup.value.path,
        ShareType: this.createRepositoryGroup.value.folderType,
        AccountID: this.createRepositoryGroup.value.folderType !== '0' ? this.createRepositoryGroup.value.account : 0,
        AccessLevel: this.createRepositoryGroup.value.access        
      }
    };

    this.submit.emit(data);
  }

}
