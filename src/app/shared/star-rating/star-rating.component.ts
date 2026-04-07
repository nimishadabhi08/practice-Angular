import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  templateUrl: './star-rating.component.html',
  styleUrls: ['./star-rating.component.scss']
})
export class StarRatingComponent implements OnInit {
  @Input() rating: number = 0;
  @Input() editable: boolean = false;
  @Input() originalRating: number = 0;

  @Output() change = new EventEmitter<number>();
  isClearRating: boolean = false;
  constructor() { }

  ngOnInit() {
    this.originalRating = this.rating;
  }

  starSelected(rating: number): void {
    if (!this.editable) {
      return;
    }
    this.originalRating = rating;
    this.rating = rating;
    this.change.emit(rating);
    this.isClearRating = false;
  }

  onStarHover(rating: number): void {
    this.rating = rating;
  }

  resetRating(): void {
    if (!this.isClearRating)
      this.rating = this.originalRating;
    else
      this.rating = 0;
  }

  getClasses(star: number) {
    let classes = {};
    classes['active-' + this.rating] = this.rating >= star;
    if (this.editable) {
      classes['editable'] = true;
    }
    return classes;
  }

  cancelRating() {
    this.isClearRating = true;
    this.rating = 0;
    this.change.emit(this.rating);
  }
}
