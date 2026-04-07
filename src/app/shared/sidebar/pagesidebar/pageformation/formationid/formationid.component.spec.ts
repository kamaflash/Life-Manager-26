import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormationidComponent } from './formationid.component';

describe('FormationidComponent', () => {
  let component: FormationidComponent;
  let fixture: ComponentFixture<FormationidComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormationidComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormationidComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
