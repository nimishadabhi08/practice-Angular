import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { FormsService } from '../forms.service';
import { ToastrService } from 'ngx-toastr';
import { FormModel, FormType, AssignToUser, AssignToGroup, FormEmailSubject, NotifyItem } from '../models/form.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { SectionsModel, Section } from '../models/sections.model';
import { DirectionEnum } from '../models/direction.enum';
import { NotificationEnum } from '../models/notification.enum';
import { EditSectionComponent } from '../edit-section/edit-section.component';
import { Utilities } from '../../../../../services/utilities';
import { FieldsModel, FieldSection, Field } from '../models/fields.model';
import { NotificationsModel } from '../models/notifications.model';
import { AddEditFormFieldComponent } from '../add-edit-form-field/add-edit-form-field.component';
import { finalize } from 'rxjs/internal/operators/finalize';
import { AddEditFieldModel, IconItem, FormSection, FieldType, Icon } from '../models/add-edit-field.model';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-form',
  templateUrl: './add-edit-form.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditFormComponent implements OnInit {
  private _clientId: string;
  private _itemType: string;

  @Output() public getAllFormEmitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditFormModal', { static: true }) public addEditFormModal: ModalDirective;
  @ViewChild('addFieldModal', { static: true }) public addFieldModal: ModalDirective;
  @ViewChild('editSectionModal', { static: true }) public editSectionModal: EditSectionComponent;
  @ViewChild('addEditFormFieldModal', { static: true }) addEditFormFieldModal: AddEditFormFieldComponent;

  public itemId: string;
  public method: string;
  public formModel: FormModel;
  public sectionsModel: SectionsModel;
  public notificationsModel: NotificationsModel;
  public fieldsModel: FieldsModel;
  public optionsInfoText: string;
  public notificationsInfoText: string;

  public editFormGroup: UntypedFormGroup;
  public addSectionGroup: UntypedFormGroup;
  public optionsGroup: UntypedFormGroup;
  public notificationsGroup: UntypedFormGroup;
  public newFormTypeGroup: UntypedFormGroup;

  public formTypeOptions: any[];
  public userOptions: any[];
  public groupOptions: any[];
  public emailSubjectOptions: any[];

  public isAddSectionOpen: boolean;
  public isAddFieldOpen: boolean;
  public directionEnum = DirectionEnum;
  public notificationEnum = NotificationEnum;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  public objectID: number;

  // Add Field box
  public fieldGroup: UntypedFormGroup;
  public addEditFieldModel: AddEditFieldModel;
  public sectionOptions: any[] = [];
  public fieldTypeOptions: any[] = [];
  public iconOptions: any[] = [];
  public pullDownValueError: boolean;
  public addNewFormType: boolean = false;

  get formName(): AbstractControl { return this.editFormGroup.get('formName'); }
  get sectionName(): AbstractControl { return this.addSectionGroup.get('sectionName'); }
  get fieldName(): AbstractControl { return this.fieldGroup.get('fieldName'); }
  get section(): AbstractControl { return this.fieldGroup.get('section'); }
  get fieldType(): AbstractControl { return this.fieldGroup.get('fieldType'); }
  get newFormTypeName(): AbstractControl { return this.newFormTypeGroup.get('newFormTypeName'); }
  get newFormTypeDescription(): AbstractControl { return this.newFormTypeGroup.get('newFormTypeDescription'); }

  canShowuseUserEmailAsSender: boolean = false;

  enableWorkflow: boolean = false;
  showEnableWorkflow: boolean = false;

  public yesSections: any[] = [];
  public noSections: any[] = [];

  selectedCompany: any;
 
  constructor(
    private _formsService: FormsService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private _utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {
    this._itemType = 'Form';
  }

  ngOnInit() {
    this.optionsInfoText = 'Reference <b><a href="http://kb.siportal.com/?U=kjawqC6u" target="_bank">KB - Public Forms Explained</a></b> for more info';
    this.notificationsInfoText = 'Reference <b><a href="http://kb.siportal.com/?U=04ASUgUH" target="_blank">KB - Form Notifications Explained</a></b> for more info';
  }

  public show(clientId: string, method: string, itemId?: string) {
    this.isAddFieldOpen = false;
    this.init(itemId, clientId, method);
    if (method === 'Edit') {
      this.getForm();
    } else {
      this.getRelevantDataToAdd();
    }
    this.addEditFormModal.show();
  }

  private getRelevantDataToAdd() {
    this.formModel = {};
    this.sectionsModel = {};
    this.sectionsModel.SectionList = [];

    this._formsService.getFormTypes().subscribe(response => {
      if (response) {
        response.FormTypes.forEach((formType: FormType) => {
          this.formTypeOptions.push({
            label: formType.FormType,
            value: formType.FormTypeID
          });
        });

        this.editFormGroup.patchValue({
          formType: this.formTypeOptions[0].value
        });
      }
    }, error => {
      this._toastr.error('Error while getting Form Types');
      throw error;
    });
  }

  public onSubmit(closeModal: boolean) {
    if (this.formName.invalid) {

      this.formName.markAsTouched();
      this.formName.updateValueAndValidity();

      throw new Error('formNameError');
    }

    if (this.addNewFormType === true && this.newFormTypeGroup && this.newFormTypeGroup.invalid) {
      this.newFormTypeGroup.markAllAsTouched();
      this.newFormTypeGroup.updateValueAndValidity();

      throw new Error('newFormTypeError');
    }

    //if (!this.selectedCompany || this.selectedCompany.clientId === 0 || this.selectedCompany.clientId === '0') {
    //  this._toastr.error(this.translate.instant('langPleaseprovidecompany'));
    //  return;
    //}

    const data: any = {
      ItemType: this._itemType,
      ItemID: this.itemId ? this.itemId : 0,
      Data: {
        FormName: this.editFormGroup.value.formName,
        Description: this.editFormGroup.value.description,
        ClientID: this.selectedCompany && this.selectedCompany.clientId ? this.selectedCompany.clientId : '',
        Public: this.optionsGroup.value.public,
        PublicOptions: this.optionsGroup.value.requireFormInstanceDetails,
        UseUserEmailAsSender: this.optionsGroup.value.useUserEmailAsSender,
        NotifyAdd: this.notificationsGroup.value.notifyAdd,
        NotifyEdit: this.notificationsGroup.value.notifyEdit,
        SenderEmailAddress: this.notificationsGroup.value.senderEmailAddress,
        EmailSubject: this.notificationsGroup.value.emailSubject,
        Disabled: this.editFormGroup.value.disabled,
        HideEmptyFields: this.editFormGroup.value.hideEmptyFields,
      }
    };

    if (this.addNewFormType === true && this.newFormTypeGroup) {
      data.Data.NewType = this.newFormTypeGroup.value.newFormTypeName;
      data.Data.NewDescription = this.newFormTypeGroup.value.newFormTypeDescription;
      data.Data.FormTypeID = 0;
      this.editFormGroup.patchValue({
        formType: null
      });
    }
    else {
      data.Data.FormTypeID = this.editFormGroup.value.formType ? this.editFormGroup.value.formType:0;
    }

    this._formsService.saveForm(data).subscribe(response => {
      if (response && response.Success) {
        // Clear new form type group
        if (this.newFormTypeGroup && this.addNewFormType === true) {
          this.addNewFormType = false;
          this.newFormTypeGroup.removeControl('newFormTypeName');
          this.newFormTypeGroup.removeControl('newFormTypeDescription');
        }

        if (response.NewID && this.itemId !== response.NewID) {
          this.itemId = response.NewID;
          this._clientId = this.selectedCompany && this.selectedCompany.clientId ? this.selectedCompany.clientId : '0';
          this.method = 'Edit';
        }

        this._toastr.success(response.Message);
        this.getAllFormEmitter.emit();

        if (closeModal) {
          this.close();
        }
        else {
          this.getForm();
        }

      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      if (error.message === 'formNameError') {
        this._toastr.error('Please enter a Form name');
      } else {
        this._toastr.error('Error while saving Form');
        throw error;
      }

    });
  }

  public close() {
    this.addEditFormModal.hide();
  }

  public saveAndClose() {
    this.onSubmit(true);
  }

  public getSections() {
    if (this.method === 'Edit') {
      this._formsService.getSections(this.itemId).subscribe(response => {
        this.sectionsModel = response;
      }, error => {
        this._toastr.error('Error while getting Sections.');
        throw error;
      });
    }
  }

  public getFields() {
    this._formsService.getFields(this.itemId).subscribe(response => {
      if (response && response.Success) {
        this.fieldsModel = response;
        this.refactorFieldIcons();

      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while getting Fields.');
      throw error;
    });
  }

  private refactorFieldIcons() {
    this.fieldsModel.Sections.forEach((fieldSection: FieldSection) => {
      fieldSection.Fields.forEach((field: Field) => {
        if (field.Icon.startsWith('fa ')) {
          field.Icon = field.Icon.substring(3, field.Icon.length);
        }
      });
    });
  }

  public getNotifications() {
    this._formsService.getNotifications(this.itemId).subscribe(response => {
      this.notificationsModel = response;
    }, error => {
      this._toastr.error('Error while getting Notifications');
      throw error;
    });
  }

  private init(itemId: string, clientId: string, method: string) {
    const generalLink = document.getElementById('tabName-General');
    if (generalLink) {
      generalLink.click();
    }

    this.editFormGroup = this._fb.group({
      formName: ['', [Validators.required, Validators.maxLength(250)]],
      description: [''],
      formType: [''],
      disabled: [false],
      hideEmptyFields: [false]
    });

    this.addSectionGroup = this._fb.group({
      sectionName: ['', [Validators.required]],
      sectionDescription: ['']
    });

    this.fieldGroup = this._fb.group({
      fieldName: ['', [Validators.required]],
      fieldDescription: [''],
      section: [''],
      fieldType: [''],
      required: [false],
      icon: [''],
      pullDownValue: ['']
    });

    this.optionsGroup = this._fb.group({
      public: [false],
      requireFormInstanceDetails: [false],
      useUserEmailAsSender: [false]
    });

    this.notificationsGroup = this._fb.group({
      notifyAdd: [false],
      notifyEdit: [false],
      senderEmailAddress: [''],
      user: [''],
      group: [''],
      emailSubject: ['']
    });

    this.formModel = null;
    this.sectionsModel = null;
    this.addEditFieldModel = null;
    this.itemId = itemId;
    this._clientId = clientId;
    this.method = method;
    this.formTypeOptions = [];
    this.userOptions = [];
    this.groupOptions = [];
    this.emailSubjectOptions = [];
    this.sectionOptions = [];
    this.fieldTypeOptions = [];
    this.iconOptions = [];
  }

  private getForm() {
    this._formsService.getForm(this.itemId, this._clientId, this.method).subscribe(response => {
      this.formModel = response;

      this.formModel.Dropdowns[0].FormTypes.forEach((formType: FormType) => {
        this.formTypeOptions.push({
          label: formType.FormType,
          value: formType.FormTypeID
        });

        if (formType.Selected) {
          this.editFormGroup.patchValue({
            formType: formType.FormTypeID
          });
        }
      });

      if (!this.editFormGroup.value.formType) {
        this.editFormGroup.patchValue({
          formType: this.formTypeOptions[0].value
        });
      }

      this.editFormGroup.patchValue({
        hideEmptyFields: this.formModel.HideEmptyFields
      })

      this.formModel.Dropdowns[1].AssignToUsers.forEach((user: AssignToUser) => {
        this.userOptions.push({
          label: user.ContactName,
          value: user.ContactID
        });

        if (user.Selected) {
          this.notificationsGroup.patchValue({
            user: user.ContactID
          });
        }
      });

      this.formModel.Dropdowns[2].AssignToGroups.forEach((group: AssignToGroup) => {
        this.groupOptions.push({
          label: group.GroupName,
          value: group.GroupID
        });

        if (group.Selected) {
          this.notificationsGroup.patchValue({
            group: group.GroupID
          });
        }
      });

      this.formModel.Dropdowns[3].FormEmailSubjects.forEach((emailSubject: FormEmailSubject) => {
        this.emailSubjectOptions.push({
          label: emailSubject.EmailSubject,
          value: emailSubject.EmailSubjectID
        });

        if (emailSubject.Selected) {
          this.notificationsGroup.patchValue({
            emailSubject: emailSubject.EmailSubjectID
          });
        }
      });

      const companyId = this.formModel.ClientID ? this.formModel.ClientID.toString() : '0';

      this.editFormGroup.patchValue({
        formName: this.formModel.FormName,
        description: this.formModel.Description,
        disabled: this.formModel.InOut === null || this.formModel.InOut === true ? false : true
      });


      var useUserEmailAsSender = false;
      if (this.formModel.PublicOptions) {
        this.canShowuseUserEmailAsSender = true;
        useUserEmailAsSender = this.formModel.UseUserEmailAsSender;
      }

      this.optionsGroup.patchValue({
        public: this.formModel.Public,
        requireFormInstanceDetails: this.formModel.PublicOptions,
        useUserEmailAsSender: useUserEmailAsSender
      });

      this.notificationsGroup.patchValue({
        notifyAdd: this.formModel.NotifyAdd,
        notifyEdit: this.formModel.NotifyEdit,
        senderEmailAddress: this.formModel.SenderEmailAddress
      });

      this.selectedCompany = {
        name: this.formModel.clientname,
        clientId: companyId,
      }
    }, error => {
      this._toastr.error('Error while getting Form.');
      throw error;
    });
  }

  public switchAddSection() {
    this.isAddSectionOpen = !this.isAddSectionOpen;
  }

  public switchAddField() {
    this.addEditFieldModel = null;
    this.addField();
  }

  public addSection() {
    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        SectionID: 0,
        SectionName: this.addSectionGroup.value.sectionName,
        Description: this.addSectionGroup.value.sectionDescription
      }
    };

    this._formsService.addEditSection(data).subscribe(response => {
      if (response && response.Success) {
        this.addSectionGroup.reset();
        this.sectionsModel.SectionList = response.SectionList;
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while adding Section.');
      throw error;
    });
  }

  public movePosition(section: Section, direction: DirectionEnum) {
    if (direction === DirectionEnum.Previous
      && this.sectionsModel.SectionList[0].SectionID === section.SectionID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.sectionsModel.SectionList[this.sectionsModel.SectionList.length - 1].SectionID === section.SectionID) {
      return;
    }

    const currentPosition: number =
      this._utilities.getElementPositionInArray(this.sectionsModel.SectionList, 'SectionID', section.SectionID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        SectionID: section.SectionID,
        OrderNumber: desiredPosition
      }
    };

    this._formsService.reOrderSection(data).subscribe(response => {
      if (response && response.Success) {
        this.sectionsModel.SectionList = response.SectionList;
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while changing Section order.');
      throw error;
    });
  }

  public editSection(section: Section) {
    this.editSectionModal.show(section);
  }

  public deleteSection(section: Section) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Section ${section.SectionName}?`;
    this.confirmationMessageHeader = `Delete Section`;
    this.confirmationId = section.SectionID;
    this.confirmationType = 'DeleteSection';
    this.objectID = Number(section.SectionID);
  }

  public deleteField(field: Field) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Field ${field.Name}?`;
    this.confirmationMessageHeader = `Delete Field`;
    this.confirmationId = field.FieldID;
    this.confirmationType = 'DeleteField';
    this.objectID = Number(field.FieldID);
  }

  public deleteNotification(item: NotifyItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Notification ${item.NotifyName}?`;
    this.confirmationMessageHeader = `Delete Notification`;
    this.confirmationId = item.FormNotificationID;
    this.confirmationType = 'DeleteNotification';
    this.objectID = Number(item.FormNotificationID);
  }

  public confirmationEvent(id: number) {
    switch (this.confirmationType) {
      case 'DeleteSection': this.confirmDeleteSection(id);
        break;

      case 'DeleteNotification': this.confirmDeleteNotification(id);
        break;

      case 'DeleteField': this.confirmDeleteField(id);
        break;
    }
  }

  private confirmDeleteSection(id: number) {
    this._formsService.deleteSection(id).subscribe(response => {
      if (response.Status === 'success') {
        this.getSections();
        this._toastr.success('Section deleted successfully');
        this.closeConfirmation();
      } else if (response.Status === 'failure') {
        this._toastr.error(response.Error);
      } else {
        this._toastr.error('Error while deleting Section');
      }
    }, error => {
      this._toastr.error('Error while deleting Section');
      throw error;
    });
  }

  private confirmDeleteField(id) {
    this._formsService.deleteField(id).subscribe(response => {
      if (response && response.Status === 'success') {
        this._toastr.success('Field successfully deleted');

        this.fieldsModel.Sections.forEach((section: FieldSection) => {
          section.Fields = section.Fields.filter((field: Field) => field.FieldID !== id);
        });

        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting Field');
      throw error;
    });
  }

  private confirmDeleteNotification(id: number) {
    this._formsService.deleteNotification(id).subscribe(response => {
      if (response.Status === 'success') {
        this.notificationsModel.NotifyList = this.notificationsModel.NotifyList.filter(i => i.FormNotificationID !== id.toString());
        this._toastr.success('Notification deleted successfully');
        this.closeConfirmation();
      } else {
        this._toastr.error('Error while deleting the Notification');
      }
    }, error => {
      this._toastr.error('Error while deleting the Notification');
      throw error;
    });
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public editSectionConfirm(event) {
    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        SectionID: event.sectionId,
        SectionName: event.sectionName,
        Description: event.sectionDescription
      }
    };

    this._formsService.addEditSection(data).subscribe(response => {
      if (response && response.Success) {
        this.sectionsModel.SectionList = response.SectionList;
        this.editSectionModal.close();
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while editing Section.');
      throw error;
    });
  }

  public copyPermalinkToClipboard() {
    if (!this.formModel.PublicLink) {
      this._toastr.error('Please enable public forms via admin settings > site options > publishing');
      return;
    }

    if (this._utilities.copyToClipboard(this.formModel.PublicLink))
      this._toastr.success('Link Copied');
    else
      this._toastr.error('Error while copying link');
  }

  public exportFormData() {
    const url = '/portal3/ajax-updates/?rID=ExportFormData&Output=File&ID=' + this.itemId;
    window.open(url, '_self');
  }

  public addNotification(notificationType: NotificationEnum) {
    if (!notificationType) {
      return;
    }

    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        Object: notificationType,
        ObjectID: notificationType === this.notificationEnum.Contact
          ? this.notificationsGroup.value.user
          : this.notificationsGroup.value.group
      }
    };

    this._formsService.addNotification(data).subscribe(response => {
      if (response && response.Success) {
        this.notificationsModel.NotifyList = response.NotifyList;
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while adding Notification');
      throw error;
    });
  }

  public addGroup() {

  }

  public save() {
    this.onSubmit(false);
  }

  private addField() {
    this.loader.show();
    this._formsService.getFieldInfo(this.itemId, 0, 0).pipe(
      finalize(() => this.loader.hide()),
    ).subscribe(addEditFieldModel => {
      if (addEditFieldModel) {
        //    this.addEditFieldModel = addEditFieldModel;

    //    addEditFieldModel.Dropdowns[0].FormSections.forEach((item: FormSection) => {
    //      this.sectionOptions.push({
    //        label: item.SectionName,
    //        value: item.SectionID
    //      });

    //      if (item.Selected) {
    //        this.fieldGroup.patchValue({
    //          section: item.SectionID
    //        });
    //      }
    //    });

    //    addEditFieldModel.Dropdowns[1].FieldTypes.forEach((item: FieldType) => {
    //      this.fieldTypeOptions.push({
    //        label: item.FieldTypeName,
    //        value: item.FieldTypeID
    //      });

    //      if (item.Selected) {
    //        this.fieldGroup.patchValue({
    //          fieldType: item.FieldTypeID
    //        });
    //      }
    //    });

    //    addEditFieldModel.Icons.forEach((item: Icon) => {
    //      item.Icons.forEach((iconItem: IconItem) => {
    //        this.iconOptions.push({
    //          label: iconItem.Text,
    //          value: iconItem.Value
    //        });
    //      });
    //    });

    //    this.iconOptions.unshift({
    //      label: 'Select None',
    //      value: ''
    //    });

    //    if (addEditFieldModel.Icon) {
    //      this.fieldGroup.patchValue({
    //        icon: addEditFieldModel.Icon
    //      });
    //    } else {
    //      this.fieldGroup.patchValue({
    //        icon: this.iconOptions[0].value
    //      });
    //    }

    //    if (addEditFieldModel.Name) {
    //      this.fieldGroup.patchValue({
    //        fieldName: addEditFieldModel.Name
    //      });
    //    }

    //    if (addEditFieldModel.Description) {
    //      this.fieldGroup.patchValue({
    //        fieldDescription: addEditFieldModel.Description
    //      });
    //    }

    //    this.fieldGroup.patchValue({
    //      required: addEditFieldModel.Required ? true : false
    //    });
        this.addEditFormFieldModal.show(addEditFieldModel, false);
      }
    }, error => {
      this._toastr.error('Error while getting Field Info');
      throw error;
    });
  }

  public moveFieldPosition(section: FieldSection, fieldId: string, direction: DirectionEnum) {
    const fieldIdAsNumber = Number(fieldId);

    if (direction === DirectionEnum.Previous
      && Number(section.Fields[0].FieldID) === fieldIdAsNumber) {
      return;
    } else if (direction === DirectionEnum.Next
      && Number(section.Fields[section.Fields.length - 1].FieldID) === fieldIdAsNumber) {
      return;
    }

    const currentPosition: number =
      this._utilities.getElementPositionInArray(section.Fields, 'FieldID', fieldId) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        SectionID: section.SectionID,
        FieldID: fieldIdAsNumber,
        OrderNumber: desiredPosition
      }
    };

    this._formsService.reOrderField(data).subscribe(response => {
      if (response && response.Success) {
        this.fieldsModel.Sections = response.Sections;
        this.refactorFieldIcons();
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while changing Field order.');
      throw error;
    });
  }

  public editField(sectionId: string, field: any) {
    this.loader.show();
    this._formsService.getFieldInfo(this.itemId, sectionId, field.FieldID).pipe(
      finalize(() => this.loader.hide()),
    ).subscribe(addEditFieldModel => {
      if (addEditFieldModel) {
        this.addEditFormFieldModal.show(addEditFieldModel, true);
      }
    }, error => {
      this._toastr.error('Error while getting Field Info');
      throw error;
    });
  }

  public addEditFormField(event) {
    const data = {
      ItemType: this._itemType,
      ItemID: this.itemId,
      Data: {
        SectionID: event.form.section,
        FieldID: event.fieldId,
        FieldName: event.form.fieldName,
        Description: event.form.fieldDescription,
        FieldType: event.form.fieldType,
        Required: event.form.required,
        Options: event.options,
        Icon: event.form.icon,
        YesNoSections: event.YesNoSections,
        PullDownSections: event.PullDownSections,
        AllowHTML: event.AllowHTML,
        DefaultValue: event.DefaultValue,
        FilterObjects: event.FilterObjects,
        Objects: event.Objects,
        HideSectionsIfNoValueSelected: event.HideSectionsIfNoValueSelected,
        IncludeTime: event.form.IncludeTime
      }
    };

    this.loader.show();
    this._formsService.saveField(data).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success) {
        this.getFields();
        this._toastr.success(response.Message);
        this.addEditFormFieldModal.close();

        this.fieldGroup.reset();
        this.fieldGroup.patchValue({
          fieldName: '',
          fieldDescription: '',
          section: '0',
          fieldType: '0',
          required: false,
          icon: '',
          pullDownValue: ''
        });
        //this.options = [];

      } else if (response && response.Success === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while saving Field');
      throw error;
    });
  }

  public moveFieldValuePosition(pullDownOption: any, direction: DirectionEnum) {

    if (direction === DirectionEnum.Previous
      && this.addEditFieldModel.Options[0].Option === pullDownOption.Option) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.addEditFieldModel.Options[this.addEditFieldModel.Options.length - 1].Option === pullDownOption.Option) {
      return;
    }

    const currentPosition: number =
      this._utilities.getElementPositionInArray(this.addEditFieldModel.Options, 'Option', pullDownOption.Option) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;
    this._utilities.moveElementInArray(this.addEditFieldModel.Options, currentPosition - 1, desiredPosition - 1);
  }

  onRequireFormInstanceDetailsChange() {
    if (!this.optionsGroup.value.requireFormInstanceDetails) {
      this.canShowuseUserEmailAsSender = false;
      this.optionsGroup.patchValue({
        useUserEmailAsSender: false
      });
    }
    else {
      this.canShowuseUserEmailAsSender = true;
    }
  }

  /**
   * Callback for adding a new form type
   */
  showNewFormTypeOptions() {
    this.addNewFormType = true;

    // Initialize form group
    this.newFormTypeGroup = this._fb.group({
      newFormTypeName: ['', [Validators.required]],
      newFormTypeDescription: ['']
    });
  }

  /**
   * Callback for cancel the form for adding new form type.
   */
  cancelNewFormType() {
    this.addNewFormType = false;
  }
  getPublicValue() {
    this.formModel.Public = this.optionsGroup.value.public;
    if (!this.optionsGroup.value.public)
      return false;
    else {
      this.onSubmit(false);
      return true;
    }
  }
}
