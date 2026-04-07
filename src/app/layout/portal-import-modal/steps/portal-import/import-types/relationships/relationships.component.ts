import { Component, OnInit, Injector } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';

@Component({
  selector: 'app-relationships',
  templateUrl: './relationships.component.html',
  styleUrls: ['./relationships.component.scss']
})
export class RelationshipsComponent extends ImportBase implements OnInit {

  public columns = {
    'Item1-Company': { title: 'Item1 Company', width: '100px' },
    'Item1-Name': { title: 'Item1 Name', width: '100px' },
    'Item1-Type': { title: 'Item1 Type', width: '150px' },
    'Item2-Company': { title: 'Item2 Company', width: '180px' },
    'Item2-Name': { title: 'Item2 Name', width: '100px' },
    'Item2-Type': { title: 'Item2 Type', width: '100px' },
    'RelationshipNote': { title: 'Relationship Note', width: '100px' }
  };

  constructor(_injector: Injector) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Relationships', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Relationship';
  }

}
