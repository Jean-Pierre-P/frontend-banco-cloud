import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminChequesComponent } from './admin-cheques';

describe('AdminChequesComponent', () => {
  let component: AdminChequesComponent;
  let fixture: ComponentFixture<AdminChequesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminChequesComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminChequesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});