import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractValueAccessor } from '../../core/control-value-accessor';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-contact-search-bar',
  templateUrl: './contact-search-bar.component.html',
  styleUrls: ['./contact-search-bar.component.scss']
})
export class ContactSearchBarComponent implements OnInit, AbstractValueAccessor {
  @Input() selectedContact: any;
  @Input() disabled: boolean;
  @Input() readonly: boolean;

  @Output() selectedContactChange = new EventEmitter();
  
  results: any[] = [];

  constructor(
    private sharedService: SharedService,
  ) { }

  _value: any;

  get value(): any {
    return this.selectedContact;
  }

  set value(v: any) {
    this.selectedContact = v;
  }

  writeValue(value: any): void {
    this.selectedContact = value;
  }

  onChange: (_: any) => void;
  onTouched: () => void;

  registerOnChange(fn: (_: any) => void): void {
    // throw new Error('Method not implemented.');
  }

  registerOnTouched(fn: () => void): void {
    // throw new Error('Method not implemented.');
  }

  ngOnInit(): void {
  }

  search(val) {
    this.sharedService.contactSearch(val).subscribe(response => {
      if (response) {
        this.results = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  onResultSelected(result: any) {
    this.selectedContact = result;
    this.selectedContactChange.emit(result);
  }

  onClear() {
    this.selectedContact = null;
    this.selectedContactChange.emit(null);
  }

}
