import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChequeService } from './cheque';

describe('ChequeService', () => {
  let service: ChequeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ChequeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('obtenerMisCheques hace GET a /api/cheques/mios', () => {
    service.obtenerMisCheques().subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/api/cheques/mios'));
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('emitirCheque hace POST a /api/cheques con el cuerpo', () => {
    const body = { beneficiario: 'Juan', monto: 1000, fecha: '2026-11-30' };
    service.emitirCheque(body).subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/api/cheques'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({});
  });
});