import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { InteractionsComponent } from '../../components/interactions/interactions.component';
import { PwComponent } from '../../components/pw/pw.component';
import { SavedReport } from '../../models/advanced-search/reports.model';
import { ReportService } from '../../services/report.service';

@Component({
  selector: 'app-generate-report',
  templateUrl: './generate-report.component.html',
  styleUrls: ['./generate-report.component.scss']
})
export class GenerateReportComponent implements OnInit {

  @ViewChild("pwreport") public PwComponent: PwComponent;
  @ViewChild("interactionreport") public InteractionsComponent: InteractionsComponent;

  constructor(
    private route: ActivatedRoute,
    private reportService: ReportService,
  ) { }

  ngOnInit(): void {
    const params = this.route.snapshot.params;
    const queryParams = this.route.snapshot.queryParams;
    let displayOutOfService = (queryParams.DisplayOutOfService && (queryParams.DisplayOutOfService == "true" || queryParams.DisplayOutOfService == true)) ? true : false;
    var self = this;
    if (params.id) {
      // Create a SavedReport object for generating the report using advanced-search generateReport function
      this.reportService.requestReport({
        ReportCategory: queryParams.ReportCategory,
        ReportClass: queryParams.ReportClass, // TODO: obtain class
        DisplayOutOfService: displayOutOfService,
        ReportID: params.id,
        ReportName: queryParams.ReportName,
      } as SavedReport, GlobalConstants.clientId, function (result) {
        if (queryParams.ReportCategory == 'PW') {
          self.PwComponent.show(result, false);
        }
        else {
          self.InteractionsComponent.show(result, false);
        }
      });
    }
  }
}
