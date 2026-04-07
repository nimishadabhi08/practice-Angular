import {
  Component,
  Input,
  ViewChild,
  Output,
  EventEmitter,
  HostListener,
  AfterViewChecked,
  OnInit,
  ChangeDetectorRef,

} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { EditKeysModalComponent } from './edit-keys/edit-keys.component';
import { LayoutService } from '../../layout/layout.service';
import { CustomTemplateService } from './custom-template.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ActivatedRoute, Router } from '@angular/router';
import { DateFormatService } from '../../services/date-format.service';
import { FieldValue } from '../models/field-value.model';
import { AddObjectFieldComponent } from '../add-object-field/add-object-field.component';
import { Helpers } from '../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AddNewOptionComponent } from './add-new-option/add-new-option.component';
import { MatSelect } from '@angular/material/select';
import { CustomTemplateSection, Field, FieldType, FieldUpdate } from '../models/custom-template.model';
import { SharedService } from '../shared.service';
import { Utilities } from '../../services/utilities';
import { map } from 'rxjs/operators';
import { LoaderService } from '../../components/loader/loader.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { AppConfig } from '../../app.config';
import md from 'markdown-it';
import { DatePipe } from '@angular/common';

declare let moment: any;
declare let $: any;

@Component({
  selector: 'custom-template',
  templateUrl: './custom-template.template.html',
  styleUrls: ['./custom-template.style.scss'],
})

export class CustomTemplateComponent implements OnInit, AfterViewChecked {
  @Output() public navigateToO365Event: EventEmitter<any> = new EventEmitter<string>();
  @Output() templateFieldsUpdate = new EventEmitter<FieldUpdate[]>();
  @Output() public toogleClickEvent: EventEmitter<any> = new EventEmitter<string>();
  @Output() public templateEmit: EventEmitter<any> = new EventEmitter<string>();
  moment = moment;
  key: any;
  value: any;
  isAddkeyValue: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  searchValue: string = '';
  searchResult: any[] = [];
  isSearch: any;
  isUpload: boolean = false;
  currentField: any;
  user: any;
  isShowResult: boolean = false;
  portalObjects: any;
  fasIcon: boolean;
  isShowFieldPassword: boolean = false;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  showPassword: any = -1;
  showOtherInput: boolean = false;

  isSpreadsheetFullscreen: boolean = false;
  @Input() templates: CustomTemplateSection[] = null;
  templateData: any[] = [];
  templateSections: CustomTemplateSection[] = null;
  private updates: FieldUpdate[] = [];

  @Input() ShowInGeneralTab: false;
  @Input() type: string = '';
  @Input() Id: number;
  @Input() clientId: number;
  @Input() templateId: number = 0;
  @Input() displayType: string;
  @Input() tabName: string;
  @Input() activeTabId: number;
  @Input() activeTabName: string;
  @Input() shouldPreload: boolean = false;
  @Input() companyName: string;
  @Input() formID: string = '';
  @Input() CustomTemplatePortalObject = [];

  @Output() confirm: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() cancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() loaded = new EventEmitter<CustomTemplateSection[]>();

  @ViewChild('editKeysModal', { static: true }) editKeysModal: EditKeysModalComponent;
  @ViewChild('AddObjectFieldComponent', { static: true }) AddObjectFieldComponent: AddObjectFieldComponent;
  @ViewChild('addNewOptionModal', { static: true }) addNewOptionModal: AddNewOptionComponent;
  @ViewChild('multiSelectField') multiSelect: MatSelect;
  isAfterViewChecked: boolean = false;
  sheetMode?: 'edit' | 'read';
  selectedField: Field;

  private requestedTemplateData = false;
  loading: boolean;

  @Input() isPublic: boolean = false;
  config: any;
  optionShow: boolean = true;
  Permalink: any;
  current_user: any;
  sectionID: any;
  displayPasswordField: boolean = false;
  constructor(
    protected utilities: Utilities,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private layoutService: LayoutService,
    private customTemplateService: CustomTemplateService,
    private router: Router,
    public sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private translate: TranslateService,
    private loader: LoaderService,
    private _config: AppConfig,
    private cdr: ChangeDetectorRef,
    private helpers: Helpers,
    private route: ActivatedRoute,
    private datePipe: DatePipe
  ) {
    this.getDateTimeFormat();

    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (localStorage.getItem('isPorts') === 'true')
      this.fasIcon = true;
    else
      this.fasIcon = false;

    this.config = _config.getConfig();

    this.route.queryParams.subscribe(params => {
      this.Permalink = params['Permalink'];
    });
  }

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (event.target.id) {
      if (event.target.id.indexOf('searchCompany') == -1) {
        this.isSearch = '';
        this.searchValue = '';
      }
    } else {
      this.isSearch = '';
      this.searchValue = '';
    }

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  checkReadOnly(name) {
    return (this.tabName == 'DNS Info' &&
      (name == 'Primary A Records' || name == 'MX Records' || name == 'NS Records' || name == '"TXT Records' || name == 'SOA Records'));
  }

  ngAfterViewChecked(): void {
    if ((this.shouldPreload && this.templateId && this.requestedTemplateData === false)
      || (this.templateId && this.activeTabId && this.activeTabId === this.templateId && this.requestedTemplateData === false)) {

      this.templateSections = this.templates;
      if (this.templateSections && !this.displayType) {
        this.setTextAreaHeigth(this.templateSections);
      }
      this.requestedTemplateData = true;
      if (this.type != "FormInstance")
        this.getCustomTemplates();
      else {
        this.prepareTemplate(this.templateSections);
        this.showHideSections();
        this.showHideSectionsForPullDown();
        this.templateEmit.emit(this.templateSections);
        this.getFieldOption();
      }
    }
  }

  validate(name, val, type, id, field) {
    switch (type) {
      case 'decimal':
        if (!(/^[.\d]+$/.test(val)) && val && val != '') {
          this.toastr.clear();
          this.toastr.error(this.translate.instant('langInvalidValueForDecimalType') + name);
          return;
        }

        this.onChange(val, field);
        break;
      case 'int':
        if (!(/^-?(0|[1-9]\d*)?$/.test(val)) && val && val != '') {
          this.toastr.clear();
          this.toastr.error(this.translate.instant('langInvalidValueForIntergerType') + name);
        }

        this.onChange(val, field);
        break;
    }

  }

  showAddKeyValueForm(field: Field) {
    this.isAddkeyValue = true;
    this.selectedField = field;
  }

  closeAddKeyValueForm(field: Field) {
    this.isAddkeyValue = false;
    this.selectedField = null;
  }

