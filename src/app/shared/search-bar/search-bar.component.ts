import { AfterContentChecked, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { debounceTime, filter } from 'rxjs/operators';
import { AbstractValueAccessor, MakeProvider } from '../../core/control-value-accessor';

@Component({
  selector: 'search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
  providers: [MakeProvider(SearchBarComponent)],
})
export class SearchBarComponent implements OnInit, AfterContentChecked, AbstractValueAccessor {
  @Input() placeholder: string = 'Placeholder';
  @Input() debounceTime: number = 1000;
  @Input() results: { icon: string, label: string, value: any }[] = [];
  @Input() optionLabel: string = 'label';
  @Input() selectedOption: any;
  @Input() disabled: boolean;
  @Input() readonly: boolean;
  @Input() companyError: boolean = false;
  @Input() noMargin: boolean = false;
  @Output() search = new EventEmitter();
  @Output() resultSelected = new EventEmitter();
  @Output() clearResult = new EventEmitter();
  @Output() selectedOptionChange = new EventEmitter();
  @Input() isValidationRequired: boolean = false;
  @Input() includeCompanyInLabel: boolean = false;
  searchSubject = new BehaviorSubject(null);
  @Input() searchValue: string;
  hideResults: boolean = false;

  constructor() { }

  _value: any;

  get value(): any {
    return this.selectedOption;
  }

  set value(v: any) {
    this.selectedOption = v;
  }

  writeValue(value: any): void {
    this.selectedOption = value;
    if (typeof value === 'string') {
      this.searchValue = value;
    }
    else if (value && typeof value !== 'string' && this.selectedOption && this.optionLabel && this.selectedOption.hasOwnProperty(this.optionLabel)) {
      this.searchValue = value[this.optionLabel];
    }
    else if (!value) {
      this.searchValue = '';
    }
  }

  onChange: (_: any) => void;
  onTouched: () => void;

  registerOnChange(fn: (_: any) => void): void {
    // throw new Error('Method not implemented.');
  }

  registerOnTouched(fn: () => void): void {
    // throw new Error('Method not implemented.');
  }

  ngAfterContentChecked(): void {
    // if (this.selectedOption && typeof this.selectedOption !== 'string') {
    //   this.searchValue = this.selectedOption[this.optionLabel];
    // }
    // else if (typeof this.selectedOption === 'string') {
    //   this.searchValue = this.selectedOption;
    // }
  }

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(this.debounceTime),
        filter((val) => val !== null),
      )
      .subscribe(res => {
        this.search.emit(res);
        this.hideResults = false;
      });
  }

  onInputClick() {
    this.hideResults = false;
    if (!this.searchValue && this.isValidationRequired) {
      this.companyError = true;
      this.onClose();
    }
  }

  onSearchKeyup(e) {
    if (!this.searchValue) {
      this.companyError = true;
      this.onClose();
    }
    this.searchSubject.next(this.searchValue);
  }

  onResultSelected(result: any) {
    this.searchValue = result[this.optionLabel];
    if (this.includeCompanyInLabel)
      this.searchValue = result[this.optionLabel] + " - " + result.clientName;
    this.selectedOption = result;
    this.selectedOptionChange.emit(result);
    this.resultSelected.emit(result);
    this.hideResults = true;
  }

  onClickOutside() {
    this.hideResults = true;
  }

  onClose() {
    this.selectedOption = null;
    this.selectedOptionChange.emit(null);
    this.searchValue = '';
    this.clearResult.emit();
  }
}
