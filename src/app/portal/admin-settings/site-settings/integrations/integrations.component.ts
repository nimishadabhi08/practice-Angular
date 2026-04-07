import { Component, OnInit, OnDestroy } from '@angular/core';
import { IntegrationsService } from './service/integrations.service';
import { Subscription, BehaviorSubject, Subject } from 'rxjs';
import { trigger, transition, query, style, stagger, animate, keyframes } from '@angular/animations';
import { debounceTime, tap } from 'rxjs/operators';
import { SharedService } from '../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-integrations',
  templateUrl: './integrations.component.html',
  styleUrls: ['./integrations.component.scss'],
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', style({ opacity: 0 }), { optional: true }),
        query(':enter', stagger('35ms', [
          animate('.35s ease', keyframes([
            style({ opacity: 0, transform: 'scale(1.1)', offset: 0 }),
            style({ opacity: 1, transform: 'scale(1)', offset: 1 })
          ]))
        ]), { optional: true })
      ])
    ])
  ]
})
export class IntegrationsComponent implements OnInit, OnDestroy {

  public integrationsList: any[] = [];

  public activeTab = 0;

  private _subscription = new Subscription();

  constructor(
    private _intergrationsService: IntegrationsService,
    private sharedService: SharedService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.sharedService.setAdminSettingsTitle(null, this.translate.instant('langIntegrations'));
    this._subscription.add(
      this._updateIntegrationsList()
    );

  }

  ngOnDestroy() {
    this._subscription.unsubscribe();

  }

  detectTabSwitch(group, i) {
    this.activeTab = i;

  }

  private _updateIntegrationsList(): Subscription {
    return this._intergrationsService.getIntegrations().pipe(
      debounceTime(10000)
    ).subscribe(
      integrationsList => {
        this.integrationsList = integrationsList;
      }
    );
  }

}
