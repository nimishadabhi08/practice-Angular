import { Component, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../components/loader/loader.service';
declare const google: any;
import { Helpers } from '../../../core/helpers/customHelpers';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { SidebarService } from '../sidebar.service';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.template.html',
  styles: ['agm-map { height: 500px }']
})

export class MapsComponent {
  router: Router;
  record: any;
  accountId: any;

  markers: any = [];
  mapOptions = {
    lat: -2.608138,
    lng: 53.381021,
    zoom: 9
  }
  private geocoder;
  loading: boolean = false;
  response: any;

  @ViewChild('mapsModal', { static: true }) public mapsModal: ModalDirective;
  type: any;
  typeId: any;
  listId: any;
  clientId: any;
  queryprms: any;
  canMapShow: boolean = false;
  isMapShow: boolean = false;
  constructor(
    router: Router,
    public el: ElementRef,
    public toastr: ToastrService,
    private sidebarService: SidebarService,
    private cdRef: ChangeDetectorRef,
    private loader: LoaderService,
  ) {
  }

  show(record) {
    if (!this.isMapShow) {
      this.markers = [];
      this.record = Object.assign({}, record);
      const url = this.record.url
      if (url) {
        if (url.includes('sites')) {
          this.type = "SiteList";
        }
        if (url.includes('facilities')) {
          this.type = "FacilityList";
        }
        if (url.includes('cabinets')) {
          this.type = "CabinetList";
        }
        if (url.includes('companies')) {
          this.type = "CompanyList";
        }
      }

      if (this.record.typeId) {
        this.typeId = parseFloat(this.record.typeId);
      } else {
        this.typeId = 0;
      }

      if (this.record.listId) {
        this.listId = parseFloat(this.record.listId);
      } else {
        this.listId = 0;
      }

      this.canMapShow = true;

      // if (this.record.countNew) {
      //   this.record.queryprms = `&New=1`
      // }
      this.getRecords();
      this.mapsModal.show();
      this.isMapShow = true;
    }
  }

  getRecords() {
    const clientId = GlobalConstants.clientId ? parseFloat(GlobalConstants.clientId) : 0
    this.sidebarService.getList(this.typeId, clientId, this.record.queryprms, this.type, this.listId)
      .subscribe(response => {
        this.response = response.dataGrid;
        // if (document.querySelector('.modal-backdrop.fade.in.show')) {
        //   document.querySelector('.modal-backdrop.fade.in.show')['style'].zIndex = 1
        // }
        // if (document.querySelector('.modal.fade.child-overlay.in.show')) {
        //   document.querySelector('.modal.fade.child-overlay.in.show')['style'].zIndex = 1;
        // }

      this.initMap();

        this.loader.hide();
      }, error => {
        this.loader.hide();
        // if (document.querySelector('.modal-backdrop.fade.in.show')) {
        //   document.querySelector('.modal-backdrop.fade.in.show')['style'].zIndex = 1
        // }
        // if (document.querySelector('.modal.fade.child-overlay.in.show')) {
        //   document.querySelector('.modal.fade.child-overlay.in.show')['style'].zIndex = 1;
        // }

        throw error;
      });
  }

  initMap() {
    var _markers = [];
    var promises = [];
    this.response.forEach((item: any) => {
      if (item.Longitude != 0 && item.Longitude != 0) {
        _markers.push({
          lat: item.Latitude,
          lng: item.Longitude,
          title: item.Name,
          address: item.address,
          clientid: item.ClientID
        })
      }
      else {
        if (item.address != null && item.address != "")
          promises.push(this.getLatLng(item));
      }

    });

    if (promises.length > 0) {
      // Promise.all
      Promise.all(promises)
        .then(results => {
          results.forEach((result: any) => {
            if (result != null) {
              _markers.push(result);
            }
          })

          this.markers = _markers;
        })
    }
    else
      this.markers = _markers;

    this.cdRef.detectChanges();
    console.log(this.markers)
  }

  getLatLng(item) {
    let promise = new Promise((resolve, reject) => {
      if (!this.geocoder) this.geocoder = new google.maps.Geocoder();
      this.geocoder.geocode({
        'address': Helpers.getAddress(item, false)
      }, (results, status) => {
        console.log("results: ", results)
        console.log("status: ", status)
        if (status == 'OK') {
          // decompose the result
          if (results[0].geometry) {
            resolve({
              lat: results[0].geometry.location.lat(),
              lng: results[0].geometry.location.lng(),
              title: item.name,
              address: item.address,
              clientid: item.clientid,
              siteid: item.siteid
            });
          }
        } else if (status === google.maps.GeocoderStatus.OVER_QUERY_LIMIT) {
          console.log('Geocode was not successful for the following reason: ' + status);
          resolve(null);
        } else {
          console.log('Geocode was not successful for the following reason: ' + status);
          resolve(null);
        }
      });
    });

    return promise;

  }

  close() {
    // if (document.querySelector('.modal-backdrop.fade.in.show')) {
    //   document.querySelector('.modal-backdrop.fade.in.show')['style'].zIndex = 1040
    // }
    // if (document.querySelector('.modal.fade.child-overlay.in.show')) {
    //   document.querySelector('.modal.fade.child-overlay.in.show')['style'].zIndex = 1050;
    // }
    this.canMapShow = false;
    this.isMapShow = false;
    this.mapsModal.hide();
  }

  onHide() {
    this.canMapShow = false;
    this.isMapShow = false;
  }
}
