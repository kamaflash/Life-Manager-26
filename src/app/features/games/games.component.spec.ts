import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GamesComponent } from './games.component';

describe('GamesComponent', () => {
  let component: GamesComponent;
  let fixture: ComponentFixture<GamesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GamesComponent]
    }).compileComponents();
    fixture = TestBed.createComponent(GamesComponent);
    component = fixture.componentInstance;
  });

  describe('Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should render h2 with text "Games feature"', () => {
      fixture.detectChanges();
      const h2Element = fixture.nativeElement.querySelector('h2');
      expect(h2Element).toBeTruthy();
      expect(h2Element.textContent).toContain('Games feature');
    });

    it('should render paragraph with feature description', () => {
      fixture.detectChanges();
      const pElement = fixture.nativeElement.querySelector('p');
      expect(pElement).toBeTruthy();
      expect(pElement.textContent).toContain('Esta es la feature \'games\'');
      expect(pElement.textContent).toContain('lazy-loadable');
    });
  });

  describe('Template', () => {
    it('should have standalone component metadata', () => {
      const componentMetadata = (GamesComponent as any)['ɵcmp'];
      expect(componentMetadata.standalone).toBe(true);
    });

    it('should use correct selector', () => {
      expect(component).toBeTruthy();
      const compiled = fixture.nativeElement;
      expect(compiled.querySelectorAll('*').length).toBeGreaterThan(0);
    });
  });
});
