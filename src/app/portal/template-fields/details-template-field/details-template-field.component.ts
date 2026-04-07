import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { finalize, take } from 'rxjs/operators';
import { CustomTemplateService } from '../../../shared/custom-template/custom-template.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { KEYS } from '../../../services/keys';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { TemplateFieldValuesModel } from '../models/template-field-values';
import { TemplateFieldModel } from '../models/template-field.model';
import { TemplateFieldService } from '../template-fields.service';
import { AddObjectFieldComponent } from '../../../shared/add-object-field/add-object-field.component';
import { Field, FieldType } from '../../../shared/models/custom-template.model';
import { templateFieldsColumns } from '../../utils/datagrid-columns';
import { Utilities } from '../../../services/utilities';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { DateFormatService } from '../../../services/date-format.service';
import * as dayjs from 'dayjs';
import * as customParseFormat from 'dayjs/plugin/customParseFormat';
import Swal from 'sweetalert2';

dayjs.extend(customParseFormat);

@Component({
  selector: 'details-template-field',
  templateUrl: './details-template-field.component.html',
  styleUrls: ['./details-template-field.component.scss']
})
export class DetailsTemplateFieldComponent implements OnInit {
  @ViewChild('detailsTemplateFieldModal', { static: true }) public detailsTemplateFieldModal: ModalDirective;
  @ViewChild('addObjectFieldComponent', { static: true }) addObjectFieldComponent: AddObjectFieldComponent;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;

  field: TemplateFieldModel;
  templateFieldValues: TemplateFieldValuesModel[];
  currentUser: any;
  selectedField: TemplateFieldValuesModel;
  value: any;
  columns = templateFieldsColumns;

  dateFormatForNg2Datetime: string;
  dateFormatDayjs: string;

  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 25;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  filteredList: any;
  paginatedList: any;
  list: any;
  startPage: any;

  FieldType = FieldType;
  dateFormatDayjsParsing: string;

  constructor(
    private templateFieldService: TemplateFieldService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private translate: TranslateService,
    private loader: LoaderService,
    private customTemplateService: CustomTemplateService,
    protected utilities: Utilities,
    private dateFormatService: DateFormatService,
  ) { }

  ngOnInit(): void {
    this.currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.detailsTemplateFieldModal.onHidden.subscribe(() => this.cancel());

    this.getDateTimeFormat();
  }

