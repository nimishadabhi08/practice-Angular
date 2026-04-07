import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppConfig } from '../../../../../app.config';
import { ContactAssignedCountModel } from '../models/contact-assigned-count.model';
import { DetailsAssignmentModel } from '../models/details-assignment.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyAssignmentsService {
  private readonly GET_COMPANY_ASSIGNMENTS_REPORT = this.config.config.p5apiURL + '/api/reports/companyassignmentreport';
  private readonly GET_COMPANY_ASSIGNMENTS_DETAILS = this.config.config.p5apiURL + '/api/reports/companyassignmentdetails';

  constructor(
    private config: AppConfig,
    private http: HttpClient,
  ) { }

  /**
   * Obtains the list and counts of the company assignments report.
   * 
   * @returns the Observable of the HTTP call
   */
  getCompanyAssignmentsReport() {
    return this.http.get(this.GET_COMPANY_ASSIGNMENTS_REPORT).pipe(
      catchError(err => throwError(err))
    );
  }

  /**
   * Obtains the details of a company assignment from a contact.
   * 
   * @param assignedCount is the model to be used
   * @param type is the type of the assignment
   * @returns the Observable of the HTTP call
   */
  getCompanyAssignmentDetails(assignedCount: ContactAssignedCountModel, type: 'assigned' | 'managed' | 'unassigned' | 'unmanaged') {
    let endpoint = this.GET_COMPANY_ASSIGNMENTS_DETAILS;

    switch (type) {
      case 'assigned':
        endpoint += `?Type=Assigned&ID=${assignedCount.UserID}`;
        break;
      case 'managed':
        endpoint += `?Type=Managed&ID=${assignedCount.UserID}`;
        break;
      case 'unassigned':
        endpoint += `?Type=Unassigned`;
        break;
      case 'unmanaged':
        endpoint += `?Type=Unmanaged`;
        break;
    }

    return this.http.get<DetailsAssignmentModel>(endpoint).pipe(
      catchError(err => throwError(err))
    );
  }
}
