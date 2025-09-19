import { TestBed } from '@angular/core/testing';

import { Boarding } from './boarding';

describe('Boarding', () => {
  let service: Boarding;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Boarding);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