  addKey(field) {
    if (!field.FieldValue || field.FieldValue == '') {
      field.FieldValue = [];
    }
    field.FieldValue.push({
      keyId: field.FieldValue.length + 1,
      key: this.key,
      value: this.value
    });
    this.onChange(field.FieldValue, field);

    this.isAddkeyValue = false;
    this.key = '';
    this.value = '';
    this.toastr.success(this.translate.instant('langKeyAddedSuccess'));
  }

  editKey(event, field) {
    this.currentField = field;
    this.editKeysModal.show(event, field);
  }

  editKeyConfirm(val) {
    this.currentField = val;
    const data = JSON.parse(localStorage.getItem('templateData'));
    const index = data.findIndex(x => x.templateId == this.templateId);
    const tab = data[index].sections;

    if (index > -1) {
      tab.filter(x => {
        x.Fields.filter(y => {
          if (y.FieldID == this.currentField.FieldID)
            y.FieldValue = this.currentField.FieldValue;
        });
      });
      // let tabIndex = tab.findIndex(x => x.FieldID == this.currentField.FieldID)
      // tab[tabIndex].FieldValue = this.currentField.FieldValue
    }

    localStorage.setItem('templateData', JSON.stringify(data));
    this.toastr.success(this.translate.instant('langKeyEditedSuccess'));
  }

