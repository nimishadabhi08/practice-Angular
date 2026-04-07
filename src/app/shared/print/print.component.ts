import { Component, Input, Injectable } from '@angular/core';

// @Component({
//     selector: 'app-print',
// //     template:
// //         `<p-dropdown [options]="brands"
// //     [name]="selectedBrands"
// //     [styleClass]="'hike-cust-drop'"
// //     [(ngModel)]="selectedBrands"
// //     [filter]="true"
// //     [autoWidth]="false"
// //      appendTo="body"
// //     (ngModelChange)="selectedBrandsChange.emit(selectedBrands)"
// //     (onChange)="selectedBrandsNameChange.emit($event)">
// // </p-dropdown>`
// })

@Injectable()
export class PrintComponent {
    // @Input() Show = false;
    constructor() {

    }
    printList(table) {
        const style = `<style type=\'text/css\'>\
        @media print{\
          table{width: 100%; border: 1px solid #d6dee5; border-collapse: collapse; text-align: left;}\
          table th { border: 1px solid #d6dee5;border-bottom: 0px; background: #e9ecef; font-weight: 600; 
            text-transform: uppercase; font-family: \'Montserrat\', sans-serif;}\
          table th, table td { padding: 6px 15px; border: 1px solid #d6dee5; font-family: \'Montserrat\', sans-serif; }\
          table tr td:last-child, table tr th:last-child{display: none}\
        }\
      </style>`;
        // let thead = jQuery('.ui-table-scrollable-header-table thead').html();
        // let tbody = jQuery('.ui-table-scrollable-body-table tbody').html();
        // let table = "<table><thead>" + thead + "</thead><tbody>" + tbody + "</tbody></table>";
        window.frames['print_frame'].document.body.innerHTML = table + style;
        window.frames['print_frame'].window.focus();
        window.frames['print_frame'].window.print();
    }
}
