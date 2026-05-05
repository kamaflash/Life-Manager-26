import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConcesionaryComponent } from './concesionary.component';

describe('ConcesionaryComponent', () => {
  let component: ConcesionaryComponent;
  let fixture: ComponentFixture<ConcesionaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConcesionaryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConcesionaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