  deleteKey(event, field) {
    this.currentField = field;
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete key ?';
    this.confirmationMessageHeader = 'Delete Key';
    this.confirmationId = event.keyId;
    this.confirmationType = 'Key';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Key':
        this.deleteKeyConfirmation(val);
        break;
      case 'Object':
        this.deleteObjectConfirmation(val);
        break;
    }
  }

  deleteKeyConfirmation(val) {
    if (val) {
      this.currentField.FieldValue = this.currentField.FieldValue.filter(x => x.keyId != val);
      this.onChange(this.currentField.FieldValue, this.currentField);
    }

    this.closeConfirmation();
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  search(searchValue) {
    setTimeout(() => {
      this.loader.show();
      const searchType = 'ALL';
      this.layoutService.search(searchValue, searchType
      ).subscribe(response => {
        this.searchResult = response;
        this.isShowResult = true;
        this.loader.hide();
      }, error => {
        console.log('error', error);
      });
    }, 100);
  }

  selectcompany(field, result, isPublic?) {
    this.loader.show();
    if (field.FieldValue == '' || field.FieldValue == null) {
      field.FieldValue = [];
    }
    const obj = {
      ObjectItemClientID: result.clientId,
      ObjectItemID: result.id,
      ObjectItemName: result.name,
      ObjectItemType: result.itemType,
      ObjectItemURL: result.url,
      ItemType: this.type
    };

    this.customTemplateService.addObject(this.Id, field.FieldID, obj,isPublic)
      .subscribe(response => {
        if (response.Error) {
          this.toastr.error(response.Error);
        } else {
          field.FieldValue.push(response);
          this.onChange(field.FieldValue, field);
          // const data = JSON.parse(localStorage.getItem('templateData'));
          // if (data) {
          //   const index = data.findIndex(x => x.templateId == this.templateId);
          //   const tab = data[index].sections;
          //   if (index > -1) {
          //     tab.filter(x => {
          //       x.Fields.filter(y => {
          //         if (y.FieldID == field.FieldID)
          //           y.FieldValue.push(response);
          //       });
          //     });
          //     // let tabIndex = tab.findIndex(x => x.FieldID == field.FieldID);
          //     // tab[tabIndex].FieldValue = field.FieldValue;
          //   }
          // }
          // localStorage.setItem('templateData', JSON.stringify(data));
          this.toastr.success(this.translate.instant('langObjectAddedSuccess'));
        }
        this.loader.hide();
      }, error => {
        this.toastr.error(error);
        this.loader.hide();
        throw error;
      });

    this.searchResult = [];
    this.isShowResult = false;
    this.isSearch = '';
    this.searchValue = '';
  }

  removeObject(event, field) {
    this.portalObjects = field;
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete object?';
    this.confirmationMessageHeader = 'Delete Portal Object';
    this.confirmationId = event.ObjectID;
    this.confirmationType = 'Object';
  }

  deleteObjectConfirmation(val) {
    if (val) {
      this.loader.show();
      this.customTemplateService.removeObject(val, this.type, this.isPublic, this.Permalink)
        .subscribe(response => {
          if (response) {
            if (response.Delete == 'Success') {
              this.portalObjects.FieldValue = this.portalObjects.FieldValue.filter(x => x.ObjectID != val);
              this.toastr.success(this.translate.instant('langPortalDeleteSuccess'));
            } else {
              this.toastr.error(this.translate.instant('langUnableDeletePortal'));
            }

          }
          this.loader.hide();
        }, error => {
          this.toastr.error(error);
          this.loader.hide();
          throw error;
        });
    }
    this.closeConfirmation();
  }

  uploadFile(event, field) {
    if (this.isPublic)
      this.loading = true;
    else
      this.loader.show();
    const file = event.files[0];
    const formData: FormData = new FormData();
    formData.append('file', file, file.name);
    const Id = this.type + '-' + this.Id + '-' + field.FieldID + '-1';

    this.customTemplateService.uploadFile(this.clientId, Id, formData, this.isPublic).subscribe(response => {
      if (response) {
        if (response.Status == 'OK') {
          if (field.FieldValue) {
            field.FieldValue.FileName = file.name;
          } else {
            field.FieldValue = { FileName: file.name };
          }
          this.isUpload = false;
          this.onChange(field.FieldValue, field);
          this.toastr.success(this.translate.instant('langFileUploadSuccess'));

        } else
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
      } else
        this.toastr.error(this.translate.instant('langFileUploadFailed'));
      if (this.isPublic)
        this.loading = false;
      else
        this.loader.hide();
    }, error => {
      if (this.isPublic)
        this.loading = false;
      else
        this.loader.hide();
      this.toastr.error(this.translate.instant('langFileUploadFailed'));
      throw error;
    });
  }

  setOtherOptionEnabled(field) {
    this.optionShow = false;
    for (const section of this.templateSections) {
      for (const f of section.Fields) {
        if (f.FieldID === field.FieldID) {
          this.addNewOptionModal.show(f);
          f.ShowOtherInput = true;
          if (this.multiSelect) {
            this.multiSelect.close();
          }
        }
      }
    }
  }

  disableOtherOption(field) {
    for (const section of this.templateSections) {
      for (const f of section.Fields) {
        if (f.FieldID === field.FieldID) {
          f.ShowOtherInput = false;
        }
      }
    }
  }

  onMultiSelectChange(field) {
    var value = [];

    for (const x of field.MFieldValue) {
      value.push(x.label);
    }

    field.FieldValue = value;

    this.onChange(field.FieldValue, field);
  }

  onWeekDaySelectChange(field) {
    var value = [];

    for (const x of field.MFieldValue) {
      value.push(x.value);
    }

    field.FieldValue = value;

    this.onChange(field.FieldValue, field);
  }

  onTimePickerChange(data) {
    for (const section of this.templateSections) {
      for (var field of section.Fields) {
        if (field.FieldID === data.FieldID) {
          this.onTimeRangeChange(field);
        }
      }
    }
  }


  onTimeRangeChange(field) {
    field.FieldValue = field.FieldValueFrom + "<ac>" + field.FieldValueTo;
    this.onChange(field.FieldValue, field);
  }

  disableMessage(displayType) {

    if (displayType == 'view') {
      this.toogleClickEvent.emit();
    }
  }

  async onChange(value: any, field: Field, cat?) {
    let convertedValue: any;

    // If it exists on the updates array, then update.
    // If not, create.
    if (value == undefined && value == null && (field.FieldType == FieldType.Date || field.FieldType == FieldType.TimeRange)) {
      this.sendFieldUpdate(null, field);
    }
    if (value !== undefined && value !== null && field.FieldType != FieldType.Drawing) {
      if (field.FieldType === FieldType.Option) {
        const selectedOption = value[value.selectedIndex];
        convertedValue = selectedOption.value;
        if (value) {
          if (selectedOption.value === '--OTHER--') {
            this.setOtherOptionEnabled(field);
          }
          else {
            this.disableOtherOption(field);
          }
          convertedValue = value;
        }
      }
      else if (field.FieldType === FieldType.MultiSelect) {
        if (value && value.find(o => o === '--OTHER--')) {
          this.setOtherOptionEnabled(field);
        }
        else {
          this.disableOtherOption(field);
        }


        convertedValue = value;
      }
      else {
        convertedValue = value;
      }

      if (field.FieldType == FieldType.Hyperlink) {
        if (convertedValue) {
          await this.helpers.parseURLMetaData(convertedValue).then(function (metaData) {
            field.MetaData = metaData;
          })
        }
        else
          field.MetaData = "";
      }

      this.showHideSections();
      this.showHideSectionsForPullDown();
      this.sendFieldUpdate(convertedValue, field);
    }
  }

  /**
   * Sends the current event to the parent component for updates on template fields.
   * 
   * @param value is the final value of the field to update
   * @param field is the field model
   */
  sendFieldUpdate(value: any, field: Field) {
    const fieldName = `field${field.FieldID}`;
    const index = this.updates.findIndex(u => u.FieldID === fieldName);
    //if (field['optionsList'] && value !='--OTHER--') {
    //  field['optionsList'].push({ label: value, value: value});
    //}
    if (index >= 0) {
      for (const u of this.updates) {
        if (u.FieldID === fieldName) {
          u.TemplateID = this.templateId;
          u.Value = value;
          u.Field = { ...field, FieldValue: value, MetaData: field.MetaData };
        }
      }
    }
    else {
      this.updates.push({
        TemplateID: this.templateId,
        FieldID: fieldName,
        Value: value,
        Field: { ...field, FieldValue: value, MetaData: field.MetaData },
      });
    }

    // Emit to the parent component
    this.templateFieldsUpdate.next(this.updates);
  }

  openSearch(val) {
    this.searchResult = [];
    this.isShowResult = false;
    this.isSearch = val;
  }

  showFieldPassword(field) {
    if (this.displayPasswordField) {
      this.showPassword = field.FieldID;
    } else {
      if (field.FieldValue && (field.FieldValue.Password || field.FieldValue.DecryptedPassword)) {
        this.isShowFieldPassword = true;
        this.showPassword = field.FieldID;
        if (field.FieldValue.Key) {
          this.customTemplateService.getFieldPassword(
            this.Id, this.type, 'Template', field.FieldID, field.FieldValue.isUniCode, field.FieldValue.Key)
            .subscribe(response => {
              if (response) {
                if (response.Success) {
                  if (response.Password) {
                    field.FieldValue.DecryptedPassword = response.Password;
                    field.FieldValue.ReadOnly = false;
                    this.onChange(field.FieldValue, field);
                  }
                } else {
                  this.toastr.error(response.Message);
                }
                this.isShowFieldPassword = false;
              }
            }, error => {
              this.isShowFieldPassword = false;
              this.toastr.error(error);
              throw error;
            });
        }
      }
    }
  }

  getKeyName(field: any) {
    let name = 'Key';

    try {
      if (field.Option && field.Option != '') {
        const option = JSON.parse(field.Option);
        if (option.Key)
          name = option.Key;
      }
    }
    catch (err) {
    }

    return name;
  }

  getValueName(field: any) {
    let name = 'Value';

    try {
      if (field.Option && field.Option != '') {
        const option = JSON.parse(field.Option);
        if (option.Value)
          name = option.Value;
      }
    }
    catch (err) {

    }

    return name;
  }

  getDateTimeFormat() {
    if (this.isPublic == false) {
      this._dateFormatService.getDateFormat()
        .subscribe(response => {
          this.dateFormatForMoment = response.DatePickerFormat;
          this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        });
    }
    else {
      this.dateFormatForMoment = "M/D/YYYY";
      this.dateFormatForNg2Datetime = this.dateFormatForMoment.toLowerCase();
    }
  }

  public navigateToO365(link: string) {
    this.navigateToO365Event.emit(link);
  }

  showHideSections() {

    const fields = [];
    let toHide = [];
    let oldSchema = false;

    if (!this.templateSections) {
      return;
    }

    // Obtain the Fields
    for (const section of this.templateSections) {
      section.Visible = true;
      for (const field of section.Fields) {
        if (field.FieldType === 'bool') {
          fields.push(field);
        }
      }
    }

    // The logic that will use here is to hide only the sections that are present in the contrary section.
    // It means, if true, hide the different sections on the NoSections property and viceversa.
    for (const field of fields) {
      try {
        var yesNoSections = null;
        if (field.YesNoSections)
          yesNoSections = JSON.parse(field.YesNoSections);

        if (yesNoSections) {
          yesNoSections.YesSections.forEach((yesSection) => {
            var existingNoSection = yesNoSections.NoSections.filter(noSection => noSection.id === yesSection.id);
            if (existingNoSection.length == 0) {
              yesNoSections.NoSections.push({
                id: yesSection.id,
                hide: "1"
              })
            }
          });

          yesNoSections.NoSections.forEach((noSection) => {
            var existingYesSection = yesNoSections.YesSections.filter(yesSection => yesSection.id === noSection.id);
            if (existingYesSection.length == 0) {
              yesNoSections.YesSections.push({
                id: noSection.id,
                hide: "1"
              })
            }
          });
        }

        // Obtain the difference of arrays. Here we will have only the sections to hide.
        if (yesNoSections && yesNoSections.YesSections && yesNoSections.NoSections) {
          if (field.FieldValue === true) {
            toHide.push(...yesNoSections.YesSections.filter(x => {
              if (typeof x === 'object') {
                const { id } = x;
                return !yesNoSections.NoSections.includes(ys => ys.id === id);
              }
              else {
                oldSchema = true;
                return !yesNoSections.NoSections.includes(x);
              }
            }));
          }
          else {

            toHide.push(...yesNoSections.NoSections.filter(x => {
              if (typeof x === 'object') {
                const { id } = x;
                return !yesNoSections.YesSections.includes(ns => ns.id === id);
              }
              else {
                oldSchema = true;
                return !yesNoSections.YesSections.includes(x);
              }
            }));
          }
        }
      }
      catch (err) {
        console.error(err);
      }
    }

    var toHideOldSchema = [];
    var toHideNewSchema = [];

    for (const h of toHide) {
      if (typeof h === 'object' && h !== null) {
        toHideNewSchema.push(h);
      }
      else
        toHideOldSchema.push(h);
    }

    // Apply the Visible property to the templateSections.
    for (const s of this.templateSections) {
      if (toHideOldSchema.length > 0) {
        if (toHideOldSchema.includes(s.SectionID.toString())) {
          s.Visible = false;
        }
      }
      if (toHideNewSchema.length > 0) {
        for (const h of toHideNewSchema) {
          if (h.hide == "0" && h.id == s.SectionID.toString()) {
            s.Visible = false;
          }
        }
      }
    }

    this.cdr.detectChanges();

    this.appendClientIDToAllLinks();
  }

  public navigateToObject(field: FieldValue): string[] {
    let url = '/app/';
    switch (field.ObjectItemType) {
      case 'Account':
        url += 'accounts';
        break;

      case 'Agreement':
        url += 'agreements';
        break;

      case 'Cabinet':
        url += 'cabinets';
        break;

      case 'Configuration':
        url += 'configurations';
        break;

      case 'ConfigItem':
        url += 'configurations';
        break;

      case 'Contact':
        url += 'contacts';
        break;

      case 'Company':
        url += 'companies';
        break;

      case 'Device':
        url += 'devices';
        break;

      case 'Document':
        url += 'documents';
        break;

      case 'Facility':
        url += 'facilities';
        break;

      case 'IPNetwork':
        url += 'ipnetworks';
        break;

      case 'KB':
        url += 'kbs';
        break;

      case 'Site':
        url += 'sites';
        break;
    }

    if (field.ObjectItemType === 'Company') {
      url = url + '/' + field.ObjectItemID;
    } else {
      url = url + '/' + field.ObjectItemClientID + '/' + field.ObjectItemID;
    }

    return [url];
  }

  public openAddObjectFieldModal(field) {
    var id;
    if (this.type == "FormInstance")
      id = this.formID;
    else
      id = this.templateId;
   
    this.AddObjectFieldComponent.show(field, id, this.isPublic, this.Permalink);
  }

  public addObject(event) {
    this.AddObjectFieldComponent.close();

    const object = {
      clientId: event.clientId,
      id: event.form.value.object,
      name: event.form.value.objectName,
      itemType: event.form.value.objectType,
      url: ''
    };

    this.selectcompany(event.field, object, event.isPublic);
  }

  textAreaAdjust(id) {
    const textArea = document.getElementById(`${id}`);
    if (textArea) {
      textArea.style.overflow = 'hidden';
      if (textArea.scrollHeight > 100)
        textArea.style.minHeight = textArea.scrollHeight + 'px';
    }
  }


  collapseSection(section) {
    section.collapse = !section.collapse;
    // this.cdRef.detectChanges();
  }

  ngOnInit(): void {
    // if (this.templateId != 0 && this.ShowInGeneralTab) {
    //   this.getCustomTemplates();
    // }

    this.getDateTimeFormat();
  }

  /**
   * Request the templates data from the backend.
   */
  getCustomTemplates() {
    this.loader.show();

    this.sharedService.getCustomTemplates(this.templateId, this.Id, this.type, this.isPublic)
      .subscribe(response => {
        if (response) {
          if (response['Login'] == 'Failed') {
            this.router.navigate(['/login']);
          } else {
            this.prepareTemplate(response);
            this.templateSections = [...response];
            if (this.templateSections && !this.displayType) {
              this.setTextAreaHeigth(this.templateSections);
            }
            this.showHideSections();
            this.showHideSectionsForPullDown();
            this.templateEmit.emit(this.templateSections);
            this.loaded.next(this.templateSections);
            this.getFieldOption();
          }

          this.loader.hide();
        }
      }, error => {
        this.loader.hide();
        console.log('error', error);
      });
  }

  prepareTemplate(response) {
    for (const x of response) {
      if (this.type == "Device") {
        if (x.SectionName === "Ports")
          localStorage.setItem('isPorts', 'true');
        else
          localStorage.setItem('isPorts', 'false');
      }

      for (const y of x.Fields) {
        
        if (y.FieldType == 'sheet') {
          y['sheetUrl'] = this.getSheetLinkToDisplay(y);
        }
        if (y.FieldType == 'drawdiagram') {
          if (y.FieldValue == "" || y.FieldValue == "null")
            y.FieldValue = null;
          y['diagramUrl'] = this.getDiagramLinkToDisplay(y);
        }
        if (y.Icon)
          y.Icon = y.Icon.replace("fa ", "");
        if (y.FieldType == 'date') {
          if (y.FieldValue || y.defaultValue) {
            y.FieldValue = y.FieldValue ? new Date(y.FieldValue) : new Date(y.defaultValue);
            y.Display = true;
          }
        }
        if (y.FieldType == 'object') {
          if (!y.FieldValue) {
            y.FieldValue = [];
          }
        }
        if (y.FieldType == 'password') {
          if (!y.FieldValue) {
            y.FieldValue = { Password: '' };
          }
        }
        if (y.FieldType === FieldType.Bool) {
          this.onChange(y.FieldValue, y);
          if (y.Notes)
            y['displayNote'] = true;
          else
            y['displayNote'] = false;


          if (y.StartTime) {
            var indexOfSecondColon = y.StartTime.indexOf(':', y.StartTime.indexOf(':') + 1);
            var trimmedDateString = y.StartTime.substring(0, indexOfSecondColon);
            y.StartTime = trimmedDateString;
          }

          if (y.EndTime) {
            var indexOfSecondColon = y.EndTime.indexOf(':', y.EndTime.indexOf(':') + 1);
            var trimmedDateString = y.EndTime.substring(0, indexOfSecondColon);
            y.EndTime = trimmedDateString;
          }

          if (y.FieldValue == '1' || y.FieldValue == 'true' || y.FieldValue == true )
            y.FieldValue = true; 
          else if (y.FieldValue == '0' || y.FieldValue == 'false' || y.FieldValue == false)
            y.FieldValue = false;

        }

        if (y.FieldType === FieldType.MultiSelect) {

          var values = [];
          for (const x of y.FieldValues) {
            values.push({
              label: x,
              value: x
            })
          }

          y.FieldValues = values


          if (!y.FieldValue || y.FieldValue.length === 0) {
            y.FieldValue = [];
            y.MFieldValue = [];
          }
          else {
            y.MFieldValue = [];

            var _values = [];

            for (const x of y.FieldValue[0].split(',')) {

              var canAdd = false;

              for (const z of y.FieldValues) {
                if (z.value == x) {
                  canAdd = true
                }
              }

              if (canAdd) {
                _values.push(x);
                y.MFieldValue.push({
                  label: x,
                  value: x
                });
              }
            }

            y.FieldValue = _values;//y.FieldValue[0].split(',');

          }
        }
        if (y.FieldType === FieldType.TimeRange) {
          if (y.FieldValue) {
            y.FieldValueFrom = "";
            y.FieldValueTo = "";

            var timeRange = y.FieldValue.split('<ac>');
            if (timeRange.length > 0) {
              if (timeRange.length >= 1) {
                if (timeRange[0]) {
                  if (!this.displayType) {
                    y.FieldValueFrom = this.getDate(timeRange[0]);
                  }
                  else {
                    y.FieldValueFrom = timeRange[0];
                  }
                }
                if (timeRange[1]) {
                  if (!this.displayType) {
                    y.FieldValueTo = this.getDate(timeRange[1]);
                  }
                  else {
                    y.FieldValueTo = timeRange[1];
                  }
                }
              }
              else {
                if (!this.displayType) {
                  y.FieldValueFrom = this.getDate(timeRange[0]);
                }
                else {
                  y.FieldValueFrom = timeRange[0];
                }
              }
            }

          }
        }
        if (y.FieldType === FieldType.WeekDay) {

            y.FieldValues = Utilities.weekDayList();

          if (!y.FieldValue) {
            y.FieldValue = [];
            y.MFieldValue = [];
          }
          else {
            y.MFieldValue = [];
            var selected = ""


            var selectedValues = y.FieldValue.split(',');
            selectedValues = selectedValues.sort();

            for (const x of selectedValues) {
              var existing = Utilities.weekDayList().filter(i => i.value.toString() === x);
              if (existing.length > 0) {
                selected += existing[0].label + ","
                y.MFieldValue.push({
                  label: existing[0].label,
                  value: existing[0].value
                });
              }
            }

            if (selected != "")
              selected = selected.substr(0, selected.length - 1);

            if (this.displayType)
              y.FieldValue = selected.split(',');
            else
              y.FieldValue = y.FieldValue.split(',');
          }
        }

        this.sendFieldUpdate(y.FieldValue, y);
      }
    }

  }

  applyGeneratePassword(field, password) {
    field.FieldValue.DecryptedPassword = password;
    this.onChange(field.FieldValue, field);
  }

  setFieldLocalStorage(field) {

    var localStorageFieldId = 'field_' + this.templateId + "_" + this.type + "_" + this.Id + "_" + field.FieldID;
    const updatedField = localStorage.getItem(localStorageFieldId) != '' ? JSON.parse(localStorage.getItem(localStorageFieldId)) : undefined;
    //if (!updatedField)
    localStorage.setItem('field_' + this.templateId + "_" + this.type + "_" + this.Id + "_" + field.FieldID, JSON.stringify(field));
  }

  getSheetLink(SheetID) {
    var id = SheetID + "_" + Math.random();
    return btoa(id);
  }

  getDrawingLink(DrawingID) {
    var id = DrawingID + "_" + Math.random();
    return btoa(id);
  }



  /**
   * Request a password from the server.
   * 
   * @param field is the field to parse the password from
   * @returns an Observable with the 
   */
  getPassword$(field: Field) {
    return this.customTemplateService.getFieldPassword(
      this.Id, this.type, 'Template', field.FieldID, field.FieldValue.isUniCode, field.FieldValue.Key)
      .pipe(
        map(response => {
          let password = null;

          if (response) {
            if (response.Success) {
              if (response.Password !== 'ERROR') {
                password = response.Password;
              }
            } else {
              this.toastr.error(response.Message);
            }
            this.isShowFieldPassword = false;
          }

          return password;
        })
      );
  }

  /**
   * Obtains the unencrypted password from backend and copies into the clipboard.
   * 
   * @param field is the field to request the password from
   */
  copyToClipboard(field: Field) {
    if (field.FieldType === FieldType.Password && field.FieldValue && (field.FieldValue.Password || field.FieldValue.DecryptedPassword)) {
      if (field.FieldValue.Key) {
        if (this.displayPasswordField == true) {
          this.utilities.copyToClipboardMessage(field.FieldValue.DecryptedPassword, this.translate.instant('langCopiedPasswordToClipboard'));
        }
        else {
          this.getPassword$(field)
            .subscribe(password => {
              if (password) {
                this.utilities.copyToClipboardMessage(password, this.translate.instant('langCopiedPasswordToClipboard'));
              }
              else {
                this.toastr.warning(this.translate.instant('langCopiedPasswordToClipboardError'));
              }
            }, error => {
              console.error(error);
              this.toastr.error(this.translate.instant('langCopiedPasswordToClipboardError'));
            });
        }
      }
      else {
        this.toastr.error(this.translate.instant('langCopiedPasswordToClipboardError'));
      }
    }
    else {
      this.toastr.error(this.translate.instant('langPasswordDoesNotExist'));
    }
  }

  getTemplateData() {
    this.loader.show();
    // this.templates = [];
    // Helpers.handleTemplateData(this.Id);
    localStorage.removeItem('isError');

    this.sharedService.getCustomTemplates(this.templateId, this.Id, this.type).subscribe(response => {
      if (response) {
        if (response['Login'] == 'Failed') {
          this.router.navigate(['/login']);
        } else {
          for (const x of response) {
            for (const y of x.Fields) {
              if (y.FieldType == 'date') {
                if (y.FieldValue) {
                  y.FieldValue = new Date(y.FieldValue);
                }
              }
              if (y.FieldType == 'object') {
                if (!y.FieldValue) {
                  y.FieldValue = [];
                }
              }
              if (y.FieldType == 'password') {
                if (!y.FieldValue) {
                  y.FieldValue = { Password: '' };
                }
              }
            };
          };

          // Helpers.handleTemplateResponse(response, tabId, this.account.AccountID, "Account");
          this.templates = response;
        }
        this.loader.hide();
      }
    }, error => {
      this.loader.hide();
      console.log('error', error);
    });
  }

  appendClientIDToAllLinks() {
    setTimeout(function () {
      if (GlobalConstants.clientId) {
        var querystring = 'ClientID=' + GlobalConstants.clientId;
        $(".custom-template").find('a').each(function () {
          if ($(this).attr("data-add-cid") == undefined) {
            var parent=$(this).parent();
            var href = $(this).attr('href');

            if (href && (parent && parent[0].className!='descriptionText')) {
              href += (href.match(/\?/) ? '&' : '?') + querystring;

              if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
                if (href.indexOf("/v4/app/") >= 0) {
                  href = href.replace("/v4/app/", "/app/");
                }
              }

              $(this).attr('href', href);
              $(this).attr('data-add-cid', true);
            }
          }

        });
      }
    }, 500);
  }

  addOtherValue(field: any): Observable<any> {
    this.loader.show();
    let obs: Observable<any>;
    let fieldValues = [];

    if (field.FieldValues) {
      field.FieldValues.forEach((v, index) => {
        if (v.value != '--OTHER--') {
          fieldValues.push(v.value);
        }
      });
    }

    for (const section of this.templateSections) {
      for (const f of section.Fields) {
        if (field.FieldID === f.FieldID) {
          // Create new value first

          var indexOfOther = field.FieldValues.findIndex(obj => obj.value == '--OTHER--')

          field.FieldValues.splice(indexOfOther, 1);
          field.FieldValues.push({ label: field.OtherValue, value: field.OtherValue });
          field.FieldValues.push({ label: "--OTHER--", value: "--OTHER--" });

          this.getFieldOption();

          field.FieldValue = field.OtherValue;

          const data = {
            Data: {
              TemplateID: this.templateId,
              SectionID: section.SectionID,
              FieldName: f.FieldName,
              Description: f.FieldDescription,
              Required: f.IsRequired,
              FieldID: f.FieldID,
              FieldType: f.FieldType,
              HideSectionsIfNoValueSelected: field.HideSectionsIfNoValueSelected,
              YesNoSections: field.YesNoSections,
              PullDownSections: field.PullDownSections,
              FilterObjects: field.FilterObjects,
              ObjectIDs: field.ObjectIDs,
              DefaultValue: field.DefaultValue,
              Options: [...fieldValues, field.OtherValue, '--OTHER--'].join('<ac>'),
            }
          };

          obs = this.customTemplateService.editField(data).pipe(take(1));
        }
      }
    }

    return obs;
  }

  closeModel(field) {
    this.optionShow = true;
    for (const section of this.templateSections) {
      for (const f of section.Fields) {
        if (f.FieldID === field.FieldID) {
          if (field.FieldType === FieldType.MultiSelect) {
            if (f.FieldValue) {
              f.MFieldValue = f.FieldValue.filter(f => f !== '--OTHER--' && f !== undefined);
            }
          }
        }
      }
    }

  }

  saveNewOption(field: any) {
    this.addOtherValue(field).subscribe(res => {
      this.loader.hide(); 
      if (res.Success === true) {
        this.toastr.success(res.Message);
          this.addNewOptionModal.close();
      }
      else {
        this.toastr.warning(this.translate.instant('langSomethingWentWrongPleasTryAgain'));
      }

      //Add to original field
      for (const section of this.templateSections) {
        for (const f of section.Fields) {
          if (f.FieldID === field.FieldID) {
            if (field.FieldType === FieldType.MultiSelect) {
              if (f.FieldValue) {
                f.FieldValue = f.FieldValue.filter(f => f !== '--OTHER--');
                f.MFieldValue = f.FieldValue.filter(f => f !== '--OTHER--' && f !== undefined);
              }

              // Send update
              this.sendFieldUpdate(f.FieldValue, field);
            }
            else if (field.FieldType === FieldType.Option) {
              f.FieldValue = field.OtherValue;
              // Send update
              this.sendFieldUpdate(f.FieldValue, field);
            }
          }

          //var index = f.FieldValues.findIndex(obj => obj == "--OTHER--");
          //f.FieldValue.splice(index, 1);

          //var index = f.MFieldValue.findIndex(obj => obj == "--OTHER--");
          //f.MFieldValue.splice(index, 1);
        }
      }
      this.optionShow = true;
      this.addNewOptionModal.close();
    }, (err) => {
      this.optionShow = true;
      this.loader.hide();
      this.toastr.error(err);
      this.addNewOptionModal.close();
    });
  }

  updateDNSInfo() {
    this.loading = true;
    this.sharedService.updateDNSInfoTemplate(this.type, this.Id.toString()).subscribe(response => {
      if (response) {
        if (response['Login'] == 'Failed') {
          this.router.navigate(['/login']);
        } else {
          if (response.Save && response.Save == "Success") {
            this.toastr.success(this.translate.instant('langUpdateDNSInfoSuccess'));
            this.getTemplateData();
          }
          else
            this.toastr.error(this.translate.instant('langUpdateDNSInfoError'));
        }

        this.loading = false;
      }
    }, error => {
      this.loading = false;
      console.log('error', error);
    });
  }

  updateSSLInfo() {
    this.loading = true;
    this.sharedService.updateCertificateInfoTemplate(this.type, this.Id.toString()).subscribe(response => {
      if (response) {
        if (response['Login'] == 'Failed') {
          this.router.navigate(['/login']);
        } else {
          if (response.Save && response.Save == "Success") {
            this.toastr.success(this.translate.instant('langCertiInfoUpdateSuccess'));
            this.getTemplateData();
          }
          else
            this.toastr.error(this.translate.instant('langUpdateCertiInfoError'));
        }

        this.loading = false;
      }
    }, error => {
      this.loading = false;
      console.log('error', error);
    });
  }



  showHideSectionsForPullDown() {

    const fields = [];
    let toHide = [];
    let oldSchema = false;

    if (!this.templateSections) {
      return;
    }

    // Obtain the Fields
    for (const section of this.templateSections) {
      //if (section.Visible == null)
      //  section.Visible = true;
      for (const field of section.Fields) {
        if (field.FieldType === 'option') {
          if (field.FieldValue == null) {
            field.FieldValue = "";
          }
          field['SectionID'] = section.SectionID;
          fields.push(field);
        }
      }
    }

    // The logic that will use here is to hide only the sections that are present in the contrary section.
    // It means, if true, hide the different sections on the NoSections property and viceversa.

    //var hideSectionsIfNoValueSelected = [];

    for (const field of fields) {
      try {
        var workflowSections = null;
        if (field.PullDownSections)
          workflowSections = JSON.parse(field.PullDownSections);
        // Obtain the difference of arrays. Here we will have only the sections to hide.
        if (workflowSections) {
          var hideSectionsIfNoValueSelected = [];

          if (field.FieldValue == '' && field.HideSectionsIfNoValueSelected) {
            this.sectionID = field['SectionID']
            for (const pulldownField of field.FieldValues) {
              var pulldownFields = encodeURIComponent(pulldownField)
              for (const subFields of workflowSections[pulldownFields]) {
                if (hideSectionsIfNoValueSelected.length <= 0) {
                 if (subFields.hide == 0 || subFields.hide == "0")
                    hideSectionsIfNoValueSelected.push(subFields.id);
                }
                else {
                  var findIsIDThere = hideSectionsIfNoValueSelected.find((val)=>val==subFields.id);
                    if (!findIsIDThere) {
                      if (subFields.hide == 0 || subFields.hide == "0")
                        hideSectionsIfNoValueSelected.push(subFields.id);
                    }
                }
              }
            }
          }

          else if (field.FieldValue) {
            if (workflowSections.hasOwnProperty(escape(field.FieldValue))) {
              toHide.push(...workflowSections[escape(field.FieldValue)].filter(x => {
                if (typeof x === 'object') {
                  const { id } = x;
                  return !workflowSections[escape(field.FieldValue)].includes(ns => ns.id === id);
                }
                else {
                  oldSchema = true;
                  return !workflowSections[escape(field.FieldValue)].includes(x);
                }
              }));
            }
          }

          for (const s of this.templateSections) {
            if (hideSectionsIfNoValueSelected && hideSectionsIfNoValueSelected.length > 0) {
              var Index = hideSectionsIfNoValueSelected.findIndex((obj) => obj == this.sectionID)

              if (Index != -1)
                hideSectionsIfNoValueSelected.splice(Index, 1)

              for (const h of hideSectionsIfNoValueSelected) {
                if (h == s.SectionID.toString()) {
                  s.Visible = false;
                }
              }
            }
          }
        }
      }
      catch (err) {
        console.error(err);
      }
    }

    var toHideOldSchema = [];
    var toHideNewSchema = [];

    for (const h of toHide) {
      if (typeof h === 'object' && h !== null) {
        toHideNewSchema.push(h);
      }
      else
        toHideOldSchema.push(h);
    }

    // Apply the Visible property to the templateSections.
    for (const s of this.templateSections) {
      if (toHideOldSchema.length > 0) {
        if (toHideOldSchema.includes(s.SectionID.toString())) {
          s.Visible = false;
        }
      }
      if (toHideNewSchema.length > 0) {
        for (const h of toHideNewSchema) {
          if (h.hide == "0" && h.id == s.SectionID.toString()) {
            s.Visible = false;
          }
        }
      }
      
    }

    this.cdr.detectChanges();

    this.appendClientIDToAllLinks();
  }


  options() {
    return this.utilities.options(this.config, this.Id, this.type);
  }

  notesChange(data) {
    for (const section of this.templateSections) {
      for (const f of section.Fields) {
        if (f.FieldID === data.id) {
          this.onChange(data.notes, f);
        }
      }
    }
  }

  /**
   * Checks if the content is markdown and renders it properly when that is the case.
   * 
   * @param content is the content to be checked and parsed if contains markdown content.
   * @returns the rendered content
   */
  renderMarkdownToHtml(content) {
    const markdown = md();
    if (content == null)
      content = "";
    // Check if markdown, very simple check here.
    if (content.includes('<span id="markdown" style="display:none">')) {
      const rendered = markdown.render(content
        .replace(/<\/p>/g, '\n')
        .replace(/<.*?>/g, '')
        .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
      );
      return rendered;
    }
    else {
      return content;
    }
  }
  /**
   * Callback for showing the fields description.
   * 
   * @param field is the field associated with the event.
   */
  onToggleDescription(field: any) {
    if (field.ShowDescription !== undefined && field.ShowDescription !== null) {
      field.ShowDescription = !field.ShowDescription;
    }
    else {
      field.ShowDescription = true;
    }
    this.cdr.detectChanges();
  }

  getDate(value) {
    if (value == "Invalid Date")
      return "";
    if (value) {
      //return moment(value).format("hh:mm a");
      //var date = moment(value).format("hh:mm a");
      //if (!isNaN(Date.parse(value)))
      //  return date;
      //else
      //  return value;

      return value;
    }
    else
      return "";
  }

  getTime(value) {
    if (value == "Invalid Date")
      return "";
    if (value) {


      //var date = moment(value).format("hh:mm a").replace("am", "AM").replace("pm", "PM");
      //if (!isNaN(Date.parse(value)))
      //  return date;
      //else
      //  return value;

      //return moment(value).format("hh:mm a").replace("am", "AM").replace("pm", "PM");

      return value;

    }
    else
      return "";
  }

  getTimeRangeDisplay(field) {
    var timeRange = "";

    if (field.FieldValueFrom && field.FieldValueTo) {
      timeRange = this.getTime(field.FieldValueFrom) + " to " + this.getTime(field.FieldValueTo);
    }
    else if (field.FieldValueFrom && !field.FieldValueTo) {
      timeRange = this.getTime(field.FieldValueFrom) + "";
    }
    else if (!field.FieldValueFrom && field.FieldValueTo) {
      timeRange = this.getTime(field.FieldValueTo) + "";
    }

    return timeRange;
  }

  getMultilineData(value) {
    if (value)
      return value.replace(/(?:\r\n|\r|\n)/g, '<br>').replace(/\n/g, '<br />');
    return "";
  }

  setTextAreaHeigth(template) {
    template.forEach((templateObj) => {
      var field = templateObj['Fields'].filter((obj) => obj.FieldType == 'ntext');
      if (field.length > 0) {
        setTimeout(() => {
          this.textAreaAdjust('field' + field[0].FieldID)
        }, 1000);
      }
    });

  }

  getSheetLinkToDisplay(field) {
    this.setFieldLocalStorage(field);
    var data = this.getSheetLink(field.FieldID);

    var baseURL = `${Utilities.baseUrl()}/v4`;

    if (["localhost", "127.0.0.1", "qa.siportal.com:3002", "localhost:3000"].includes(window.location.host)) {
      baseURL = Utilities.baseUrl()
    }

    var url = baseURL + '/sheet/' + encodeURIComponent(data) + '?templateid=' + this.templateId + '&itemid=' + this.Id + '&itemtype=' + this.type + '&displaytype=' + this.displayType;
    return url;
  }

  getDiagramLinkToDisplay(field) {
    this.setFieldLocalStorage(field);
    var data = this.getDrawingLink(field.FieldID);

    var baseURL = `${Utilities.baseUrl()}/v4`;

    if (["localhost", "127.0.0.1", "qa.siportal.com:3002", "localhost:3000"].includes(window.location.host)) {
      baseURL = Utilities.baseUrl()
    }

    var url = baseURL + '/draw_drawing/' + encodeURIComponent(data) + '?templateid=' + this.templateId + '&itemid=' + this.Id + '&itemtype=' + this.type + '&displaytype=' + this.displayType;
    return url;
  }

  removeDiagram(field) {
    field.FieldValue = "";
    const body = new URLSearchParams();
    body.set('field' + field.FieldID, null);

    this.sharedService.saveTemplateDrawing(this.type, this.Id.toString(), body).subscribe(response => {
      this.loader.hide();
      if (response) {
        if (response.Save == 'Success') {
          localStorage.removeItem('field_' + this.templateId + "_" + this.type + "_" + this.Id + "_" + field.FieldID);
          this.toastr.success(this.translate.instant('langDrawingDeleteSuccess'));

        } else if (response.Save == 'Failed') {
          this.toastr.error(this.translate.instant('langDrawingDeleteFailed'));
        }
      }
    }, error => {
      this.loader.hide();
      console.log('error', error);
      this.toastr.error(this.translate.instant('langDrawingDeleteFailed'));
    });

    this.cdr.detectChanges();
  }

  getFieldOption() {
    this.templateSections.forEach(section => {
      section.Fields.forEach(field => {
        var Options = [{ label: 'Select an option', value: '' }];
        if (field.FieldType == 'option') {
          field['optionsList'] = [];
          field.FieldValues.forEach((options) => {
            Options.push({
              label: options,
              value: options
            });
          });
          field['optionsList'] = Options;
        }
      });
    });
  }

  async onChangeSearch(value: any, field: Field, cat?) {
    let convertedValue: any;
    if (value !== undefined && value !== null && field.FieldType != FieldType.Drawing) {
      if (field.FieldType === FieldType.Option) {
        convertedValue = value;
        if (value) {
          if (value === '--OTHER--') {
            this.setOtherOptionEnabled(field);
          }
          else {
            this.disableOtherOption(field);
          }
          convertedValue = value;
        }
      }
      else {
        convertedValue = value;
      }

      this.showHideSections();
      this.showHideSectionsForPullDown();
      this.sendFieldUpdate(convertedValue, field);
    }
  }
  showNote(field) {
    if (field.displayNote)
      field.displayNote = !field.displayNote;
    else
      field.displayNote = true;

    if (!field.displayNote) {
      this.updateNotes(field.Notes, field);
      this.updateStartTime(field.EndTime, field);
      this.updateEndTime(field.StartTime, field);
    }
  }
  updateNotes(value: any, field: Field) {
    const fieldName = `field${field.FieldID}`;
    const index = this.updates.findIndex(u => u.FieldID === fieldName);
    if (index >= 0) {
      this.updates[index].Field.Notes = value;
    }
    // Emit to the parent component
    this.templateFieldsUpdate.next(this.updates);
  }


  updateStartTime(value: any, field: Field) {
    const fieldName = `field${field.FieldID}`;
    const index = this.updates.findIndex(u => u.FieldID === fieldName);
    if (index >= 0) {
      const parsedDate = new Date(value);
      const formattedDate = this.datePipe.transform(parsedDate, 'yyyy/MM/dd HH:mm');
      this.updates[index].Field.StartTime = formattedDate;
    }
    // Emit to the parent component
    this.templateFieldsUpdate.next(this.updates);
  }

  updateEndTime(value: any, field: Field) {
    const fieldName = `field${field.FieldID}`;
    const index = this.updates.findIndex(u => u.FieldID === fieldName);
    if (index >= 0) {
      const parsedDate = new Date(value);
      const formattedDate = this.datePipe.transform(parsedDate, 'yyyy/MM/dd HH:mm');
      this.updates[index].Field.EndTime = formattedDate;
    }
    // Emit to the parent component
    this.templateFieldsUpdate.next(this.updates);
  }

    // Function to set the current date-time for the stop time field
  setTime(timeType: string, field: Field, sectionIndex: number, fieldIndex) {
    const fieldName = `field${field.FieldID}`;
    const index = this.updates.findIndex(u => u.FieldID === fieldName);
      const currentTime = new Date();
      const year = currentTime.getFullYear();
      const month = (currentTime.getMonth() + 1).toString().padStart(2, '0');
      const day = currentTime.getDate().toString().padStart(2, '0');
      const hours = currentTime.getHours().toString().padStart(2, '0');
      const minutes = currentTime.getMinutes().toString().padStart(2, '0');
      if (timeType === 'StartTime') {
        this.templateSections[sectionIndex].Fields[fieldIndex]['StartTime'] = `${year}-${month}-${day}T${hours}:${minutes}`;
        this.updates[index].Field.StartTime = this.datePipe.transform(currentTime, 'yyyy/MM/dd HH:mm');

      } else if (timeType === 'EndTime') {
        this.templateSections[sectionIndex].Fields[fieldIndex]['EndTime'] = `${year}-${month}-${day}T${hours}:${minutes}`;
        this.updates[index].Field.EndTime = this.datePipe.transform(currentTime, 'yyyy/MM/dd HH:mm');
      }
      this.templateFieldsUpdate.next(this.updates);
  }

  transformTimeDiff(minutes: number): string {
    if (isNaN(minutes) || minutes < 0) {
      return;
    }

    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const remainingMinutes = Math.floor(minutes % 60);

    const result = [];
    if (days > 0) {
      result.push(`${days} day${days > 1 ? 's' : ''}`);
    }
    if (hours > 0) {
      result.push(`${hours} hour${hours > 1 ? 's' : ''}`);
    }
    if (remainingMinutes > 0) {
      result.push(`${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''}`);
    }

    return result.join(' ');
  }

  getNotes(notes) {
    if (notes && notes.includes('\n'))
    notes = notes.replace(/\n/g, '<br>');

    return notes;
  }

  multiselectValue(selectedValues, options) {
    if (selectedValues && options) {
      var selectedItem = [];

      options.forEach((option) => {
        var isValue = selectedValues.find((obj) => obj && (obj.label == option.label || obj == option.label));
        if (isValue)
          selectedItem.push(isValue);
      });
      const selectedLabels = selectedItem.map(option => option.label ? option.label : option);  

      if (selectedItem.length>0)
        return selectedLabels.length + ' items selected - ' + selectedLabels.join(', ');
      else
        return 'Select';
    }
  }

  onRatingChange(field: Field, rating: number): void {
    field.FieldValue = rating;
    this.onChange(rating, field);
  }

  onPasswordChange(field): void {
    if (field.FieldValue && field.FieldValue.DecryptedPassword) {
      field.FieldValue.DecryptedPassword = field.FieldValue.DecryptedPassword.replace(/\*/g, '');
      this.displayPasswordField = true;
      this.showPassword = -1;
    }
  }

  
}
