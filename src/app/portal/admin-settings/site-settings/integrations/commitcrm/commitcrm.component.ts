import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { CommitCRMService } from './service/commitcrm.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { CommitCRMModel } from './models/response/commitcrm-model';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-integrations-commitcrm',
  templateUrl: './commitcrm.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CommitCRMComponent implements OnInit {

  public 
  public options: any[] = [];

  public commitCRMModel: CommitCRMModel;

  commitCRMForm: UntypedFormGroup;

  get commitCRMURL(): AbstractControl { return this.commitCRMForm.get('commitCRMURL'); }
  get commitCRMURLParams(): AbstractControl { return this.commitCRMForm.get('commitCRMURLParams'); }

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private service: CommitCRMService,
    private fb: UntypedFormBuilder,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {    
   
  }

  ngOnInit() {
    this.commitCRMForm = this.fb.group({
      commitCRMURL: ['', Validators.required],
      commitCRMURLParams: ['', Validators.required]
    });
    this.getSetting();
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.commitCRMModel = response;
      this.commitCRMForm.patchValue({
        commitCRMURL: this.commitCRMModel.CommitCRMURL.Text,
        commitCRMURLParams: this.commitCRMModel.CommitCRMURLParams.Text
      });
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingCommitCRMSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();

      const data = {
        Data: {
          CommitCRMURL: this.commitCRMForm.value.commitCRMURL,
          CommitCRMURLParams : this.commitCRMForm.value.commitCRMURLParams,
        }
      };

      const response = await this.service.save(data).toPromise();
      
      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingCommitCRMSSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingCommitCRMSSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}
