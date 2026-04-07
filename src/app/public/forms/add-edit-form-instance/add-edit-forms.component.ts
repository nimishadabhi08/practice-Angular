import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { Utilities } from './../../../services/utilities';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { PublicService } from '../../public.service';
import { FieldUpdate } from '../../../shared/models/custom-template.model';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'add-edit-forms',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-edit-forms.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditFormModal implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('addEditFormModal', { static: true }) public addEditFormModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  activeTabId: any;

  moment = moment;
  forms: any;
  formsValue: any;
  loading: boolean = false;

  templateTabs: any = [];
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;

  isGlobalPublicPasswordRequired: boolean;
  isEncryptionKeyRequired: boolean;
  isPublicPasswordRequired: boolean;
  isError: boolean;
  errorMessage: any;

  dateFormatForMoment: string = "M/D/YYYY";


  public templateFieldsUpdates: any[] = [];
  clientId: any;
  editModal: boolean;
  formID: any;
  CustomTemplatePortalObject: any[] = [];
  constructor(
    private service: PublicService,
    public router: Router,
    private sharedService: SharedService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    private translate: TranslateService) {

    this.forms = {
      Name: '',
      ClientID: 0,
      ClientName: ''
    };

    this.formsValue = {
      company: ''
    };
  }

  select2Changed = (event) => { };

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
  }

  ngOnInit(): void {
    try {
      if (localStorage.getItem("formInstance") != null)
      {
        this.formsValue = JSON.parse(localStorage.getItem("formInstance"));
        this.loadForm();
      }
      else
        this.toastr.error(this.translate.instant('langInvalidRequest'));
    }
    catch (e) {
      console.log(e);
    }
  }

  ngOnDestroy() {

  }

  loadForm() {
    this.reset();
    this.loading = true;
    this.clientId = this.formsValue.ClientID;
    this.getObjectDetails();
    this.editModal = true;
  }

  public async getObjectDetails(isSubmit = false) {
    try {

      this.loading = true;
      
      const response = await this.service.getPublicObject("FormInstance", this.formsValue.Data).toPromise();

      if (response && response.Dropdowns) {
        var CustomTemplatePortalObject = JSON.parse(response.Dropdowns[0].CustomTemplatePortalObject);
        if (CustomTemplatePortalObject) {
          CustomTemplatePortalObject.forEach(item => {
            this.CustomTemplatePortalObject.push({
              label: item.Text,
              value: item.Value
            });
          });
        }
      }
      this.forms = response;
      this.formID = response.FormID;
      if (response.Success === false) {
        this.loading = false;
        this.isError = true;

        if (isSubmit)
          this.toastr.error(response.Message);

        if (response.hasOwnProperty("GlobalPublicPassword")) {
          this.isGlobalPublicPasswordRequired = true;
        }
        else if (response.hasOwnProperty("EncryptionKey")) {
          this.isEncryptionKeyRequired = true;
        }
        else if (response.hasOwnProperty("PublicPassword")) {
          this.isPublicPasswordRequired = true;
        }

      }
      else {
        this.isError = false;
        this.isEncryptionKeyRequired = false;
        this.isPublicPasswordRequired = false;
        this.isGlobalPublicPasswordRequired = false;
        this.templateTab(0);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFormInstanceError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  close() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.forms.FormID);
    this.editModal = false;
    this.addEditFormModal.hide();
    this.sharedService.resetZoom();
  }



  templateTab(tabId) {
    if (tabId == 0)
      tabId = -1;
    const newResponse = [];
    this.loading = true;
    this.templates = [];

    this.forms.General.map(x => {
      x.Fields.map(y => {
        if (y.FieldType == 'date') {
          if (y.FieldValue) {
            y.FieldValue = new Date(y.FieldValue);
          }
        }
        if (y.FieldType == 'password') {
          if (!y.FieldValue) {
            y.FieldValue = { Password: '' };
          }
        }
        if (y.FieldType == 'object') {
          if (!y.FieldValue) {
            y.FieldValue = [];
          }
        }
      });
    });

    this.isTemplateTab = true;
    this.templateTabId = tabId;

    this.templates = Helpers.handleTemplateResponse(this.forms.General, tabId, this.formsValue.Data, "FormInstance");

    console.log(this.templates);

    this.loading = false;
  }


  saveAndClose() {
    this.onSubmit(true);
  }

  async onSubmit(val?) {

    if (!this.formsValue.Name) {
      this.toastr.error("Please provide form instance description.");
      return;
    }

    const templateTabData: any = this.getTemplatesData();

    if (templateTabData) {

      this.loading = true;

      let FollowUpDate = this.forms.FollowUpDate ? new Date(this.forms.FollowUpDate) : '';
      if (FollowUpDate)
        FollowUpDate = this.sharedService.convertDate(FollowUpDate);

      const formsKeys = Object.keys(this.forms);
      for (const key of formsKeys) {
        if (this.forms[key] === null || this.forms[key] == 'null') {
          this.forms[key] = '';
        }
      }

      const body: any = new URLSearchParams();
      body.set('name', this.formsValue.Name ? this.formsValue.Name : '');
      body.set('FormID', this.formsValue.formID);
      body.set('Deleted', false);
      body.set('METHOD', 'Edit');
      body.set('Type', 'FormInstance');
      body.set('Table', 'invFormInstances');
      body.set('ID', this.formsValue.Data);
      body.set('TypeID', 'FormInstanceID');

      // Use the new object for template updates
      if (this.templateFieldsUpdates) {
        if (Helpers.validateTemplateFields(this.templateTabs, this.templateFieldsUpdates, this.sharedService)) {
          const dataFields = this.sharedService.getBodyFields(this.templateFieldsUpdates.map(f => f.Field), 1);
          if (dataFields.summary == "") {
            for (const p of dataFields.data.body.keys()) {
              body.set(p, dataFields.data.body.get(p));
            }
          }
          else {
            var summary = "<table style='text-align: left;'>";
            summary = summary + dataFields.summary;
            summary = summary + '</table>';
            this.loading = false;
            Helpers.showRequiredError(summary);
            return;
          }
        }
        else {
         
          this.loading = false;
          return;
        }
      }

      // if (this.templateFieldsUpdates) {
      //   const data = this.sharedService.getBodyFields(this.templateFieldsUpdates.map(f => f.Field), 1);
      //   if (data.summary == "") {
      //     for (const p of data.data.body.keys()) {
      //       body.set(p, data.data.body.get(p));
      //     }
      //   }
      //   else {
      //     this.loading = false;
      //     Helpers.showRequiredError(data.summary);
      //     return;
      //   }
      // }

      this.service.addViewForms(this.clientId, body).subscribe(response => {
        if (response) {

          this.loading = false;
          this.toastr.success(this.translate.instant('langFormFilledSuccess'), null, { positionClass: 'toast-top-left' });

          if (val) {
            this.router.navigate(['public/forms'], { queryParams: { Permalink: GlobalConstants.public.permalink } });
            this.close();
          }
        }
      }, error => {
        this.loading = false;
        this.toastr.error(error, null, { positionClass: 'toast-top-left' });
        throw error;
      });
    } else {
      this.loading = false;
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.forms.FormInstanceID);

    if (data.status) {
      if (templatesData) {
        localStorage.setItem('templateData', JSON.stringify(templatesData));
      }
      return data.body;
    } else {
      this.sharedService.handleTemplateTabs(data);
      localStorage.setItem('templateData', JSON.stringify(templatesData));
      this.templateTab(0);
      return data.status;
    }
  }

  reset() {
    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
  }

  onTemplateFieldsUpdate(updates: FieldUpdate[]) {
    this.templateFieldsUpdates = Helpers.handleTemplateFieldUpdates(updates, this.templateFieldsUpdates);
  }
}
