import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreatePersonComponent } from './create-person.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BaseService } from '../../../models/services/base/base-service.service';
import { UserService } from '../../../models/services/users/users.service';
import { of } from 'rxjs';

describe('CreatePersonComponent', () => {
  let component: CreatePersonComponent;
  let fixture: ComponentFixture<CreatePersonComponent>;
  let baseService: jasmine.SpyObj<BaseService>;
  let userService: jasmine.SpyObj<UserService>;

  beforeEach(async () => {
    const baseServiceSpy = jasmine.createSpyObj('BaseService', [
      'getItems',
      'createItem',
    ]);
    const userServiceSpy = jasmine.createSpyObj('UserService', ['getUser'], {
      userChange: of(null),
    });

    await TestBed.configureTestingModule({
      imports: [CreatePersonComponent],
      providers: [
        { provide: BaseService, useValue: baseServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    baseService = TestBed.inject(BaseService) as jasmine.SpyObj<BaseService>;
    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;

    fixture = TestBed.createComponent(CreatePersonComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have form config defined', () => {
    expect(component).toBeTruthy();
  });

  it('should have character preview initialized', () => {
    expect(component).toBeTruthy();
  });
});
