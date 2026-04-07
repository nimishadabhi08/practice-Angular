import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-integration-state',
  templateUrl: './integration-state.component.html',
  styleUrls: ['./integration-state.component.scss']
})
export class IntegrationStateComponent implements OnInit {
  @Input() data: any;
  integrationState: string = "";
  constructor() { }

  ngOnInit() {
  }

  getResult() {
    this.integrationState = '';
    if (this.data && this.data.hasOwnProperty('Integrations')) {
      this.data.Integrations.forEach((ele, index) => {
        if (index != this.data.Integrations.length - 1) {
          this.integrationState += ele['Integration'] + ', ';
        }
        else {
          this.integrationState += ele['Integration'];
        }
      });
    }
    return this.integrationState;
  }
}
