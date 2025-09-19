import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface Booking {
  booking_id: number;
  seats: string;
}

export interface BoardingSequence {
  seq: number;
  booking_id: number;
  seats: string;
  maxDistance: number;
}

export interface BoardingResponse {
  success: boolean;
  sessionId: string;
  sequence: BoardingSequence[];
  stats: {
    totalBookings: number;
    averageDistance: number;
    uniqueDistances: number;
    distanceDistribution: { [key: string]: number };
  };
  message: string;
}

export interface ValidationResponse {
  success: boolean;
  valid: boolean;
  errors: string[];
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class BoardingService {
  private baseUrl = 'http://localhost:3000/api/boarding';

  constructor(private http: HttpClient) { }

  
  generateSequence(bookings: Booking[]): Observable<BoardingResponse> {
    return this.http.post<BoardingResponse>(`${this.baseUrl}/generate`, { bookings })
      .pipe(
        catchError(this.handleError)
      );
  }

 
  uploadFile(file: File): Observable<BoardingResponse> {
    const formData = new FormData();
    formData.append('bookingFile', file);

    return this.http.post<BoardingResponse>(`${this.baseUrl}/upload`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  getSequence(sessionId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/sequence/${sessionId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  
  validateBookings(bookings: Booking[]): Observable<ValidationResponse> {
    return this.http.post<ValidationResponse>(`${this.baseUrl}/validate`, { bookings })
      .pipe(
        catchError(this.handleError)
      );
  }

  
  getSampleData(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/sample-data`)
      .pipe(
        catchError(this.handleError)
      );
  }

  
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
     
      errorMessage = `Error: ${error.error.message}`;
    } else {
     
      errorMessage = error.error?.message || `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error('HTTP Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
