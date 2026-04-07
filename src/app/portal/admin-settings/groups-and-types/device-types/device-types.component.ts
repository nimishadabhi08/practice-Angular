import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { DeviceTypesModel } from './models/response/device-types.model';
import { DeviceTypeClassModel, DeviceTypeClass } from './models/response/class.model';
import { DeviceTypeTabsModel } from './models/response/tabs.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { DeviceFieldAttributesModel, getGeneralFieldAttrs } from './models/response/device-field-attrs.model';
import { finalize, take } from 'rxjs/operators';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { LoaderService } from '../../../../components/loader/loader.service';
import { ServerServicesTypesModel } from '../server-services/models/response/server-services-types.model';
import { AddEditAttributeOptionModal } from '../components/add-edit-attribute-option/add-edit-attribute-option.component';
import { TranslateService } from '@ngx-translate/core';
import { DeviceOptionActions } from './models/device-option-actions.enum';
import { DeviceManagementProtocolsComponent } from '../device-management-protocols/device-management-protocols.component';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'app-device-types',
  templateUrl: './device-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DeviceTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.DEVICE_TYPE;
  public icon: string = IconList.DEVICE;
  public serviceIcon: string = IconList.IP_NETWORK;
  public typeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('addEditAttributeOptionModal', { static: true }) public addEditAttributeOptionModal: AddEditAttributeOptionModal;
  @ViewChild('device_management_protocols') public device_management_protocols: DeviceManagementProtocolsComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public typeListModel: DeviceTypesModel;
  public types: Type[];
  public serviceTypes: Type[];
  public classListModel: DeviceTypeClassModel;
  public tabListModel: DeviceTypeTabsModel;
  public serviceTypeListModel: ServerServicesTypesModel;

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

  isMakeTab: boolean = false;
  isModelTab: boolean = false;
  isDomainTab: boolean = false;
  isOSTab: boolean = false;
  isServicesTab: boolean = false;

  DeviceOptionActions = DeviceOptionActions;
  ContainerTypes = ContainerTypes;

  public renamedContainerType: string = ContainerTypes.DEVICE_TYPE;

  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService: SharedService,
    private sidebarService: SidebarService
  ) {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
    this.getClassHeaders();
    this.getTabHeaders();
    //this.getServiceTypes();
  }

  ngOnInit() {
  //  this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push({
      option: `Add ${this.renamedContainerType} Type`,
      icon: 'fa fa-edit',
      value: DeviceOptionActions.ADD_DEVICE_TYPE,
    },
      {
        option: 'Add Class',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_CLASS,
      },
      //{
      //  option: this.translate.instant('langAddServerService'),
      //  icon: 'fa fa-edit',
      //  value: DeviceOptionActions.ADD_SERVER_SERVICE,
      //},
      {
        option: 'Add MGMT Protocol',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_DEVICE_PROTOCOL,
      },
      {
        option: 'Add Make',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_MANUFACTURER,
      },
      {
        option: 'Add Model',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_MODEL,
      },
      {
        option: 'Add Operating System',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_OS,
      },
      {
        option: 'Add Domain',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_DOMAIN,
      },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: DeviceOptionActions.ADD_CREDENTIAL_TYPE,
      }
    );
  }

  public onOptionClick(option) {
    switch (option.value) {
      case DeviceOptionActions.ADD_DEVICE_TYPE:
        this.addType();
        break;

      case DeviceOptionActions.ADD_CLASS:
        this.addEditClass();
        break;

      case DeviceOptionActions.ADD_SERVER_SERVICE:
        this.addServerService();
        break;
      case DeviceOptionActions.ADD_DEVICE_PROTOCOL:
        this.addDeviceProtocol();
        break;
      case DeviceOptionActions.ADD_MANUFACTURER:
        this._toastr.warning(this.translate.instant('langAddDeviceMakeError'));
        break;
      case DeviceOptionActions.ADD_MODEL:
        this._toastr.warning(this.translate.instant('langAddDeviceModelError'));
        break;
      case DeviceOptionActions.ADD_OS:
        this._toastr.warning(this.translate.instant('langAddDeviceOSError'));
        break;
      case DeviceOptionActions.ADD_DOMAIN:
        this._toastr.warning(this.translate.instant('langAddDeviceDomainError'));
        break;
      case DeviceOptionActions.ADD_CREDENTIAL_TYPE:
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

  addDeviceProtocol() {

    const elements = document.getElementsByClassName('nav-link active');
    for (let i = 0; i < elements.length; i++) {
      elements[i].className = 'nav-link';
    }
    const tabElements = document.getElementsByClassName('tab-pane btn-eye active');
    for (let i = 0; i < tabElements.length; i++) {
      tabElements[i].className = 'tab-pane btn-eye';
    }

    if (document.getElementById('tab-management-ptotocols-detail'))
      document.getElementById('tab-management-ptotocols-detail').className = 'nav-link show active';
    if (document.getElementById('tab-management-protocols'))
      document.getElementById('tab-management-protocols').className = 'tab-pane show active';
    this.device_management_protocols.getTypes();
    this.device_management_protocols.addType();
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      `${this.renamedContainerType} Types`,
      'Default Description',
      'Type (Singular)',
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
  }

  private getTabHeaders() {
    this.tabHeaders = [
      `${this.renamedContainerType} Type`,
      'Hardware',
      'Purchasing',
      'Network Interfaces',
      'Management',
      'Services',
      'Switch Ports',
      'Configurations',
      `${this.renamedContainerType} Configuration`,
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
      for (let i = 0; i < this.typeListModel.DeviceTypes.length; i++) {
        const item = this.typeListModel.DeviceTypes[i];
        this.types.push({
          TypeName: item.DeviceType,
          TypeID: item.DeviceTypeID,
          Description: item.Description,
          DeviceTypeSingular: item.DeviceTypeCingular,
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

  /**
   * Get Server Services types (copied from server-services.component.ts).
   */
  public async getServiceTypes() {
    try {
      this.loader.show();

      const response = await this._service.getAttributeOptions(ContainerTypes.SERVER_SERVICE).toPromise();

      this.serviceTypeListModel = response;

      this.serviceTypes = [];
      for (let i = 0; i < this.serviceTypeListModel.ServerServices.length; i++) {
        const item = this.serviceTypeListModel.ServerServices[i];
        this.serviceTypes.push({
          TypeName: item.ServiceName,
          TypeID: item.ServiceNameID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting Server Services.`);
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

  public addServerService() {
    this.addEditAttributeOptionModal.show(ContainerTypes.SERVER_SERVICE);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(
      this.containerType,
      this.typeListModel.Dropdowns[1].ObjectTypeClasses,
      type,
      this.typeListModel.Dropdowns[0].ObjectTypeIcons);
  }

  /**
   * Edit Service Type
   */
  public editServiceType(type: Type) {
    this.addEditAttributeOptionModal.show(ContainerTypes.SERVER_SERVICE, type);
  }

  public deleteType(type: Type, confirmationType: DeviceOptionActions, containerType: ContainerTypes) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${Helpers.renameObject(containerType)} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${Helpers.renameObject(containerType)} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = confirmationType;
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public deleteClass(typeClass: DeviceTypeClass) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Class ${typeClass.Name}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = typeClass.ClassID.toString();
    this._confirmationType = DeviceOptionActions.DELETE_CLASS;
    this._objectID = Number(typeClass.ClassID);
    this._deleteClassName = typeClass.Name ? typeClass.Name : '';
  }

  public confirmationEvent(val) {
    switch (this._confirmationType) {
      case DeviceOptionActions.DELETE_DEVICE_TYPE: this.confirmDeleteType(val);
        break;
      case DeviceOptionActions.DELETE_CLASS: this.confirmDeleteClass(val);
        break;
      case DeviceOptionActions.DELETE_SERVICE_TYPE: this.confirmDeleteServiceType(val);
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

  private async confirmDeleteServiceType(id) {
    const data = {
      ItemType: ContainerTypes.SERVER_SERVICE,
      Data: {
        ServiceNameID: id,
        ServiceName: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langServerServiceDeleteError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error(this.translate.instant('langServerServiceDeleteError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteClass(id) {
    const data = {
      ItemType: 'Device',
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

  public addEditClass(typeClass?: DeviceTypeClass) {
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
        DeviceTypeID: event.typeID,
        DeviceType: event.typeGroup.value.typeName,
        Description: event.typeGroup.value.description,
        DeviceTypeCingular: event.typeGroup.value.deviceTypeSingular,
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
    catch (err) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Field Attributes.`);
      throw err;
    }
    finally {
      this.loader.hide();
    }
  }

  async onEditFields(field: FieldAttribute) {
    this.loader.show();
    this._service.getObjectTypeFieldAttrs('Device', field.TypeID.toString(), field.Type).pipe(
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
      ItemType: 'Device',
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
        this._service.getObjectTypeFieldAttrs('Device', field.ItemTypeID, field.ItemTypeName).pipe(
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

  /**
   * Add a service type.
   * 
   * @param event is the event associated with the service type to be saved
   */
  public async onAddEditServiceType(event) {
    const data = {
      ItemType: ContainerTypes.SERVER_SERVICE,
      Data: {
        ServiceNameID: event.typeID,
        ServiceName: event.typeGroup.value.typeName,
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getServiceTypes();

        if (response.Message === `${ContainerTypes.SERVER_SERVICE} Saved.`) {
          this._toastr.success(this.translate.instant('langServerServiceSaved'));
        } else {
          this._toastr.success(response.Message);
        }
         
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langServerServiceSavedError'));
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditAttributeOptionModal.close();
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langServerServiceSavedError'));
      throw error;
    } finally {
      this.loader.hide();
    }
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
