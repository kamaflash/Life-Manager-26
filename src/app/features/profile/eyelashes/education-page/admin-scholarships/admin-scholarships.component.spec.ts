import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminScholarshipsComponent } from './admin-scholarships.component';

describe('AdminScholarshipsComponent', () => {
  let component: AdminScholarshipsComponent;
  let fixture: ComponentFixture<AdminScholarshipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminScholarshipsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminScholarshipsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
