import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelocationProgressComponent } from './relocation-progress.component';

describe('RelocationProgressComponent', () => {
  let component: RelocationProgressComponent;
  let fixture: ComponentFixture<RelocationProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelocationProgressComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RelocationProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
