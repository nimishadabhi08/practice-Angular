import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-shimmering-loader',
  templateUrl: './shimmering-loader.component.html',
  styleUrls: ['./shimmering-loader.component.scss']
})
export class ShimmeringLoaderComponent implements OnInit {
  @Input() width: string = '100%';
  @Input() height: string = '24px';
  @Input() type: string = 'normal';

  constructor() { }

  ngOnInit(): void {
  }

}
