import { Component, OnInit, ViewEncapsulation, Output, EventEmitter, Input } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ClearDate } from '../../security/log/models/logs.model';

@Component({
  selector: 'clear-logs',
  templateUrl: './clear-logs.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ClearLogsComponent implements OnInit {
  @Input() public clearDateInput: ClearDate;
  @Input() public dateFormatForNg2Datetime: string;
  @Output() private submit = new EventEmitter();
  public clearLogsGroup: UntypedFormGroup;
  public get clearLogsDate(): AbstractControl { return this.clearLogsGroup.get('clearLogsDate'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    this.clearLogsGroup = this._fb.group({
      clearLogsDate: [new Date(), Validators.required]
    });
  }

  public onClearLogsSubmit() {
    this.submit.emit({date: this.clearLogsGroup.value.clearLogsDate});
  }

}
