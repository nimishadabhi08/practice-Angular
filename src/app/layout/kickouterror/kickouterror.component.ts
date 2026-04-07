import { Component, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ErrorService } from '../../services/error.service';

@Component({
  selector: 'app-error',
  styleUrls: [ './kickouterror.style.scss' ],
  templateUrl: './kickouterror.template.html',
})
export class KickoutError implements OnDestroy {
  public errorMessage$: Observable<string>;

  constructor(
    private _errorService: ErrorService) {
    this.errorMessage$ = this._errorService.getErrorMessage();
  }

  ngOnDestroy() {    
    this._errorService.setErrorMessage(' ');
  }
}
