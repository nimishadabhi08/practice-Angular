import { Component, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { ObjectType } from '../../../../shared/models/enums/object-type.enum';
import { AttributeEnum, MassRenameInfo } from './models/mass-rename.model';
import { MassRenameService } from './service/mass-rename.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { Attribute } from '@angular/compiler';
import { SharedService } from '../../../../shared/shared.service';
import { LoginService } from '../../../../login/login.service';
import { loginParam } from '../../../../login/login.model';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';

@Component({
  selector: 'app-mass-rename',
  templateUrl: './mass-rename.component.html',
  styleUrls: ['./mass-rename.component.scss']
})
export class MassRenameComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public massRenameInfo: MassRenameInfo;
  public loading: boolean = false;
  public renameGroup: UntypedFormGroup;
  public objectTypes = ObjectType;
  public selectedObjectType: ObjectType;
  public attributes = AttributeEnum;
  public selectedAttribute: AttributeEnum;
  public attributeOptions: PrimeOption[] = [];

  companiesSingular: string = '';
  companiesPlural: string = '';
  paramList: loginParam = new loginParam();
  constructor(
    private _massRenameService: MassRenameService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private loader: LoaderService,
    private sharedService: SharedService,
    private loginService: LoginService,
    private storageManager: LocalStoreManager
  ) { 

    this.renameGroup = this._fb.group({
      oldValue: [''],
      newValue: ['']
    });

    this.loader.show();
    this._massRenameService.getMassRenameInfo().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.sharedService.setAdminSettingsTitle(response, "");
      this.massRenameInfo = response;

      this.massRenameInfo.Tabs[0].Options.forEach((item) => {
        var data = item.Text.split('!<ac>!');
        item['Singular'] = data[0]
        item['Plural'] = data[1]
      });

      this.massRenameInfo.ItemType.Options[0].RadioOptions.forEach(item => {
        if (item.Selected) {
          this.selectObject(item.Value);
        }
      });

      // Update the default Server and PC Import field values if they are not provided
      if (!this.massRenameInfo.ImportTypeServer.Text || this.massRenameInfo.ImportTypeServer.Text.length === 0) {
        this.massRenameInfo.ImportTypeServer.Text = 'Server';
      }

      if (!this.massRenameInfo.ImportTypePC.Text || this.massRenameInfo.ImportTypePC.Text.length === 0) {
        this.massRenameInfo.ImportTypePC.Text = 'PC';
      }

    }, error => {
      this._toastr.error('Error while getting Mass Rename Info');
      throw error;
    });
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public rename() {
    var itemType = this.selectedObjectType;
    var attribute = "";
    if (itemType == ObjectType.Device) {
      attribute = AttributeEnum.OS;
    }
    else
      attribute = AttributeEnum.Vendor;
    this.loader.show();

    var RenameObjectTypes = [];
    var ObjectTypeConfiguration = [];

    this.massRenameInfo.Tabs[0].Options.forEach((item: any) => {
      RenameObjectTypes.push({
        ObjectText: item.Singular,
        ObjectType: item.Name,
        ObjectTextPlural: item.Plural
      });
      ObjectTypeConfiguration.push({
        Value: item.Singular,
        Type: item.Name,
        ValuePlural: item.Plural
      });
    })

    const data = {
      ItemType: itemType,
      Data: {
        Attribute: attribute,
        OldValue: this.renameGroup.value.oldValue,
        NewValue: this.renameGroup.value.newValue,
        strPC: this.massRenameInfo.ImportTypePC.Text,
        strServer: this.massRenameInfo.ImportTypeServer.Text,
        strCompanies: this.massRenameInfo.Companies.Text,
        RenameObjectTypes: RenameObjectTypes
      }
    };

    this._massRenameService.submitRename(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === true) {
        this._toastr.success(response.Message);
        this.renameGroup.patchValue({
          oldValue: '',
          newValue: ''
        });

        localStorage.removeItem('ObjectTypeConfiguration');
        localStorage.setItem('ObjectTypeConfiguration', JSON.stringify(ObjectTypeConfiguration));

        this.loginService.loginSettings(this.paramList)
          .subscribe(res => {
            if (res) {
              this.loader.hide();
              this.storageManager.savePermanentData(res, KEYS.LOGIN_SETTING);
            }
          }, error => {
            console.log('error: ', error);
          });


      } else if (response.Success === false && response.Message) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while Renaming');
      throw error;
    });
  }

  public selectObject(objectType: string): void {
    this.selectedObjectType = objectType as ObjectType;

    this.attributeOptions = [];

    switch (this.selectedObjectType) {
      case this.objectTypes.Agreement:
        this.fillInAttributeOptions(this.massRenameInfo.Dropdowns[0].AgreementAttributes);
        break;

      case this.objectTypes.Device:
        this.fillInAttributeOptions(this.massRenameInfo.Dropdowns[1].DeviceAttributes);
        break;
    }
  }

  private fillInAttributeOptions(options: any[]): void {
    options.forEach(item => {
      this.attributeOptions.push({
        label: item.Text,
        value: item.Value
      });

      if (item.Selected) {
        this.selectedAttribute = item.Value as AttributeEnum;
      }
    });
  }

 
  getPluralPlaceholder(placeholder: string): string {
    if (placeholder) {
      if (placeholder.includes('Company'))
        return placeholder.replace('Company', 'Companies');
      else if (placeholder.includes('Facility'))
        return placeholder.replace('Facility', 'Facilities');
      
      const singularWords = ["Site", "Network", "Company", "Account", "Agreement", "Configuration", "Cabinet", "Contact", "Device", "Document", "Facility", "Form Instance", "KB", "Relationship", "Credential"];
      const regex = new RegExp(`\\b(${singularWords.join('|')})\\b`, 'g');
      return placeholder.replace(regex, (match) => {
        return match + 's';
      });
    }
  }
}
