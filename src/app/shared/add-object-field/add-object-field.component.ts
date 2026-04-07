import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { Field } from '../models/custom-template.model';
import { PrimeOption } from '../models/prime-option.model';
import { SharedService } from '../shared.service';

@Component({
  selector: 'add-object-field',
  templateUrl: './add-object-field.component.html',
  styleUrls: ['./add-object-field.component.scss']
})
export class AddObjectFieldComponent implements OnInit {
  field: Field;

  @Input() companyName: string;
  @Input() clientId: number;
  @Input() pageType: string = "FormInstance";
  @Input() CustomTemplatePortalObject = [];
  isPublic: boolean = false;
  
  @Output() public addEvent: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  public objectTypeOptions: PrimeOption[];
  public objectOptions: PrimeOption[];
  public addObjectForm: UntypedFormGroup;

  get objectType(): AbstractControl { return this.addObjectForm.get('objectType'); }
  get object(): AbstractControl { return this.addObjectForm.get('object'); }

  selectedCompany = { clientName: '', clientId: 0 };
  objectOptionsArray = [];
  TemplateFormPortalObjectOption: any = [];
  TemplateFormPortalObjects: any = [];
  portalObject: any;
  Permalink: any;
  constructor(
    private _fb: UntypedFormBuilder,
    private _sharedService: SharedService,
    private _toastr: ToastrService
  ) { 
    this.addObjectForm = this._fb.group({
      objectType: [''],
      object: [''],
      objectName: ['']
    });
  }
  
  ngOnInit() {
  }
  
  public close() {
    this.modal.hide();
  }
  
  public show(field: Field, templateid: any, isPublic, permalink?) {
    this.reset();
    this.field = field;
    this.isPublic = isPublic;
    this.Permalink = permalink
    if (this.field.FilterObjects) {
      var type = '';
      if (this.pageType == "FormInstance")
        type = "Form";
      else
        type = "Template";
      if (isPublic == 'true' || isPublic == true) {
        this._sharedService.getTemplateFormPortalObjectPublic(templateid, this.field.FieldID, type).subscribe((res) => {
          this.TemplateFormPortalObjects = res;
          this.TemplateFormPortalObjectOption = [{ label: 'Select Portal Object', value: '' }];
          res.forEach((res) => {
            this.TemplateFormPortalObjectOption.push({
              label: res.ObjectName,
              value: res.ObjectID
            });
          });
        });
      }
      else {
        this._sharedService.getTemplateFormPortalObject(templateid, this.field.FieldID, type).subscribe((res) => {
          this.TemplateFormPortalObjects = res;
          this.TemplateFormPortalObjectOption = [{ label: 'Select Portal Object', value: '' }];
          res.forEach((res) => {
            this.TemplateFormPortalObjectOption.push({
              label: res.ObjectName,
              value: res.ObjectID
            });
          });
        });
      }
    }

    setTimeout(() => {
      this.selectedCompany = {
        clientName: this.companyName,
        clientId: this.clientId
      };

      try {
        if (!this.selectedCompany.clientId) {
          if (GlobalConstants.clientId) {
            this.selectedCompany.clientId = parseInt(GlobalConstants.clientId);
            this.selectedCompany.clientName = GlobalConstants.companyName;
          }
        }
      }
      catch {
      }

      if (this.isPublic) {
        this.objectTypeOptions = this.CustomTemplatePortalObject;
      }
      else {
        if (this.field.FilterObjects === false)
          this.getObjectTypes();
      }
     
      
    }, 1000);

    this.modal.show();
  }

  private reset() {
    this.selectedCompany = { clientName: '', clientId: 0 };
    this.objectTypeOptions = [];
    this.objectOptions = [];
    this.TemplateFormPortalObjectOption = [];
    this.field = null;
    this.addObjectForm.reset();
  }

