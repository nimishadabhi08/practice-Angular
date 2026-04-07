import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { clone } from 'lodash';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { Helpers } from '../../core/helpers/customHelpers';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PrimeOption } from '../models/prime-option.model';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-clone-object',
  templateUrl: './clone-object.component.html',
  styleUrls: ['./clone-object.component.scss']
})
export class CloneObjectComponent implements OnInit {
  @ViewChild('CloneObject', { static: true }) public CloneObject: ModalDirective;
  public cloneObjectID: string = '';
  public cloneObjectType: string = '';
  public cloneObjectTypeArray: PrimeOption[];
  public cloneToObjectType: string = '';
  public object: string = '';
  public cloneSubTypesId: any;
  public cloneTypeId: any;
  public cloneTypes: any[] = [];
  public cloneSubTypes: any[] = [];
  public errorForObjectTypeNeeded: boolean = false;
  public errorForObjectSubTypeNeeded: boolean = false;
  public CloneName: string = '';
  public copyAll: boolean = true;
  public CloneTypeID:any;
  
  constructor(private helpers: Helpers, private sharedService: SharedService, private loader: LoaderService,
    private _toastr: ToastrService, private translate: TranslateService, public router: Router) {
    this.cloneObjectTypeArray = this.helpers.getObjectArray();
  }

  ngOnInit() {

  }

  show(cloneObjectID, cloneObjectType, cloneName, cloneTypeID): void {
    this.refresh();
    this.CloneObject.show();
    this.cloneObjectType = cloneObjectType;
    this.cloneObjectID = cloneObjectID;
    this.cloneToObjectType = cloneObjectType;
    this.CloneName = cloneName;
    this.CloneTypeID = cloneTypeID;
    this.getTypes();
  }

