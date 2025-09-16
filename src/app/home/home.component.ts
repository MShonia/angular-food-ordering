import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  Renderer2,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subscription, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('sliderContainer', { read: ElementRef })
  sliderContainer!: ElementRef;
  photoArray: string[] = [];
  updatedIndex = 0;
  visiblePhotos = 3;
  private resizeSubscription?: Subscription;
  private destroy$ = new Subject<void>();

  constructor(
    private http: HttpClient,
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.fetchSliderImages();
    this.updateVisiblePhotos();
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('resize', this.onResize);
      this.renderSlider();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.onResize);
      this.resizeSubscription?.unsubscribe();
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  onResize = () => {
    if (isPlatformBrowser(this.platformId)) {
      this.updateVisiblePhotos();
      this.renderSlider();
    }
  };

  updateVisiblePhotos(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (window.innerWidth < 768) {
        this.visiblePhotos = 1;
      } else if (window.innerWidth < 1200) {
        this.visiblePhotos = 2;
      } else {
        this.visiblePhotos = 3;
      }
    }
  }

  fetchSliderImages(): void {
    this.http
      .get<any[]>('https://restaurant.stepprojects.ge/api/Products/GetAll')
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          this.photoArray = data.map((item) => item.image);
          if (this.photoArray.length > 0) {
            this.renderSlider();
          }
        },
        (error) => console.error('Error fetching slider images', error)
      );
  }

  renderSlider(): void {
    if (this.sliderContainer) {
      this.sliderContainer.nativeElement.innerHTML = '';
      for (let i = 0; i < this.visiblePhotos; i++) {
        let imageIndex = (this.updatedIndex + i) % this.photoArray.length;
        let imgDiv = this.renderer.createElement('div');
        this.renderer.setStyle(
          imgDiv,
          'backgroundImage',
          `url(${this.photoArray[imageIndex]})`
        );
        this.renderer.setStyle(imgDiv, 'backgroundSize', 'cover');
        this.renderer.setStyle(imgDiv, 'backgroundColor', 'white');
        this.renderer.setStyle(imgDiv, 'backgroundPosition', 'center');
        this.renderer.appendChild(this.sliderContainer.nativeElement, imgDiv);
      }
    }
  }
}
