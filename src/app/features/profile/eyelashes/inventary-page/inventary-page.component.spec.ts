import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventaryPageComponent } from './inventary-page.component';

describe('InventaryPageComponent', () => {
  let component: InventaryPageComponent;
  let fixture: ComponentFixture<InventaryPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventaryPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventaryPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