  public add() {
    if (this.TemplateFormPortalObjectOption.length > 0) {
      if (!this.addObjectForm.value.objectType || !this.addObjectForm.value.object) {
        this._toastr.error('Please select an object');
        return;
      }
    }
    else {
      if (this.selectedCompany.clientId === 0 || !this.addObjectForm.value.objectType || !this.addObjectForm.value.object) {
        this._toastr.error('Please select an object');
        return;
      }
    }
   
    const payload = {
      field: this.field,
      form: this.addObjectForm,
      clientId: this.selectedCompany.clientId,
      isPublic: this.isPublic
    };


    this.addEvent.emit(payload);

    if (!this.isPublic) {
      var field = "";

      if (this.pageType == "FormInstance")
        field = "FORM_INSTANCE_ADD_OBJECT_CONFIGURATION";
      else
        field = "TEMPLATE_ADD_OBJECT_CONFIGURATION";

      var data = {
        Data: {
          Value: this.addObjectForm.value.objectType
        }
      };


      this._sharedService.updateSetting(field, data).subscribe(response => {

      }, error => {
        this._toastr.error('Error while update your request');
        throw error;
      });
    }
  }  

  private getObjectTypes() {
    this._sharedService.getObjectTypes().subscribe(response => {
      response.CustomTemplatePortalObjects.forEach(item => {
        this.objectTypeOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      var field = "";

      if (this.pageType == "FormInstance")
        field = "FORM_INSTANCE_ADD_OBJECT_CONFIGURATION";
      else
        field = "TEMPLATE_ADD_OBJECT_CONFIGURATION";

      this._sharedService.getSetting(field).subscribe(resSetting => {
        if (resSetting && resSetting.length > 0) {
          this.addObjectForm.patchValue({
            objectType: resSetting[0].JSONData
          });
        }
        else {
          this.addObjectForm.patchValue({
            objectType: this.objectTypeOptions[0].value
          });

        }
        if (this.addObjectForm.get('objectType').value)
          this.getObjects(this.addObjectForm.get('objectType').value);
        else
          this.getObjects();
      }, error => {
        this._toastr.error('Error while getting Object Types');
        throw error;
      });
    }, error => {
      this._toastr.error('Error while getting Object Types');
      throw error;
    });

    
  }


  selectcompany(result, val) {
    this.selectedCompany = result;
    this.getObjects();
  }

  public onCompanyChange(event) {
    this.selectedCompany = event;
    this.getObjects();
  }

  public onObjectTypeChange(event) {
    this.getObjects(event.value);
  }

  private getObjects(val?) {
    if (this.selectedCompany && this.selectedCompany.clientId && this.addObjectForm.value.objectType) {
      const rID = val == 'KB' ? 'PortalCustomOptions' : 'PortalObject';
      const itemType = val == 'KB' ? 'CompanyGlobalKBList' : this.addObjectForm.value.objectType;
      this._sharedService.getObjects(rID, itemType, this.selectedCompany.clientId.toString(), this.isPublic, this.Permalink).subscribe(response => {
        this.objectOptions = [];
        const responseKey = Object.keys(response);
  
        response[responseKey[0]].forEach(item => {
          const keys = Object.keys(item);
          this.objectOptions.push({
            label: item[keys[1]],
            value: item[keys[0]]
          });
        });
  
        this.addObjectForm.patchValue({
          object: this.objectOptions.length > 0 ? this.objectOptions[0].value : '',
          objectName: this.objectOptions.length > 0 ? this.objectOptions[0].value : ''
        });

        this.objectOptionsArray = this.objectOptions;
      }, error => {
        this._toastr.error('Error while getting Objects');
        throw error;
      });      
    }

  }


  onPortalObjectChange(event) {
    const portalObject = this.TemplateFormPortalObjects.find((obj) => obj.ObjectID == event.value);
    if (portalObject) {
      this.addObjectForm.controls.objectType.setValue(portalObject.ObjectCategory);
      this.addObjectForm.controls.objectName.setValue(portalObject.ObjectName);
      this.addObjectForm.controls.object.setValue(portalObject.ObjectID);
      this.selectedCompany.clientId = portalObject.ClientID;
    }
   
  }

  clearCompany() {
    this.selectedCompany = { clientName: '', clientId: 0 };
  }

}
