import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BoardingService, Booking, BoardingSequence } from '../../services/boarding';

@Component({
  selector: 'app-boarding',
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './boarding.html',
  styleUrl: './boarding.css'
})
export class BoardingComponent implements OnInit {
  bookings: Booking[] = [];
  newBooking: Booking = { booking_id: 0, seats: '' };
  boardingSequence: BoardingSequence[] = [];
  loading = false;
  error = '';
  success = '';
  stats: any = null;
  sessionId = '';
  selectedFile: File | null = null;
  showManualInput = true;

  constructor(private boardingService: BoardingService) { }

  ngOnInit(): void {
    this.loadSampleData();
  }

  
  loadSampleData(): void {
    this.boardingService.getSampleData().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.bookings = [...response.data];
        }
      },
      error: (error: any) => {
        console.error('Error loading sample data:', error);
      }
    });
  }

 
  addBooking(): void {
    if (this.newBooking.booking_id && this.newBooking.seats.trim()) {
      
      const exists = this.bookings.find(b => b.booking_id === this.newBooking.booking_id);
      if (exists) {
        this.error = `Booking ID ${this.newBooking.booking_id} already exists`;
        return;
      }

      this.bookings.push({
        booking_id: this.newBooking.booking_id,
        seats: this.newBooking.seats.trim()
      });
      
      this.newBooking = { booking_id: 0, seats: '' };
      this.error = '';
    } else {
      this.error = 'Please enter both booking ID and seats';
    }
  }

  
  removeBooking(index: number): void {
    this.bookings.splice(index, 1);
  }

  
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.error = '';
    }
  }

  
  uploadFile(): void {
    if (!this.selectedFile) {
      this.error = 'Please select a file to upload';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.boardingService.uploadFile(this.selectedFile).subscribe({
      next: (response: any) => {
        this.handleSequenceResponse(response);
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  generateSequence(): void {
    if (this.bookings.length === 0) {
      this.error = 'Please add at least one booking';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.boardingService.generateSequence(this.bookings).subscribe({
      next: (response: any) => {
        this.handleSequenceResponse(response);
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

 
  private handleSequenceResponse(response: any): void {
    if (response.success) {
      this.boardingSequence = response.sequence;
      this.stats = response.stats;
      this.sessionId = response.sessionId;
      this.success = response.message;
      this.error = '';
    } else {
      this.error = response.message || 'Failed to generate sequence';
    }
  }

  clearAll(): void {
    this.bookings = [];
    this.boardingSequence = [];
    this.stats = null;
    this.error = '';
    this.success = '';
    this.sessionId = '';
    this.selectedFile = null;
  }

  toggleInputMethod(): void {
    this.showManualInput = !this.showManualInput;
    this.error = '';
    this.success = '';
  }

  
  validateBookings(): void {
    if (this.bookings.length === 0) {
      this.error = 'No bookings to validate';
      return;
    }

    this.loading = true;
    this.boardingService.validateBookings(this.bookings).subscribe({
      next: (response: any) => {
        if (response.valid) {
          this.success = 'All bookings are valid!';
          this.error = '';
        } else {
          this.error = response.errors.join(', ');
          this.success = '';
        }
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

 
  getObjectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }
}
