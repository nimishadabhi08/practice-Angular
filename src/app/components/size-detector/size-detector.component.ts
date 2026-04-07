import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { ScreenSize } from './screen-size.enum';
import { SizeDetectorService } from './size-detector.service';

@Component({
  selector: 'app-size-detector',
  templateUrl: './size-detector.component.html',
  styleUrls: ['./size-detector.component.scss']
})
export class SizeDetectorComponent implements OnInit {
  prefix = 'is-';
  sizes = [
    {
      id: ScreenSize.XS, name: 'xs', css: `d-block d-sm-none`
    },
    {
      id: ScreenSize.SM, name: 'sm', css: `d-none d-sm-block d-md-none`
    },
    {
      id: ScreenSize.MD, name: 'md', css: `d-none d-md-block d-lg-none`
    },
    {
      id: ScreenSize.LG, name: 'lg', css: `d-none d-lg-block d-xl-none`
    },
    {
      id: ScreenSize.XL, name: 'xl', css: `d-none d-xl-block`
    },
  ];

  constructor(
    private elementRef: ElementRef,
    private resizeSvc: SizeDetectorService
  ) {
  }

  @HostListener("window:resize", [])
  private onResize() {
    this.detectScreenSize();
  }

  ngAfterViewInit() {
    this.detectScreenSize();
  }

  ngOnInit() {

  }

  private detectScreenSize() {
    const currentSize = this.sizes.find(x => {
      // get the HTML element
      const el = this.elementRef.nativeElement.querySelector(`.${this.prefix}${x.id}`);

      // check its display property value
      const isVisible = window.getComputedStyle(el).display != 'none';

      return isVisible;
    });

    this.resizeSvc.onResize(currentSize.id);
  }

}
