import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagejobsComponent } from './pagejobs.component';

describe('PagejobsComponent', () => {
  let component: PagejobsComponent;
  let fixture: ComponentFixture<PagejobsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagejobsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagejobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
