import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SharedService } from '../shared.service';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';
import { ModalDirective } from 'ngx-bootstrap/modal';

interface PortalResponse {
  Response?: string;
  Link?: string;
  LinkText?: string;
  success?: string;
  error?: string;
}

@Component({
  selector: 'app-ai-search-support',
  templateUrl: './ai-search-support.component.html',
  styleUrls: ['./ai-search-support.component.scss']
})

export class AiSearchSupportComponent implements OnInit, AfterViewInit {
  searchKey: string;
  errorMessage: string;
  searchSubject = new Subject<string>();
  aiResult: PortalResponse;

  @ViewChild('searchInput', { static: false }) searchInput!: ElementRef;

  constructor(private _sharedService: SharedService, 
              private _translateService: TranslateService, 
                  private _loader: LoaderService,
                  private modalRef: ModalDirective) {
    
  }

  ngOnInit(): void {
    this.initializeSearch();
    this.modalRef.onShown.subscribe(() => {
      this.setFocusOnInput();
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setFocusOnInput();
    }, 1000);
  }

  setFocusOnInput() {
    if (this.searchInput) {
      this.searchInput.nativeElement.focus();
    }
  }

  initializeSearch() {
    this.searchSubject
      .pipe(
        debounceTime(1000),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.reset();
        this._loader.show();
        this._sharedService.getAISearchResult(value).subscribe((res: any) => {
          this._loader.hide();
          if (res && res?.success === 'false') {
            this.errorMessage = res?.error || this._translateService.instant('langThereisanError');
          } else {
            this.aiResult = res;
            if (res?.Response) {
              this.aiResult.Response = res?.Response?.replace(/\n/g, '<br/>');
            }
            this.aiResult.LinkText = `${this._translateService.instant('langSearchOurKBFor')} "${this.searchKey}"`;
          }
        }, (error) => {
          console.error(error)
          this._loader.hide();
          this.searchKey = '';
          this.errorMessage = this._translateService.instant('langThereisanError');
        })
      });
  }

  onSearchInputChange(value: string) {
    if (value?.trim()) {
      this.searchSubject.next(value);
    } else {
      this.reset();
    }
  }

  reset() {
    this.aiResult = null;
    this.errorMessage = null;
  }
}
