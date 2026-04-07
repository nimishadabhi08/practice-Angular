import { Component, OnInit, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LoaderService } from '../../../components/loader/loader.service';

@Component({
  selector: 'liongard-metrics',
  templateUrl: './liongard-metrics.component.html',
  styleUrls: ['./liongard-metrics.component.scss']
})
export class LionGardMetrics implements OnInit {
  @ViewChild('lionGardMetricsModal', { static: true }) public lionGardMetricsModal: ModalDirective;
  constructor(private loader: LoaderService) { }
  jsonObject: any;

  ngOnInit(): void {
  }

  show(jsonObject) {
    this.loader.show();
    if (jsonObject && jsonObject.Value.length > 0)
      jsonObject.Value = jsonObject.Value.map(obj => this.convertNullValue(obj));

    this.jsonObject = jsonObject;
    setTimeout(() => {                        
      this.loader.hide();
    }, 1000);
    this.lionGardMetricsModal.show();
  }

  onHide() {
    this.lionGardMetricsModal.hide();
  }

  convertNullValue(obj) {
    for (let key in obj) {
      if (obj[key] === null) {
        obj[key] = ''; 
      }
    }
    return obj;
  }

}
