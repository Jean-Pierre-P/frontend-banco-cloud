import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AutorizarClientesComponent } from './autorizar-clientes';

describe('AutorizarClientesComponent', () => {
  let component: AutorizarClientesComponent;
  let fixture: ComponentFixture<AutorizarClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutorizarClientesComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AutorizarClientesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});