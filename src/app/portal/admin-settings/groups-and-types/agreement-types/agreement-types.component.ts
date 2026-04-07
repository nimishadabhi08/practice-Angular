import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AgreementTypesModel } from './models/response/agreement-types.model';
import { AgreementTypeClass, AgreementTypeClassModel } from './models/response/class.model';
import { AgreementTypeTabsModel } from './models/response/tabs.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { AgreementSubTypesModel } from './models/response/agreement-subtypes.model';
import { SubTypeModel } from './models/sub-type.model';
import { AddEditSubTypeModal } from '../components/add-edit-sub-type/add-edit-sub-type.component';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { finalize, take } from 'rxjs/operators';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { AgreementFieldAttributesModel, getGeneralFieldAttrs } from './models/response/agreement-field-attrs.model';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';


@Component({
  selector: 'app-agreement-types',
  templateUrl: './agreement-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AgreementTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.AGREEMENT_TYPE;
  public icon: string = IconList.AGREEMENT;
  public typeHeaders: string[];
  public subTypeHeaders: string[];  
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditSubTypeModal', { static: true }) public addEditSubTypeModal: AddEditSubTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public   typeListModel: AgreementTypesModel;
  public subtTypeListModel: AgreementSubTypesModel;
  public types: Type[];
  public subTypes: SubTypeModel[];
  public classListModel: AgreementTypeClassModel;
  public tabListModel: AgreementTypeTabsModel;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  private _confirmationType: string = '';
  private _objectID: number;
  private _deleteItemTypeName: string;
  private _deleteClassName: string;
  public options: any[] = [];
  fieldAttributes: FieldAttributesModel;
  isVendorTab: boolean = false;
  public renamedContainerType: string = ContainerTypes.AGREEMENT_TYPE;

  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private sidebarService: SidebarService
  ) {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
    this.getSubTypeHeaders();
    this.getClassHeaders();
    this.getTabHeaders();
  }

  ngOnInit() {
   // this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push({
      option: `Add ${this.renamedContainerType} Type`,
      icon: 'fa fa-edit',
      value: 'true'
    },
    {
      option: `Add ${this.renamedContainerType} Subtype`,
      icon: 'fa fa-edit',
      value: 'true'
    },
    {
      option: 'Add Class',
      icon: 'fa fa-edit',
      value: 'true'
      },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: "ADD_CREDENTIAL_TYPE",
      });
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add ${this.renamedContainerType} Type`:
        this.addType();
        break;

      case `Add ${this.renamedContainerType} Subtype`:
        this.addSubType();
        break;

      case 'Add Class':
        this.addEditClass();
        break;
      case 'Add Credential Type':
        this.addCredentialType();
        break;
    }
  }

  addCredentialType() {

    const elements = document.getElementsByClassName('nav-link active');
    for (let i = 0; i < elements.length; i++) {
      elements[i].className = 'nav-link';
    }
    const tabElements = document.getElementsByClassName('tab-pane btn-eye active');
    for (let i = 0; i < tabElements.length; i++) {
      tabElements[i].className = 'tab-pane btn-eye';
    }

    if (document.getElementById('tab-credential_type-detail'))
      document.getElementById('tab-credential_type-detail').className = 'nav-link show active';
    if (document.getElementById('tab-credential-types'))
      document.getElementById('tab-credential-types').className = 'tab-pane show active';
    this.credentialTypesSection.getCredentials();
    this.credentialTypesSection.addCredential();
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      `${this.renamedContainerType} Types`,
      'Default Description',
      `Class<a
        href="http://kb.siportal.com/?U=15690106494041"
        target="_blank">(?)</a>`,
      'Options'
    ];
  }

  private getSubTypeHeaders() {
    this.subTypeHeaders = [
      'SubType',
      'Type',
      'Options'
    ];
  }

  private getClassHeaders() {
    this.classHeaders = [
      'Class',
      'Description',
      'Icon',
      'Options'
    ];
  }

  private getTabHeaders() {
    this.tabHeaders = [
      'Agreement Type',
      'Relationships',
      'Notes - Editor',
      'Folders',
      'Interaction',
      'Credentials',
      'Sheets',
      'Drawings'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getTypes(this.containerType).toPromise();
      this.typeListModel = response;
      this.typeListModel.Title = Helpers.renameObject(this.typeListModel.Title);

      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.typeListModel.AgreementTypes.length; i++) {
        const item = this.typeListModel.AgreementTypes[i];
        this.types.push({
          TypeName: item.AgreementType,
          TypeID: item.AgreementTypeID,
          Description: item.Description,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: Number(item.ClassID),
          ClassName: item.ClassName
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Types.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getSubTypes() {
    try {
      this.loader.show();
      const response = await this._service.getSubTypes(this.containerType).toPromise();
      this.subtTypeListModel = response;

      this.subTypes = [];
      for (let i = 0; i < this.subtTypeListModel.SubTypes.length; i++) {
        const item = this.subtTypeListModel.SubTypes[i];
        this.subTypes.push({
          SubTypeName: item.AgreementSubTypeName,
          SubTypeID: item.AgreementSubTypeID,
          TypeID: item.AgreementTypeID,
          TypeName: item.AgreementType
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Subtypes.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getClass() {
    try {
      this.loader.show();

      const response = await this._service.getClasses(this.containerType).toPromise();
      this.classListModel = response;      
    } catch (error) {      
      this._toastr.error(`Error while getting ${this.renamedContainerType} Type Class.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getTabs() {
    try {
      this.loader.show();

      const response = await this._service.getTabs(this.containerType).toPromise();
      this.tabListModel = response;      
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Type Tabs.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public addType() {
    this.addEditTypeModal.show(this.containerType, this.typeListModel.Dropdowns[1].ObjectTypeClasses);
  }

  public async addSubType() {
    if (!this.subtTypeListModel) {
      await this.getSubTypes();
    }
    
    this.addEditSubTypeModal.show(this.containerType, this.subtTypeListModel.Dropdowns[0].ObjectTypes);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(this.containerType, this.typeListModel.Dropdowns[1].ObjectTypeClasses, type);
  }

  public editSubType(subType: SubTypeModel) {
    this.addEditSubTypeModal.show(this.containerType, this.subtTypeListModel.Dropdowns[0].ObjectTypes, subType);
  }

  public deleteType(type: Type) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.containerType} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.containerType} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = 'DeleteType';
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public deleteSubType(subType: SubTypeModel) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.renamedContainerType} Subtype ${subType.SubTypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Subtype`;
    this.confirmationId = subType.SubTypeID.toString();
    this._confirmationType = 'DeleteSubType';
    this._objectID = subType.TypeID;
    this._deleteItemTypeName = subType.SubTypeName ? subType.SubTypeName : '';
  }

  public deleteClass(typeClass: AgreementTypeClass) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Class ${typeClass.Name}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = typeClass.ClassID.toString();
    this._confirmationType = 'DeleteClass';
    this._objectID = Number(typeClass.ClassID);
    this._deleteClassName = typeClass.Name ? typeClass.Name : '';
  }

  public confirmationEvent(val) {
    switch (this._confirmationType) {
      case 'DeleteType': this.confirmDeleteType(val);
        break;

      case 'DeleteSubType': this.confirmDeleteSubType(val);
      break;

      case 'DeleteClass': this.confirmDeleteClass(val);
        break;
    }
  }

  private async confirmDeleteType(id) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: id,
        ItemTypeName: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message, null, { timeOut: 5000 });

        if (response.Message === `Please select a ${this.renamedContainerType} Type to move!`) {
          const originalType = {
            OriginalTypeId: id,
            OriginalTypeName: this._deleteItemTypeName
          };

          const types = `${this.containerType}Types`;
          this.typeToMoveModal.show(this.containerType, response[types], originalType);
        }
      } else {
        this._toastr.error('Error while deleting Type');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Type');
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteSubType(id) {
    const data = {
      ItemType: this.containerType,
      Data: {
        AgreementSubTypeID: id,
        AgreementSubTypeName: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteSubType(data).toPromise();

      if (response.Success === true) {
        this.getSubTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while deleting Subtype');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Subtype');
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteClass(id) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ClassID: id,
        ClassName: this._deleteClassName
      }
    };

    try {
      const response = await this._service.deleteClass(data).toPromise();

      if (response.Success === true) {
        this.getClass();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while deleting Class');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Class');
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this._confirmationType = '';
  }

  public addEditClass(typeClass?: AgreementTypeClass) {
    if (typeClass) {
      this.addEditClassModal.show(this.containerType, typeClass);
    } else {
      this.addEditClassModal.show(this.containerType);
    }
  }

  public async onAddEditType(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        AgreementTypeID: event.typeID,
        AgreementType: event.typeGroup.value.typeName,
        Description: event.typeGroup.value.description,
        ClassID: event.typeGroup.value.selectedClass
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
        GlobalConstants.typeChange = true;

        if (event.closeModal) {
          this.addEditTypeModal.close();
        }
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Type.`);
        console.log('response: ', response);
      }

         
    } catch (error) {
      this._toastr.error(`Error while saving Type.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onAddEditSubType(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        AgreementSubTypeID: event.subTypeID,
        AgreementSubTypeName: event.typeGroup.value.subTypeName,
        AgreementTypeID: event.typeGroup.value.selectedType
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveSubType(data).toPromise();

      if (response.Success === true) {
        this._toastr.success(response.Message);
        this.loader.hide();
        this.getSubTypes();
      } else if (response.Success === false) {
        this._toastr.error(response.Message);

        if (response.Message === 'Failed to save Agreement Sub Type. Please select Agreement Type!') {
          event.closeModal = false;  
        }

      } else {
        this._toastr.error(`Error while saving Subtype.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditSubTypeModal.close();          
      }      
    } catch (error) {
      this._toastr.error(`Error while saving Subtype.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onAddEditClass(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ClassID: event.classID,
        Name: event.classGroup.value.className,
        Description: event.classGroup.value.description,
        Icon: event.classGroup.value.icon,
        ListAllInLeftMenuByDefault: event.ListAllInLeftMenuByDefault
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveClass(data).toPromise();

      if (response.Success === true) {
        this.getClass();
        this.sidebarService.forceLeftMenuRefresh();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Class.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditClassModal.close();          
      }      
    } catch (error) {
      this._toastr.error(`Error while saving Class.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async switchTab(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: event.ItemTypeID,
        TabName: event.TabName,
        Hide: event.Hide
      }
    };

    try {
      this.loader.show();

      const response = await this._service.switchTab(data).toPromise();

      if (response.Success === true) {
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while updating Type Tab.`);
        console.log('response: ', response);
      }      
    } catch (error) {
      this._toastr.error(`Error while updating Type Tab.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSelectedTypeToMove(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: event.originalType.OriginalTypeId,
        ItemTypeName: event.originalType.OriginalTypeName,
        MoveToItemTypeID: event.typeToMoveGroup.value.selectedType,
        MoveToItemTypeName: event.moveToItemTypeName
      }
    };

    try {
      const response = await this._service.deleteType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while moving Type');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Type');
      throw error;
    } finally {
      this.typeToMoveModal.close();
    }
  }

  public async getFieldAttributes() {
    try {
      this.loader.show();
      const response = await this._service.getFieldAttributes(this.containerType).toPromise();
      this.fieldAttributes = getGeneralFieldAttrs(response);
    }
    catch(err) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Field Attributes.`);
      throw err;
    }
    finally {
      this.loader.hide();
    }
  }

  async onEditFields(field: FieldAttribute) {
    this.loader.show();
    this._service.getObjectTypeFieldAttrs('Agreement', field.TypeID.toString(), field.Type).pipe(
      take(1),
      finalize(() => this.loader.hide())
    ).subscribe((fieldAttrs) => {
      fieldAttrs.TypeID = field.TypeID.toString();
      this.editFieldAttrsModal.show(fieldAttrs, field);
    },
    (err) => {
      console.error(err);
    })
  }

  onFieldChange(field: FieldTypeAttrChangeModel) {
    this.loader.show();

    const data: FieldTypeAttrPostModel = {
      ItemType: 'Agreement',
      Data: {
        AttributeType: field.Attribute,
        ItemTypeID: parseInt(field.ItemTypeID),
        FieldName: field.FieldName,
        FieldTitle: field.FieldTitle,
      }
    }

    this._service.saveObjectTypeField(data).pipe(
      take(1),
      finalize(() => this.loader.hide())
    ).subscribe((res) => {
      if (res.Success === true) {
        this._toastr.success(res.Message);
        this.getFieldAttributes();
      }
      else {
        this._toastr.error(res.Message);
        this._service.getObjectTypeFieldAttrs('Agreement', field.ItemTypeID, field.ItemTypeName).pipe(
          take(1),
        ).subscribe((fieldAttrs) => {
          fieldAttrs.TypeID = field.ItemTypeID;
          this.editFieldAttrsModal.reload(fieldAttrs);
        },
        (err) => {
          console.error(err);
        })
      }
    },
    (err) => {
      this._toastr.error(err);
      console.error(err);
    })
  }
  changeLeftMenuByDefault(event) {
    var data = { ItemType: this.containerType, Data: { ListAllInLeftMenuByDefault: event.target.checked } }
    this.sharedService.updateObjectTypeListAllInLeftMenuByDefault(data).subscribe((res) => {
      if (res && res.Success) {
        if (event.target.checked)
          this._toastr.success(res.Message);
        else
          this._toastr.warning(res.Message);

        this.sidebarService.forceLeftMenuRefresh();
      }
    });
  }
}
