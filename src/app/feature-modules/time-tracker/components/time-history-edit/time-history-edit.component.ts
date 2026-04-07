import { Component, OnInit } from '@angular/core';
import { EditAreaBase } from '../../classes/edit-area-base';
import { EditAreaBaseI } from '../../interfaces/EditAreaBaseI';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { TimeHistoryItem } from '../../models/time-history-item';

@Component({
  selector: 'app-time-history-edit',
  templateUrl: './time-history-edit.component.html',
  styleUrls: ['./time-history-edit.component.scss']
})
export class TimeHistoryEditComponent extends EditAreaBase implements OnInit, EditAreaBaseI {

  public form = new UntypedFormGroup({
    startTime: new UntypedFormControl('', [Validators.required]),
    endTime: new UntypedFormControl('', [Validators.required])
  });

  constructor() {
    super();
  }

  ngOnInit() {
  }

  postEnableAction(): void {

  }

  setFormValue(item: TimeHistoryItem): void {
    this.form.controls.startTime.setValue(item.StartTime);
    this.form.controls.endTime.setValue(item.EndTime);
  }

}
