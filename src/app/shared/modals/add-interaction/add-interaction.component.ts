import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Form, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { DateFormatService } from '../../../services/date-format.service';
import { InteractionSaveModel } from '../../models/interaction-save.model';
import { PrimeOption } from '../../models/prime-option.model';
import { UserModel } from '../../models/user.model';
import { SharedService } from '../../shared.service';
import { AddInteractionService } from './add-interaction.service';

@Component({
  selector: 'app-add-interaction',
  templateUrl: './add-interaction.component.html',
  styleUrls: ['./add-interaction.component.scss']
})
export class AddInteractionComponent implements OnInit {
  title = 'Add Interaction';
  reviewers: UserModel[];
  dateFormatForNg2Datetime: string;
  interactionForm: UntypedFormGroup;
  objectTypeOptions: PrimeOption[] = [];
  objectOptions: PrimeOption[] = [];
  selectedCompany: any = { clientName: '' };

  // FormGroup
  get itemType() { return this.interactionForm.get('itemType') }
  get itemId() { return this.interactionForm.get('itemId') }
  get note() { return this.interactionForm.get('note') }
  get date() { return this.interactionForm.get('date') }
  get reviewer() { return this.interactionForm.get('reviewer') }

  constructor(
    public modalRef: BsModalRef,
    private interactionService: AddInteractionService,
    private dateFormatService: DateFormatService,
    private fb: UntypedFormBuilder,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private datePipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.getReviewerDropdown();
    this.getDateTimeFormat();
    this.getObjectTypes();

    // Initialize form
    this.interactionForm = this.fb.group({
      itemType: [''],
      itemId: [''],
      note: ['', [Validators.required]],
      date: [''],
      reviewer: [''],
    });
  }

  onSave(event) {
    if (this.itemType.value.length === 0) {
      this.toastr.error(this.translate.instant('langObjectTypeRequired'));
      return;
    }
    if (this.itemId.value.length === 0) {
      this.toastr.error(this.translate.instant('langObjectRequired'));
      return;
    }
    if (this.note.value.length === 0) {
      this.toastr.error(this.translate.instant('langNoteRequired'));
    }

    const interaction: InteractionSaveModel = {
      ItemType: this.itemType.value,
      ItemID: this.itemId.value,
      FollowupByID: this.reviewer.value ? this.reviewer.value.UserID : '0',
      FollowupByDate: this.datePipe.transform(this.date.value, 'dd-MM-yyyy'),
      WHNote: this.note.value,
    };

    this.interactionService.saveInteraction(interaction).subscribe(res => {
      if (res && res.Save === 'Success') {
        this.toastr.success(this.translate.instant('langInteractionAddedSuccessfully'));
        this.modalRef.hide();
      }
      else {
        this.toastr.error(this.translate.instant('langInteractionAddedError'));
      }
    }, (err) => this.toastr.error(this.translate.instant('langInteractionAddedError')));
  }

  getReviewerDropdown() {
    this.interactionService.getReviewers().subscribe(response => {
      this.reviewers = response.Users;
    });
  }

  private getDateTimeFormat() {
    this.dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  private getObjectTypes() {
    this.sharedService.getObjectTypes().subscribe(response => {
      response.CustomTemplatePortalObjects.forEach(item => {
        this.objectTypeOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.interactionForm.patchValue({
        itemType: this.objectTypeOptions[0].value
      });
    }, error => {
      this.toastr.error(this.translate.instant('langGettingObjecTypetError'));
      throw error;
    });

    this.getObjects();
  }

  private getObjects(val?) {
    if (this.selectedCompany && this.selectedCompany.clientId && this.itemType.value) {
      const rID = val == 'KB' ? 'PortalCustomOptions' : 'PortalObject';
      const itemType = val == 'KB' ? 'CompanyGlobalKBList' : this.itemType.value;
      this.sharedService.getObjects(rID, itemType, this.selectedCompany.clientId.toString()).subscribe(response => {
        this.objectOptions = [];
        const responseKey = Object.keys(response);
  
        response[responseKey[0]].forEach(item => {
          const keys = Object.keys(item);
          this.objectOptions.push({
            label: item[keys[1]],
            value: item[keys[0]]
          });
        });
  
        this.interactionForm.patchValue({
          itemId: this.objectOptions.length > 0 ? this.objectOptions[0].value : '',
        });              
      }, error => {
        this.toastr.error(this.translate.instant('langGettingObjectError'));
        throw error;
      });      
    }
  }

  onCompanyChange(event) {
    this.selectedCompany = event;
    this.getObjects();
  }

  onItemTypeChange() {
    this.getObjects();
  }
}
