import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractValueAccessor, MakeProvider } from '../../core/control-value-accessor';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-entity-search-bar',
  templateUrl: './entity-search-bar.component.html',
  styleUrls: ['./entity-search-bar.component.scss']
})
export class EntitySearchBarComponent implements OnInit, OnChanges, OnDestroy,  AbstractValueAccessor {
  @Input() selectedEntity: any;
  @Input() disabled: boolean;
  @Input() readonly: boolean;
  @Input() error: boolean;
  @Input() noMargin: boolean;
  @Input() clientId: string = '';
  @Input() searchType: string = 'contact'; // 'contact', 'site', 'device', etc.
  @Input() placeholder: string = '';
  @Input() optionLabel: string = 'name';
  @Input() globalSearch: string = '1';
  @Output() selectedEntityChange = new EventEmitter();
  @Output() lookupResults = new EventEmitter();
  results: any[] = [];
  searchValue: string = ''; 
  private lastClientId: string = ''; 

  constructor(
    private sharedService: SharedService,
  ) { }

  ngOnInit(): void {
    // Store initial clientId
    this.lastClientId = this.clientId;
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Check if clientId has changed
    if (changes.clientId && !changes.clientId.firstChange) {
      const newClientId = changes.clientId.currentValue;
      const prevClientId = changes.clientId.previousValue;
      
      if (newClientId !== prevClientId) {
        console.log(`ClientId changed from ${prevClientId} to ${newClientId}`);
        this.lastClientId = newClientId;
        this.results = [];
        this.search('');
      }
    }
  }

  refreshSearch(): void {
    if (this.searchValue && this.searchValue.trim()) {
      this.search(this.searchValue);
    }
  }

  
  _value: any;
  
  get value(): any {
    return this.selectedEntity;
  }
  
  set value(v: any) {
    this.selectedEntity = v;
  }
  
  writeValue(value: any): void {
    this.selectedEntity = value;
  }
  
  onChange: (_: any) => void = () => {};
  onTouched: () => void = () => {};
  
  registerOnChange(fn: (_: any) => void): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  ngOnDestroy(): void {
    this.resetSearch();
  }

  resetSearch(): void {
    this.results = [];
    this.searchValue = '';
  }
  
  search(val: string) {
    this.searchValue = val;
    this.results = [];
    this.sharedService.getLookupData(val, this.clientId, this.searchType, this.globalSearch).subscribe(
      (response) => {
        if (response) {
          this.results = response;
          this.lookupResults.emit({results: this.results, searchType: this.searchType});
        }
      }, 
      (error) => {
        console.error(`${this.searchType} search error:`, error);
        this.results = [];
        this.lookupResults.emit({results: this.results, searchType: this.searchType});
      }
    );
  }
  
  onResultSelected(result: any) {
    this.selectedEntity = result;
    this.selectedEntityChange.emit(result);
    
    if (this.onChange) {
      this.onChange(result);
    }
    this.results = [];
    this.onTouched();
  }
  
  onClear() {
    this.selectedEntity = null;
    this.selectedEntityChange.emit(null);
    
    if (this.onChange) {
      this.onChange(null);
    }
    
    this.onTouched();
  }

  public reset(): void {
    this.resetSearch();
  }
}