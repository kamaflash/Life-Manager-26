import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobidComponent } from './jobid.component';

describe('JobidComponent', () => {
  let component: JobidComponent;
  let fixture: ComponentFixture<JobidComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobidComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobidComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
