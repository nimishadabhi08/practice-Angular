import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CompanyDashboardService } from '../company-dashboard.service';

@Component({
  selector: 'app-manage-services',
  templateUrl: './manage-services.component.html',
  styleUrls: ['./manage-services.component.scss']
})
export class ManageServicesComponent implements OnInit {
  ClientID: any;
  manageCompanyObject: any;
  configurations: any;
  devices: any;
  constructor(
    private companyServices: CompanyDashboardService,
    private route: ActivatedRoute,
    private toastr: ToastrService ) {
    this.route.paramMap.subscribe(params => {
      this.ClientID = params.get('id');
    });
  }

  ngOnInit(): void {
    this.getManageCompanyObjectServices();
  }

  getManageCompanyObjectServices() {
    this.companyServices.getManageCompanyObjectServices(this.ClientID).subscribe((response) => {
      this.manageCompanyObject = response;
      if (this.manageCompanyObject && this.manageCompanyObject.ObjectCategories && this.manageCompanyObject.ObjectCategories.length > 0) {
        var Configurations = this.manageCompanyObject.ObjectCategories.find((item) => item.Title == 'Configurations');
        if (Configurations) {
          if (Configurations.Configurations && Configurations.Configurations.length>0) {
            this.configurations = Configurations.Configurations;
            this.configurations.forEach((Configuration) => {
              Configuration['updateServicesLoad'] = false;
              Configuration['objectServices'] = '';
            });
          }
          else
            this.configurations = [];
        }
        

        var Devices = this.manageCompanyObject.ObjectCategories.find((item) => item.Title == 'Devices');
        if (Devices) {
          if (Devices.Devices && Devices.Devices.length>0) {
            this.devices = Devices.Devices;
            this.devices.forEach((device) => {
              device['updateServicesLoad'] = false;
              device['objectServices'] = '';
            });
          }
          else
            this.devices = [];
        }
        
      }
    });
  }

  getUpdateServices(object, index, type) {
    if (type == 'configuration')
      this.configurations[index].updateServicesLoad = true;
    else
      this.devices[index].updateServicesLoad = true;

    this.companyServices.getDiaplayCompanyObjectServices(object.ObjectID,object.ObjectCategory,this.ClientID).subscribe((response) => {
      if (type == 'configuration') {
        this.configurations[index].updateServicesLoad = false;
        this.configurations[index].objectServices = response;
      }
      else {
        this.devices[index].updateServicesLoad = false;
        this.devices[index].objectServices = response;
      }
    });
  }

  updateServiceQuickChange(object, type, service) {
    this.companyServices.updateServiceQuickChange(this.ClientID, type, object.ObjectID, service.ServiceNameID, service.ServiceDescription).subscribe((response) => {
      if (response.Success) {
        this.toastr.success(response.Message);
        service.ServiceDescription = '';
      }
      else
        this.toastr.warning(response.Message);
    });
  }

  updateServiceDescriptionQuickChange(object, type, service) {
    this.companyServices.updateServiceDescriptionQuickChange(this.ClientID, type, object.ObjectID, service.ServiceNameID, service.ServiceDescription).subscribe((response) => {
      if (response.Success)
        this.toastr.success(response.Message);
      else
        this.toastr.warning(response.Message);
    });
  }
}
