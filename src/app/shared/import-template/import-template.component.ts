import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { LoaderService } from '../../components/loader/loader.service';
import { ImportTemplatesService } from './service/import-templates.service';

@Component({
  selector: 'app-import-template',
  templateUrl: './import-template.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
})
export class ImportTemplateComponent implements OnInit {
  @ViewChild('importTemplateModal') public importTemplateModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() onImported: EventEmitter<any> = new EventEmitter<any>();
  importTemplatesViaCloudTemplate: UntypedFormGroup;
  templateImportResponse: any;
  cloudTemplateList: any = [];
  publishedTemlatesList: any = [];
  publishTemplate: UntypedFormGroup;
  form: any;
  uploadedFiles: any[] = [];
  formData: FormData;
  importSchemaResponse: string = "";

  get searchName(): AbstractControl { return this.importTemplatesViaCloudTemplate.get('searchName'); }
  get searchDescription(): AbstractControl { return this.importTemplatesViaCloudTemplate.get('searchDescription'); }
  get searchAuthor(): AbstractControl { return this.importTemplatesViaCloudTemplate.get('searchAuthor'); }

  get authorName(): AbstractControl { return this.publishTemplate.get('authorName'); }
  get displayEmailToOtherPortalUsers(): AbstractControl { return this.publishTemplate.get('displayEmailToOtherPortalUsers'); }
  get authorEmail(): AbstractControl { return this.publishTemplate.get('authorEmail'); }
  get displayNameToOtherPortalUsers(): AbstractControl { return this.publishTemplate.get('displayNameToOtherPortalUsers'); }
  get TemplateID(): AbstractControl { return this.publishTemplate.get('TemplateID'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  @Input() isModal: boolean = true;

  public uniqueID: any = "";

  constructor(
    private service: ImportTemplatesService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.uniqueID = (new Date()).getTime();
  }

  ngOnInit() {
    this.importTemplatesViaCloudTemplate = this.fb.group({
      searchName: [''],
      searchDescription: [''],
      searchAuthor: ['']
    });

    this.publishTemplate = this.fb.group({
      authorName: [''],
      displayEmailToOtherPortalUsers: [''],
      authorEmail: [''],
      displayNameToOtherPortalUsers: [''],
      TemplateID: ['', Validators.required]
    });

  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
    if (this.isModal == true)
      this.importTemplateModal.onHidden.subscribe(() => this.onImported.emit());
  }

  public show() {
    this.getSetting();
    this.importTemplateModal.show();
  }

  public loadImport() {
    this.isModal = false;
    this.getSetting();
    this.cdr.detectChanges();
  }

  public async getSetting() {
    try {
      this.loader.show();
      const response = await this.service.getSetting().toPromise();
      this.templateImportResponse = response;

      this.cdr.detectChanges();
      this.publishTemplate.patchValue({
        authorName: response.Tabs[2].AuthorName.Text,
        authorEmail: response.Tabs[2].AuthorEmail.Text,
        displayNameToOtherPortalUsers: false,
        displayEmailToOtherPortalUsers: false
      });

      this.publishedTemlatesList = response.Tabs[2].TemplatesList;

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingImportSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async searchCloudTemplates() {
    try {
      this.cloudTemplateList = [];
      this.loader.show();
      const response = await this.service.searchCloudTemplates(this.importTemplatesViaCloudTemplate.value.searchName,
        this.importTemplatesViaCloudTemplate.value.searchDescription,
        this.importTemplatesViaCloudTemplate.value.searchAuthor).toPromise();
      this.cloudTemplateList = response.TemplatesList;
      if (this.cloudTemplateList.length == 0)
        this.toastr.error(this.translate.instant('langNoTemplateFound'));
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingCloudTemplateListError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importCloudTemplate(record) {
    try {
      this.loader.show();
      const data = {
        Data: {
          CloudTemplateID: record.id
        }
      };

      const response = await this.service.importCloudTemplate(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
          this._emitter.emit(response);

          // Will only emit onImported after a successfull response.
          this.importTemplateModal.onHidden.subscribe(() => this.onImported.emit(response));
          this.importTemplateModal.hide();
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportTemplateError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportTemplateError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async publishCloudTemplate() {
    try {
      this.loader.show();
      const response = await this.service.publishCloudTemplate(this.publishTemplate.value.TemplateID,
        this.publishTemplate.value.authorName,
        this.publishTemplate.value.displayNameToOtherPortalUsers,
        this.publishTemplate.value.authorEmail,
        this.publishTemplate.value.displayEmailToOtherPortalUsers).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message.replace(/(<([^>]+)>)/ig, '').replace("&nbsp;", "").replace("x", ""), null, {
          timeOut: 3000
        });
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langPublishTemplateError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langPublishTemplateError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  addImportSchema(event, form) {
    this.importSchemaResponse = "";
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.uploadedFiles.push(fileList[i].name);
      this.formData = new FormData();
      this.formData.append('ImportFile', fileList[i], fileList[i].name);
    }
  }

  importSchema() {
    this.importSchemaResponse = "";
    this.loader.show();
    this.service.importSchema(this.formData).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.uploadedFiles = [];
          this._emitter.emit();
          this.importSchemaResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', {
            enableHtml: true
          });
        } else {
          this.toastr.error(this.translate.instant('langImportFailed'));
        }
      } else
        this.toastr.error(this.translate.instant('langImportFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langImportFailed'));
      this.loader.hide();
    });
  }

  close() {
    this.importTemplateModal.hide();
  }
}
