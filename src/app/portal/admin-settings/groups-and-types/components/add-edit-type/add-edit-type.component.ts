import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ObjectTypeClass, ObjectTypeIcon } from '../../account-types/models/response/account-types.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Type } from '../../account-types/models/type.model';
import { Subscription, timer } from 'rxjs';
import { ContainerTypes } from '../../account-types/models/container-types';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { Helpers } from '../../../../../core/helpers/customHelpers';

@Component({
  selector: 'add-edit-type',
  templateUrl: './add-edit-type.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditTypeModal implements OnInit {
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: ModalDirective;
  @ViewChild('searchIcon', { static: false }) searchIcon: ElementRef;
  @Output() public submit = new EventEmitter();
  actionsByElement = new Map<HTMLElement, Subscription>();
  public containerType: string;
  public isEdit: boolean;
  public typeModel: Type;
  public classOptions: any[];
  public iconOptions: any[];
  public typeGroup: UntypedFormGroup;

  public get typeName(): AbstractControl { return this.typeGroup.get('typeName'); }
  public get description(): AbstractControl { return this.typeGroup.get('description'); }
  public get deviceTypeSingular(): AbstractControl { return this.typeGroup.get('deviceTypeSingular'); }
  selectedIcon: string;
  searchIconList: any = [];
  iconSelected: string;
  constructor(
    private _fb: UntypedFormBuilder,
    private loader: LoaderService,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    const deviceValidator = this.containerType === 'Device' ? [Validators.required, Validators.maxLength(256)] : [];

    this.typeGroup = this._fb.group({
      typeName: ['', [Validators.required, Validators.maxLength(256)]],
      description: [''],
      deviceTypeSingular: ['', deviceValidator],
      selectedClass: [''],
      selectedIcon: [''],
      customIcon: ['']
    });
  }

  public show(containerType: string, classList?: ObjectTypeClass[], type?: Type, iconList?: ObjectTypeIcon[]) {  
    this.reset();

    this.containerType = containerType;

    if (this.containerType === 'Company' || this.containerType === ContainerTypes.FACILITY_TYPE) {
      if (type) {
        this.isEdit = true;
        this.typeModel = {...type};
  
        this.typeGroup.patchValue({
          typeName: this.typeModel.TypeName,
        });
      }

      this.addEditTypeModal.show();
      return;
    }

    if (this.containerType === 'Form') {
      if (type) {
        this.isEdit = true;
        this.typeModel = {...type};
  
        this.typeGroup.patchValue({
          typeName: this.typeModel.TypeName,
          description: this.typeModel.Description,
        });
      }

      this.addEditTypeModal.show();
      return;
    }

    if (classList) {
      this.classOptions = [{ "value": "0", "label": "Select Class"}];
      classList.forEach((item: ObjectTypeClass) => {
        this.classOptions.push({
          label: item.Name,
          value: item.ClassID
        });
      });
    }

    if (iconList) {
      iconList.forEach((item: ObjectTypeIcon) => {
        this.iconOptions.push({
          label: item.Text,
          value: item.Value
        });
      });
    }

    if (type) {
      this.isEdit = true;
      this.typeModel = {...type};

      this.typeGroup.patchValue({
        typeName: this.typeModel.TypeName,
        description: this.typeModel.Description,
        deviceTypeSingular: this.typeModel.DeviceTypeSingular ? this.typeModel.DeviceTypeSingular : '',
        selectedClass: this.typeModel.ClassID,
        selectedIcon: this.typeModel.Icon ? this.typeModel.Icon : ''
      });

      // In case of a custom icon
      if (this.typeModel.Icon && this.iconOptions.filter(e => e.value !== type.Icon).length > 0) {
        this.typeGroup.patchValue({
          selectedIcon: 'Custom',
          customIcon: this.typeModel.Icon
        });
      }

    } else {
      this.typeGroup.patchValue({
        selectedClass: this.classOptions[0].value,
        selectedIcon: this.iconOptions.length > 0 ? this.iconOptions[0].value : ''
      });
    }
    if (this.typeModel && this.typeModel.Icon) 
      this.selectedIcon = this.getIcon(null, this.typeModel.Icon);

    setTimeout(() => {
      if (this.typeModel && this.typeModel.Icon && this.searchIcon && this.typeGroup.get('selectedIcon').value === 'Custom')
        this.searchIcon.nativeElement.value = '';
    }, 3000);

    this.addEditTypeModal.show();
  }

  private reset() {
    this.containerType = '';
    this.isEdit = false;
    this.typeModel = null;
    this.classOptions = [];
    this.iconOptions = [];
    this.typeGroup.reset();
    this.searchIconList = [];
    this.selectedIcon = '';
   
  }

  public close() {
    this.addEditTypeModal.hide();
  }

  public save(closeModal: boolean) {
    this.onSubmit(closeModal);
  }

  public async onSubmit(closeModal: boolean) {
    const typeID = this.isEdit ? this.typeModel.TypeID : 0;
    this.submit.emit({closeModal: closeModal, typeGroup: this.typeGroup, typeID: typeID});
  }

  public openIconInfoPages() {
    window.open('https://fontawesome.com/icons?d=gallery&s=regular', '_blank');
    window.open('https://www.loom.com/share/6322a3650fc3443abda8f2c0685ef755', '_blank');
  }
  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }
  handleSearchingIcon() {
    if (this.searchIcon.nativeElement.value) {
      this.loader.show();
      var body = { query: '{search(version: \"6.4.0\", query: \"' + this.searchIcon.nativeElement.value + '\") { id, label}}' }
      this.sharedService.getFontawesomeIcon(body).subscribe((response) => {
        this.searchIconList = response.data['search'];
        this.loader.hide();
      });
    }
    else {
      this.searchIconList
    }
  }

  getIcon(type, icon, isBrand = false) {
    if (isBrand)
      return 'fa-brands fa-' + icon;
    if (type)
      return type + ' fa-' + icon;
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    else
      return ""
  }
  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  public selectIcon(type, id, isBrand = false) {
    this.selectedIcon = this.getIcon(type, id, isBrand);
    this.typeGroup.patchValue({
      customIcon: this.selectedIcon
    });
    this.searchIconList = [];
  }

  checkValueisBrand(inputValue) {
    var isvalueBrand = Helpers.brands.find((val) => inputValue.includes(val));
    if (isvalueBrand)
      return true;
    else
      return false;
  }
}