  close(): void {
    this.refresh();
    this.CloneObject.hide();
  }
  refresh() {
    this.cloneObjectID = '';
    this.cloneObjectType = '';
    this.cloneObjectType = '';
    this.cloneSubTypesId = '';
    this.cloneTypeId = '';
    this.cloneTypes = [];
    this.cloneSubTypes = [];
    this.errorForObjectTypeNeeded = false;
    this.errorForObjectSubTypeNeeded = false;
    this.cloneToObjectType = '';
  }
  copy() {
    if (this.cloneTypeId.value == 'Select Type') {
      this.cloneTypeId = '';
    }
    if (this.cloneSubTypesId.value == 'Select Sub Type') {
      this.cloneSubTypesId = '';
    }
    var data = {
      Data: {
        CloneObject: this.cloneObjectType,
        CloneObjectID: this.cloneObjectID,
        CloneToObjectTypeID: this.cloneTypeId,
        CloneToObject: this.cloneToObjectType,
        CloneToObjectSubTypeID: (this.cloneSubTypesId == '' || this.cloneSubTypesId == 'Select Sub Type')? 0 : this.cloneSubTypesId,
        CloneAll: this.copyAll,
        CloneToObjectName: this.CloneName
      }
    }
    this.errorForObjectTypeNeeded = false;
    this.errorForObjectSubTypeNeeded = false;
    if ((this.cloneTypeId == '' || this.cloneTypeId.value == 'Select Type')
      && (this.cloneToObjectType !== 'Site'
        && this.cloneToObjectType !== 'Cabinet'
        && this.cloneToObjectType !== 'IPNetwork')) {
      this.errorForObjectTypeNeeded = true;
    }
    else if (this.cloneSubTypes.length > 0 && this.cloneToObjectType == 'KB' &&
      (this.cloneSubTypesId.value == 'Select Sub Type' || this.cloneSubTypesId == '' || this.cloneSubTypesId == 'Select Sub Type')) {
      this.errorForObjectSubTypeNeeded = true;
    }
    else {
      this.loader.show();
      this.sharedService.cloneObject(data, GlobalConstants.clientId).subscribe(response => {
        this.loader.show();
        if (response.Success === false) {
          this._toastr.error(response.Message);
        } else if (response.Success === true) {
          this._toastr.success(response.Message);
          this.navigate(response);
          
        } else {
          this._toastr.error(this.translate.instant('langErrorWhileClone'));
          this._toastr.error('Error while clone');
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        this._toastr.error(this.translate.instant('langErrorWhileClone'));
        this._toastr.error('Error while clone');
        throw error;
      });

    }
  }
  onChange() {
    this.errorForObjectTypeNeeded = false;
    this.errorForObjectSubTypeNeeded = false;
    this.cloneTypeId = '';
    this.cloneTypes = [];
    this.cloneSubTypesId = '';
    this.cloneSubTypes = [];
    if (this.cloneToObjectType != 'Site' &&
      this.cloneToObjectType != 'Cabinet' &&
      this.cloneToObjectType != 'IPNetwork') {
      this.getTypes();
    }
    this.errorForObjectTypeNeeded = false;
  }
  onChangeType() {
    if (this.cloneToObjectType == 'Agreement') {
      this.subType();
    }
    if (this.cloneToObjectType == 'KB') {
      this.subType();
      this.errorForObjectSubTypeNeeded = false;
    }
    if ((this.cloneTypeId != '' || this.cloneTypeId.value != 'Select Type')
      && (this.cloneToObjectType !== 'Site'
        && this.cloneToObjectType !== 'Cabinet'
        && this.cloneToObjectType !== 'IPNetwork')) {
      this.errorForObjectTypeNeeded = false;
    }
  }
  onChangeSubType() {
    if ( this.cloneToObjectType == 'KB' && this.cloneSubTypes.length > 0 &&
      (this.cloneSubTypesId.value != 'Select Sub Type' || this.cloneSubTypesId != '')) {
      this.errorForObjectSubTypeNeeded = false;
    }
  }
  private getTypes() {
    this.cloneTypes = [];
    this.sharedService.getTypes(this.cloneToObjectType)
      .subscribe(response => {
        if (response) {
          this.cloneTypes.push({ label: 'Select Type', value: 'Select Type' });
          response.filter(x => {
            if (this.cloneToObjectType == 'Contact') {
              this.cloneTypes.push({ label: x.ContactType, value: +x.ContactTypeID });
            }
            if (this.cloneToObjectType == 'Document') {
              this.cloneTypes.push({ label: x.DocumentType, value: +x.DocumentTypeID });
            }
            if (this.cloneToObjectType == 'Form') {
              this.cloneTypes.push({ label: x.FormType, value: +x.FormTypeID });
            }
            if (this.cloneToObjectType == 'KB') {
              this.cloneTypes.push({ label: x.KBCategoryName, value: +x.KBCategoryID });
            }
            if (this.cloneToObjectType == 'Account') {
              this.cloneTypes.push({ label: x.AccountType, value: +x.AccountTypeID });
            }
            if (this.cloneToObjectType == 'Agreement') {
              this.cloneTypes.push({ label: x.AgreementType, value: +x.AgreementTypeID });
            }
            if (this.cloneToObjectType == 'Configuration') {
              this.cloneTypes.push({ label: x.ConfigObjectType, value: +x.ConfigObjectTypeID });
            }
            if (this.cloneToObjectType == 'Device') {
              this.cloneTypes.push({ label: x.DeviceType, value: +x.DeviceTypeID });
            }
            if (this.cloneToObjectType == 'Company') {
              this.cloneTypes.push({ label: x.ClientType, value: +x.ClientTypeID });
            }
            if (this.cloneToObjectType == 'Facility') {
              this.cloneTypes.push({ label: x.FacilityType, value: +x.FacilityTypeID });
            }
           
          });
          this.cloneTypeId = this.cloneTypes.find((obj) => obj.value == this.CloneTypeID).value;
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }
  private subType() {
    this.loader.show();
    this.cloneSubTypes = [];
    setTimeout(() => {
      var query = '';
      if (this.cloneToObjectType == 'Agreement') {
        query = `&AgreementTypeID=${this.cloneTypeId}`;
      }
      if (this.cloneToObjectType == 'KB') {
        query = `&KBCategoryId=${this.cloneTypeId}`;
      }
      this.cloneSubTypes.push({ label: 'Select Sub Type', value: 'Select Sub Type' });
      this.cloneSubTypesId = this.cloneSubTypes[0];

      this.sharedService.getTypes(this.cloneToObjectType, query)
        .subscribe(response => {
          if (response) {
            response.filter(x => {
              if (this.cloneToObjectType == 'Agreement') {
                this.cloneSubTypes.push({ label: x.AgreementSubTypeName, value: +x.AgreementSubTypeID });
              }
              if (this.cloneToObjectType == 'KB') {
                this.cloneSubTypes.push({ label: x.KBSubCategoryName, value: +x.KBSubCategoryID });
              }
            });
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }, 0);
  }

  navigate(response) {
    if (this.cloneToObjectType == "Account")
      this.router.navigate(['/app/accounts/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Agreement")
      this.router.navigate(['/app/agreements/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Company")
      this.router.navigate(['/app/companies/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Configuration")
      this.router.navigate(['/app/configurations/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Contact")
      this.router.navigate(['/app/contacts/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Device")
      this.router.navigate(['/app/devices/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Document")
      this.router.navigate(['/app/documents/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Form")
      this.router.navigate(['/app/forms/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "KB")
      this.router.navigate(['/app/kbs/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Cabinet")
      this.router.navigate(['/app/cabinets/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Facility")
      this.router.navigate(['/app/facilities/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "IPNetwork")
      this.router.navigate(['/app/ipnetworks/' + response.ClientID + '/' + response.ObjectID]);
    else if (this.cloneToObjectType == "Site")
      this.router.navigate(['/app/sites/' + response.ClientID + '/' + response.ObjectID]);

      this.close();
  }
}
