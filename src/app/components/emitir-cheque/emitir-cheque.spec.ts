import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EmitirChequeComponent } from './emitir-cheque';

describe('EmitirChequeComponent', () => {
  let component: EmitirChequeComponent;
  let fixture: ComponentFixture<EmitirChequeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmitirChequeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(EmitirChequeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});