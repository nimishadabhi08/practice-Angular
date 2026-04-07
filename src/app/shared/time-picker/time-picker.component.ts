import { Component, ViewChild, OnInit, EventEmitter, Output,Input, SecurityContext, ViewEncapsulation, Host, HostBinding } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
declare let jQuery: any;

@Component({
  selector: 'app-time-picker',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './time-picker.template.html',
  encapsulation: ViewEncapsulation.None
})

export class TimePickerComponent implements OnInit {

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() field: any;

  constructor(
    private _toastr: ToastrService,
    private sanitizer: DomSanitizer,
    private _sharedService: SharedService) {
  }

  ngOnInit(): void { }

  onChange($event, isFrom) {
    if (isFrom)
      this.field.FieldValueFrom = $event;
    else
      this.field.FieldValueTo = $event;
    this.onValueChange.emit(this.field);
  }
  onChangeInput(isFrom) {
    if (isFrom)
      this.field.FieldValueFrom = '';
    else
      this.field.FieldValueTo = '';
    this.onValueChange.emit(this.field);
  }
}
