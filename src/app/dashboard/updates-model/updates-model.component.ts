import { Component, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DashboardService } from '../dashboard.service';
import {Observable} from 'rxjs';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'updates-model',
  templateUrl: './updates-model.template.html',
  styleUrls: ['../dashboard.style.scss'],
})

export class UpdateModelComponent {
  loading: boolean = false;
  updates: any[] = [];
  @ViewChild('updateModel', { static: true }) UpdateModelComponent: ModalDirective;

  constructor(
    private dashboardService: DashboardService,
    private loader: LoaderService,
  ) {
  }

  show() {
    return new Observable(observer => {
      this.getUpdate().subscribe(result => {
        this.UpdateModelComponent.show();
        observer.next(result);
      }, error => {
        observer.error(error);
      });
    });
  }

  close() {
    this.UpdateModelComponent.hide();
  }

  getUpdate() {
    return new Observable(observer => {
      this.loader.show();
      this.dashboardService.getUpdates()
        .subscribe(response => {
          if (response.Error) {
            observer.error(response.Error);
          } else {
            this.updates = response;
            this.loader.hide();
            observer.next();
          }
        });
    });
  }

}
