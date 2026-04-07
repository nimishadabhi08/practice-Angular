import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { ConfigurationTypesModel } from './models/response/configuration-types.model';
import { ConfigurationTypeClass, ConfigurationTypeClassModel } from './models/response/class.model';
import { ConfigurationTypeTabsModel } from './models/response/tabs.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { ConfigurationFieldAttributesModel, getGeneralFieldAttrs } from './models/response/configuration-field-attrs.model';
import { finalize, take } from 'rxjs/operators';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'app-configuration-types',
  templateUrl: './configuration-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ConfigurationTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.CONFIGURATION_TYPE;
  public icon: string = IconList.CONFIGURATION;
  public typeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public typeListModel: ConfigurationTypesModel;
  public types: Type[];
  public classListModel: ConfigurationTypeClassModel;
  public tabListModel: ConfigurationTypeTabsModel;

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

  public renamedContainerType: string = ContainerTypes.CONFIGURATION_TYPE;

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
    this.getClassHeaders();
    this.getTabHeaders();
  }

  ngOnInit() {
  //  this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push({
      option: `Add ${this.renamedContainerType} Type`,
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
      'Icon',
      `Class<a
        href="http://kb.siportal.com/?U=15690106494041"
        target="_blank">(?)</a>`,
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
  }7

  private getTabHeaders() {
    this.tabHeaders = [
      'Configuration Type',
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
      for (let i = 0; i < this.typeListModel.ConfigurationTypes.length; i++) {
        const item = this.typeListModel.ConfigurationTypes[i];
        this.types.push({
          TypeName: item.citName,
          TypeID: item.ConfigObjectTypeID,
          Description: item.Description,
          DeviceTypeSingular: undefined,
          Icon: item.img,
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
    this.addEditTypeModal.show(
      this.containerType,
      this.typeListModel.Dropdowns[1].ObjectTypeClasses,
      null,
      this.typeListModel.Dropdowns[0].ObjectTypeIcons);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(
      this.containerType,
      this.typeListModel.Dropdowns[1].ObjectTypeClasses,
      type,
      this.typeListModel.Dropdowns[0].ObjectTypeIcons);
  }

  public deleteType(type: Type) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.renamedContainerType} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = 'DeleteType';
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public deleteClass(typeClass: ConfigurationTypeClass) {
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

        if (response.Message === `Please select a Configuration Type to move!`) {
          const originalType = {
            OriginalTypeId: id,
            OriginalTypeName: this._deleteItemTypeName
          };

          this.typeToMoveModal.show(this.containerType, response.ConfigObjectTypes, originalType);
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

  private async confirmDeleteClass(id) {
    const data = {
      ItemType: 'ConfigObject',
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

  public addEditClass(typeClass?: ConfigurationTypeClass) {
    if (typeClass) {
      this.addEditClassModal.show(this.containerType, typeClass);
    } else {
      this.addEditClassModal.show(this.containerType);
    }
  }

  public async onAddEditType(event) {
    const data = {
      ItemType: 'ConfigObject',
      Data: {
        ConfigObjectTypeID: event.typeID,
        citName: event.typeGroup.value.typeName,
        Description: event.typeGroup.value.description,
        Icon: event.typeGroup.value.selectedIcon === 'Custom' ? event.typeGroup.value.customIcon : event.typeGroup.value.selectedIcon,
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

  public async onAddEditClass(event) {
    const data = {
      ItemType: 'ConfigObject',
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
      ItemType: 'ConfigObject',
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
    this._service.getObjectTypeFieldAttrs('Configuration', field.TypeID.toString(), field.Type).pipe(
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
      ItemType: 'Configuration',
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
        this._service.getObjectTypeFieldAttrs('Configuration', field.ItemTypeID, field.ItemTypeName).pipe(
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
