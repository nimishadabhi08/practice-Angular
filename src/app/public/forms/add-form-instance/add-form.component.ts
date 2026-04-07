import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { PublicService } from '../../public.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AddEditFormModal } from '../add-edit-form-instance/add-edit-forms.component';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-form',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-form.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddForm implements OnInit, AfterViewChecked {

  loading: boolean = false;
  description: string = '';
  
  private paramsSub: Subscription;
  formId: string = "";
  formResponse: any = null;

  nameError: boolean = false;
  userNameError: boolean = false;
  userEmailError: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private service: PublicService,
    private translate: TranslateService,
    private router: Router) {

    this.paramsSub = route.queryParams.subscribe(params => {
      this.formId = params['Data'] ? params['Data'] : "";
    });

    this.getFormDetails();
    
  }

  public async getFormDetails() {
    try {

      this.loading = true;
      const response = await this.service.getFormDetails(this.formId).toPromise();

      if (response) {
        if (response.Message == "You can not fill out a public form while logged in. Please logoff or open a different browser to test.") {
          this.toastr.error(response.Message, "", {
            timeOut : 3000
          });
          this.router.navigate(['/public/forms'], { queryParams: { Permalink: GlobalConstants.public.permalink } });
        }
        else {
          if (response.RedirectEdit === true) {
            this.formResponse = response;
            this.onSubmit();
            //response["formID"] = response.FormID;
            //response["Name"] = response.Name.Text;
            //response["FormName"] = response.FormName.Text;
            //response["ClientID"] = response.ClientID ? response.ClientID : '';
            //localStorage.setItem("formInstance", JSON.stringify(response));
            //this.router.navigate(['/public/forms/edit-form'], { queryParams: { Permalink: GlobalConstants.public.permalink } });
          }
          else {
            this.formResponse = response;
          }
        }
      }
      else
        this.toastr.error(this.translate.instant('langGettingFormDetailError'));
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFormDetailError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  ngOnInit() {
    
  }

  ngAfterViewChecked() {
    
  }

  onSubmit() {
    if (this.formResponse.Name.Text && this.formResponse.UserName.Text && this.formResponse.UserEmail.Text) {
      this.nameError = false;
      this.userNameError = false;
      this.userEmailError = false;

      const body: any = new URLSearchParams();

      body.set('name', this.formResponse.Name.Text);
      body.set('ClientID', this.formResponse.ClientID ? this.formResponse.ClientID : '');

      body.set('FormTypeid', this.formResponse.FormTypeID ? this.formResponse.FormTypeID : '');

      body.set('FormID', this.formResponse.FormID);
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'FormInstance');
      body.set('UserID', 0);
      body.set('Table', 'invFormInstances');
      body.set('ID', '');
      body.set('TypeID', 'FormInstanceID');
      body.set('SubmitBy', this.formResponse.UserEmail.Text);
      body.set('username', this.formResponse.UserName.Text);
      body.set('useremail', this.formResponse.UserEmail.Text);

      this.service.addViewForms(this.formResponse.ClientID ? this.formResponse.ClientID : '', body)
        .subscribe(response => {

          if (response) {
            response["formID"] = this.formResponse.FormID;
            response["FormName"] = this.formResponse.FormName.Text;
            response["Name"] = this.formResponse.Name.Text;
            response["ClientID"] = this.formResponse.ClientID ? this.formResponse.ClientID : '';
            localStorage.setItem("formInstance", JSON.stringify(response));
            this.router.navigate(['/public/forms/edit-form'], { queryParams: { Permalink: GlobalConstants.public.permalink } });
          }
          else
            this.toastr.error(this.translate.instant('langFormFillError'));

          this.loading = false;
        }, error => {
          this.toastr.error(this.translate.instant('langFormFillError'));
          console.log('error: ', error);
          this.loading = false;
        });
    }
    else {
      if (!this.formResponse.Name.Text)
        this.nameError = true;
      else
        this.nameError = false;

      if (!this.formResponse.UserName.Text)
        this.userNameError = true;
      else
        this.userNameError = false;

      if (!this.formResponse.UserEmail.Text)
        this.userEmailError = true;
      else
        this.userEmailError = false;
    }
  }


  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

}
