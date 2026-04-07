import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { ContactTypesModel } from './models/response/device-types.model';
import { ContactTypeClassModel, ContactTypeClass } from './models/response/class.model';
import { ContactTypeTabsModel } from './models/response/tabs.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { ContactFieldAttributesModel, getGeneralFieldAttrs } from './models/response/contact-field-attrs.model';
import { finalize, take } from 'rxjs/operators';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SkillTypesModel } from '../skill-types/models/response/skill-types.model';
import { TranslateService } from '@ngx-translate/core';
import { AddEditAttributeOptionModal } from '../components/add-edit-attribute-option/add-edit-attribute-option.component';
import { ContactActions } from './models/contact-actions.enum';
import { ContactGroupsService } from '../contact-groups/service/contact-groups.service';
import { ContactGroup } from '../contact-groups/models/response/contact-groups.model';
import { SharedService } from '../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { Table } from 'primeng/table';
import { PrintListModalComponent } from '../../../../shared/print-list/print-list.component';
import { AddEditContactGroupComponent } from '../contact-groups/add-edit-contact-group/add-edit-contact-group.component';
import { Utilities } from '../../../../services/utilities';
import { ViewMode } from '../contact-groups/models/view-mode.enum';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'app-contact-types',
  templateUrl: './contact-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ContactTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.CONTACT_TYPE;
  public icon: string = IconList.CONTACT;
  public typeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('addEditAttributeOptionModal', { static: true }) public addEditAttributeOptionModal: AddEditAttributeOptionModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('addEditContactGroupModal', { static: true }) addEditContactGroupModal: AddEditContactGroupComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public typeListModel: ContactTypesModel;
  public skillTypeListModel: SkillTypesModel;
  public types: Type[];
  public skillTypes: Type[];
  public classListModel: ContactTypeClassModel;
  public tabListModel: ContactTypeTabsModel;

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

  IconList = IconList;
  ContactActions = ContactActions;
  ContainerTypes = ContainerTypes;
  ViewMode = ViewMode;
  contactGroupsModel: any;

  // Table related variables
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'GroupName', header: 'Contact Group', name: 'GroupName', sort: 'asc', selected: true },
    { field: 'options', header: 'Options', name: 'options', selected: true }
  ];
  objectList: ContactGroup[];
  paginatedObjectList: any;
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any;
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  numPages: number = 1;
  length: number = 0;
  perPageList: any = [10, 25, 50, 100];
  current_user: any;
  public renamedContainerType: string = ContainerTypes.CONTACT_TYPE;
  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private translate: TranslateService,
    private contactGroupsService: ContactGroupsService,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private sidebarService:SidebarService
  ) {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
    this.getClassHeaders();
    this.getTabHeaders();
   // this.getSkillTypes();
    //this.getContactGroups();

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngOnInit() {
  //  this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push({
      option: Helpers.renameObject(this.translate.instant('langAddContactType')),
      icon: 'fa fa-edit',
      value: ContactActions.ADD_CONTACT_TYPE,
    },
      {
        option: this.translate.instant('langAddClass'),
        icon: 'fa fa-edit',
        value: ContactActions.ADD_CLASS,
      },
      {
        option: this.translate.instant('langAddSkillType'),
        icon: 'fa fa-edit',
        value: ContactActions.ADD_SKILL_TYPE,
      },
      {
        option: Helpers.renameObject(this.translate.instant('langAddContactGroup')),
        icon: 'fa fa-edit',
        value: ContactActions.ADD_CONTACT_GROUP,
      },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: "ADD_CREDENTIAL_TYPE",
      });
  }

  public onOptionClick(option) {
    switch (option.value) {
      case ContactActions.ADD_CONTACT_TYPE:
        this.addType();
        break;

      case ContactActions.ADD_CLASS:
        this.addEditClass();
        break;

      case ContactActions.ADD_SKILL_TYPE:
        this.addSkillType();
        break;
      case ContactActions.ADD_CONTACT_GROUP:
        this.addContactGroup();
        break;
      case 'ADD_CREDENTIAL_TYPE':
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

  addContactGroup() {
    this.addEditContactGroup(ViewMode.Add);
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
      'Contact Info',
      'Assigned Devices',
      'Skills',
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
      for (let i = 0; i < this.typeListModel.ContactTypes.length; i++) {
        const item = this.typeListModel.ContactTypes[i];
        this.types.push({
          TypeName: item.ContactType,
          TypeID: item.ContactTypeID,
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

  /**
   * Get skill types (copied from skill-types.component.ts)
   */
  public async getSkillTypes() {
    try {
      this.loader.show();

      const response = await this._service.getAttributeOptions(ContainerTypes.SKILL_TYPE).toPromise();

      this.skillTypeListModel = response;

      this.skillTypes = [];
      for (let i = 0; i < this.skillTypeListModel.SkillTypes.length; i++) {
        const item = this.skillTypeListModel.SkillTypes[i];
        this.skillTypes.push({
          TypeName: item.SkillType,
          TypeID: item.SkillTypeID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langGetSkillTypesError'));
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

  public addSkillType() {
    this.addEditAttributeOptionModal.show(ContainerTypes.SKILL_TYPE);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(
      this.containerType,
      this.typeListModel.Dropdowns[1].ObjectTypeClasses,
      type,
      this.typeListModel.Dropdowns[0].ObjectTypeIcons);
  }

  /**
   * Edits a skill type.
   * 
   * @param type is the type to be edited
   */
  public editSkillType(type: Type) {
    this.addEditAttributeOptionModal.show(ContainerTypes.SKILL_TYPE, type);
  }

  public deleteType(type: Type, confirmationType: ContactActions, containerType: ContainerTypes) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${Helpers.renameObject(containerType)} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${Helpers.renameObject(containerType)} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = confirmationType;
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public deleteClass(typeClass: ContactTypeClass) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Class ${typeClass.Name}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = typeClass.ClassID.toString();
    this._confirmationType = ContactActions.DELETE_CLASS;
    this._objectID = Number(typeClass.ClassID);
    this._deleteClassName = typeClass.Name ? typeClass.Name : '';
  }

  public confirmationEvent(val) {
    switch (this._confirmationType) {
      case ContactActions.DELETE_CONTACT_TYPE: this.confirmDeleteType(val);
        break;

      case ContactActions.DELETE_CLASS: this.confirmDeleteClass(val);
        break;

      case ContactActions.DELETE_SKILL_TYPE: this.confirmDeleteSkillType(val);
        break;

      case ContactActions.DELETE_CONTACT_GROUP: this.confirmDeleteObject(val);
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

        if (response.Message === `Please select a Contact Type to move!`) {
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

  private async confirmDeleteSkillType(id) {
    const data = {
      ItemType: ContainerTypes.SKILL_TYPE,
      Data: {
        SkillTypeID: id,
        SkillType: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getSkillTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langSkillTypeDeleteError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error(this.translate.instant('langSkillTypeDeleteError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteClass(id) {
    const data = {
      ItemType: 'Contact',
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

  public addEditClass(typeClass?: ContactTypeClass) {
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
        ContactTypeID: event.typeID,
        ContactType: event.typeGroup.value.typeName,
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
    this._service.getObjectTypeFieldAttrs('Contact', field.TypeID.toString(), field.Type).pipe(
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
      ItemType: 'Contact',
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
        this._service.getObjectTypeFieldAttrs('Contact', field.ItemTypeID, field.ItemTypeName).pipe(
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
   * Edits a skill type (copied from skill-type.component.ts).
   * 
   * @param event is the event associated with the edit event
   */
  public async onAddEditSkillType(event) {
    const data = {
      ItemType: ContainerTypes.SKILL_TYPE,
      Data: {
        SkillTypeID: event.typeID,
        SkillType: event.typeGroup.value.typeName,
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getSkillTypes();

        if (response.Message) {
          this._toastr.success(response.Message);
        }
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langSkillTypeSavedError'));
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditAttributeOptionModal.close();
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langSkillTypeSavedError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  //
  // Functions related to Contact Groups functionality
  //

  /**
   * Get the contact groups data (copied from contact-groups.component.ts).
   */
  public async getContactGroups(): Promise<void> {
    try {
      this.loader.show();

      const response = await this.contactGroupsService.getCompanyGroups().toPromise();

      this.contactGroupsModel = response;

    //  this.contactGroupsModel.ContactGroups.shift();
      this.itemsPerPage = this.sharedService.itemsPerPage;
      this.objectList = this.contactGroupsModel.ContactGroups;
      this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
      this.filteredObjectList = this.objectList;
      this.length = this.objectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);

    } catch (error) {
      this._toastr.error(`Error while getting Contact Groups.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public changeFilter(config: any): void {
    this.config = config;
    try {
      this.filteredObjectList = this.utilities.searchCombined(config, this.objectList);
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this._toastr.error('Error while changing filter.');
      throw err;
    }
  }

  public printList(): void {
    this.utilities.printList();
  }

  public closed(): void {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this.utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this.utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedContactGroupsColumns', JSON.stringify(columns));
  }

  public visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changePage(event): void {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  public onPageLengthChange(event): void {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public viewGroupMembers(contactGroup: ContactGroup) {
    this.addEditContactGroupModal.show(ViewMode.View, contactGroup);
  }

  public deleteObject(contactGroup: ContactGroup) {
    this.isConfirmation = true;
    this.confirmationMessage = `${this.translate.instant('langConfirmContactGroup')} (${contactGroup.GroupName})`;
    this.confirmationMessageHeader = this.translate.instant('langDeleteContactGroup');
    this.confirmationId = contactGroup.ContactGroupID;
    this._confirmationType = ContactActions.DELETE_CONTACT_GROUP;
    this._objectID = Number(contactGroup.ContactGroupID);
  }

  private async confirmDeleteObject(val: number) {
    try {
      const data = {
        ItemType: 'Contact',
        ItemID: val,
        Data: {}
      };

      const response = await this.contactGroupsService.deleteContactGroup(data).toPromise();

      if (response.Status === true) {
        this.getContactGroups();
        this._toastr.success(response.Message);
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while deleting Company Group.`);
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error(`Error while deleting Company Group.`);
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  addEditContactGroup(viewMode: ViewMode, contactGroup?: ContactGroup) {
    this.addEditContactGroupModal.show(viewMode, contactGroup);
  }
  changeLeftMenuByDefault(event) {
    var data = { ItemType: this.containerType, Data: { ListAllInLeftMenuByDefault: event.target.checked} }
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
