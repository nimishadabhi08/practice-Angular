import { Component, HostBinding, OnInit, Inject, ViewEncapsulation, ViewChild, EventEmitter, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { Subscription } from 'rxjs/internal/Subscription';
import { SynopsisDashboardService } from './synopsis-dasboard.service';

@Component({
  selector: 'app-synopsis',
  styleUrls: ['./synopsis-dasboard.style.scss'],
  templateUrl: './synopsis-dasboard.template.html',
  encapsulation: ViewEncapsulation.None
})
export class SynopsisDashboardComponent implements OnInit, OnDestroy {

  clientId: any;

  constructor(private route: ActivatedRoute) {

    this.route.params.subscribe(params => {
      if (params.id) {
        this.clientId = params.id;
      }
    });
  }

  ngOnInit() {

  }

  ngOnDestroy() {

  }
}
