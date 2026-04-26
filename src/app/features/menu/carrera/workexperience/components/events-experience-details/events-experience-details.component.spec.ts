import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventsExperienceDetailsComponent } from './events-experience-details.component';

describe('EventsExperienceDetailsComponent', () => {
  let component: EventsExperienceDetailsComponent;
  let fixture: ComponentFixture<EventsExperienceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventsExperienceDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventsExperienceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