  show(field: TemplateFieldModel) {
    this.field = field;

    this.loader.show();
    this.templateFieldService.getTemplateFieldValues(this.field.templateid, this.field.clientid, this.field.fieldid).pipe(
      take(1),
      finalize(() => this.loader.hide()),
    ).subscribe(response => {
      this.templateFieldValues = response;
      this.list = this.templateFieldValues;

      // Change format of date values
      if (this.field.fieldType === FieldType.Date) {
        for (const l of this.list) {
          if (l.ItemValue && l.ItemValue.length > 0) {
            l.ItemValue = dayjs(l.ItemValue).format(this.dateFormatDayjsParsing);
          }
        }
      }

      this.paginatedList = this.list.slice(0, this.itemsPerPage);
      this.filteredList = this.list;
      this.length = parseInt(this.list.length);
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);

      if (this.config.filtering.filterString) {
        this.filter.nativeElement.value = this.config.filtering.filterString;
        this.changeFilter(this.config);
      }

      this.detailsTemplateFieldModal.show();
    },
      (err) => {
        console.error(err);
        this.toastr.error(this.translate.instant('langDetailsTemplateFieldError'));
      });
  }

  close() {
    this.detailsTemplateFieldModal.hide();
  }

  cancel() {
    this.selectedField = null;
    this.value = null;
  }

  editValue(field: TemplateFieldValuesModel) {
    switch (this.field.fieldType) {
      case FieldType.Object:
        const addObjectField = this.addObjectFieldComponent as AddObjectFieldComponent;
        addObjectField.show({
          FieldID: this.field.fieldid,
          FieldName: this.field.name,
          FieldType: this.field.fieldType,
          FieldValue: [],
        } as Field, this.field.templateid,false);
        break;
      default:
        this.selectedField = field;
        this.value = field.ItemValue;
        break;
    }
  }

  addValue(field: TemplateFieldValuesModel) {
    this.selectedField = field;
    this.value = null;
    switch (this.field.fieldType) {
      case FieldType.Object:
        const addObjectField = this.addObjectFieldComponent as AddObjectFieldComponent;
        addObjectField.show({
          FieldID: this.field.fieldid,
          FieldName: this.field.name,
          FieldType: this.field.fieldType,
          FieldValue: [],
        } as Field, this.field.templateid,false);
        break;
      default:
        this.selectedField = field;
        this.value = field.ItemValue;
        break;
    }
  }

  async removeValue(field: TemplateFieldValuesModel) {
    console.log(field);
    const response = await Swal.fire({
      title: this.translate.instant('langRemoveObject'),
      text: this.translate.instant('langRemoveObjectConfirmation'),
      icon: 'warning',
    });

    if (response.isConfirmed) {
      this.customTemplateService.removeObject(field.fieldID, field.objecttype)
        .subscribe(response => {
          if (response) {
            if (response.Delete == 'Success') {
              // Update the value of the field
              for (const fieldValues of this.templateFieldValues) {
                if (field.itemID === fieldValues.itemID) {
                  field.ItemValue = this.value;
                }
              }

              // Clear variables
              this.selectedField = null;
              this.value = null;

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
  }

  applyValue(field: TemplateFieldValuesModel) {
    // Validate first the value
    if (!this.isValidValue()) {
      this.toastr.error(this.translate.instant('langPleaseReviewValueFormat'));
      return;
    }

    this.selectedField = null;
    this.loader.show();

    let updatedValue: any;

    // Do any transformations required
    switch (this.field.fieldType) {
      case FieldType.Date:
        updatedValue = dayjs(this.value).format(this.dateFormatDayjs);
        this.value = dayjs(this.value).format(this.dateFormatDayjsParsing);
        break;
      case FieldType.Decimal:
        updatedValue = parseFloat(this.value);
        this.value = updatedValue;
        break;
      case FieldType.Integer:
        updatedValue = parseInt(this.value);
        this.value = updatedValue;
        break;
      case FieldType.Bool:
        updatedValue = this.value === true ? 'on' : 'off';
        field.fieldID = this.field.fieldid as any;
        break;
      default:
        updatedValue = this.value;
        break;
    }

    this.templateFieldService
      .saveTemplateFieldValueFromField(updatedValue, field, this.field)
      .pipe(
        take(1),
        finalize(() => this.loader.hide()),
      )
      .subscribe(res => {
        if (res.ItemName && res.ItemType) {
          this.toastr.success(this.translate.instant('langEditFieldValueSuccess'));

          // Update the value of the field
          for (const fieldValues of this.templateFieldValues) {
            if (field.itemID === fieldValues.itemID) {
              field.ItemValue = this.value;
              field.fieldID = res.FieldID;
            }
          }

          // Clear variables
          this.selectedField = null;
          this.value = null;
        }
        else {
          this.toastr.warning(this.translate.instant('langEditFieldValueFail'));
        }
      },
        (err) => {
          this.toastr.error(this.translate.instant('langEditFieldValueFail'));
        }
      );
  }

  addObject(event: any) {
    const object: any = {
      clientId: event.clientId,
      id: event.form.value.object,
      name: event.form.value.objectName,
      itemType: event.form.value.objectType,
      url: ''
    };

    const field = event.field;

    this.loader.show();
    if (field.FieldValue == '' || field.FieldValue == null) {
      field.FieldValue = [];
    }

    const obj = {
      ObjectItemClientID: event.clientId,
      ObjectItemID: object.id,
      ObjectItemName: object.name,
      ObjectItemType: object.itemType,
      ObjectItemURL: object.url,
      ItemType: object.itemType,
    };

    this.customTemplateService.addObject(this.selectedField.itemID, field.FieldID, obj)
      .subscribe(response => {
        if (response.Error) {
          this.toastr.error(response.Error);
        } else {
          field.FieldValue.push(response);

          // Update the value of the field
          for (const fieldValues of this.templateFieldValues) {
            if (field.itemID === fieldValues.itemID) {
              field.ItemValue = this.value;
            }
          }

          // Clear variables
          this.selectedField = null;
          this.value = null;
          this.addObjectFieldComponent.close();

          this.toastr.success(this.translate.instant('langObjectAddedSuccess'));
        }
        this.loader.hide();
      }, error => {
        this.toastr.error(error);
        this.loader.hide();
        throw error;
      });
  }

  /**
   * Gets a readable name for the given field type.
   * 
   * @returns a human readable name for the field type
   */
  get fieldTypeName() {
    if (this.field) {
      switch (this.field.fieldType) {
        case FieldType.RText:
          return this.translate.instant('langText');
        case FieldType.Object:
          return this.translate.instant('langPortalObject');
        case FieldType.Date:
          return this.translate.instant('langDate');
        case FieldType.Decimal:
          return this.translate.instant('langDecimal');
        case FieldType.File:
          return this.translate.instant('langFile');
        case FieldType.Hyperlink:
          return this.translate.instant('langHyperlink');
        case FieldType.Integer:
          return this.translate.instant('langInteger');
        case FieldType.Password:
          return this.translate.instant('langPassword');
        case FieldType.Ntext:
          return this.translate.instant('langTextUnlimited');
        case FieldType.Bool:
          return this.translate.instant('langYesNo');
        case FieldType.KeyValue:
          return this.translate.instant('langKeyValue');
        case FieldType.Option:
          return this.translate.instant('langPulldownMenu');
        case FieldType.MultiSelect:
          return this.translate.instant('langMultiSelectCheckbox');
        default:
          return this.translate.instant('langUnknown');
      }
    }

    return '';
  }

  isValidValue() {
    switch (this.field.fieldType) {
      case FieldType.RText:
        return true;
      case FieldType.Object:
        return true;
      case FieldType.Date:
        let isDateValid = false;

        if (this.value instanceof Date) {
          isDateValid = true;
        }
        else {
          try {
            isDateValid = dayjs(this.value, this.dateFormatDayjs).isValid();
          }
          catch (err) {
            console.error(err);
          }
        }

        return isDateValid;
      case FieldType.Decimal:
        return !isNaN(this.value);
      case FieldType.File:
        return this.translate.instant('langFile');
      case FieldType.Hyperlink:
        return true;
      case FieldType.Integer:
        return Number.isInteger(this.value);
      case FieldType.Password:
        return this.value && this.value.length > 0;
      case FieldType.Ntext:
        return this.value && this.value.length > 0;
      case FieldType.Bool:
        return this.value !== null && this.value !== undefined && (this.value === 'true' || this.value === 'false' || this.value === true || this.value === false);
      case FieldType.KeyValue:
        return this.translate.instant('langKeyValue');
      case FieldType.Option:
        return this.value && this.value.length > 0;
      case FieldType.MultiSelect:
        return this.value && this.value.length > 0;
      default:
        return false;
    }
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
  }

  firstSortBy = (function () {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function (a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortKb1 < sortKb2) {
                return -1;
              } else if (sortKb1 > sortKb2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredList = this.utilities.searchCombined(config, this.list);
      this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  getDateTimeFormat() {
    this.dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatDayjs = 'DD-MM-YYYY';
        this.dateFormatDayjsParsing = response.DatePickerFormat;
      });
  }

  uploadFile(event, field, record) {
    const file = event.files[0];
    const formData: FormData = new FormData();
    formData.append('file', file, file.name);
    const Id = this.selectedField.objecttype + '-' + this.selectedField.itemID + '-' + field.fieldid + '-1';

    this.loader.show();
    this.customTemplateService.uploadFile(this.field.clientid, Id, formData, false).subscribe(response => {
      if (response) {
        if (response.Status == 'OK') {
          // Update the value of the field
          for (const fieldValues of this.templateFieldValues) {
            if (record.itemID === fieldValues.itemID) {
              fieldValues.ItemValue = file.name;
            }
          }

          // Clear variables
          this.selectedField = null;
          this.value = null;
          this.toastr.success(this.translate.instant('langFileUploadSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
        }
      } else {
        this.toastr.error(this.translate.instant('langFileUploadFailed'));
      }
      this.loader.hide();
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langFileUploadFailed'));
      throw error;
    });
  }
}
