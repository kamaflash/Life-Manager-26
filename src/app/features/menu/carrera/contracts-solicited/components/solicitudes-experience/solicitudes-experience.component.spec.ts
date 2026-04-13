import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SolicitudesExperienceComponent } from './solicitudes-experience.component';

describe('SolicitudesExperienceComponent', () => {
  let component: SolicitudesExperienceComponent;
  let fixture: ComponentFixture<SolicitudesExperienceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitudesExperienceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SolicitudesExperienceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
