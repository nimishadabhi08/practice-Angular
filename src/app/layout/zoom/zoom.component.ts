import { Component, OnDestroy, ViewEncapsulation } from '@angular/core';
import { Observable } from 'rxjs';
import { ErrorService } from '../../services/error.service';

@Component({
  selector: 'app-zoom',
  
  templateUrl: './zoom.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ZoomComponent implements OnDestroy {
  public errorMessage$: Observable<string>;

  constructor(
    private _errorService: ErrorService) {
    //alert(3);
  }

  ngOnDestroy() {    
    
  }
}
