/**
 * TABLI HOTEL - Client-Side Validation & Interactive Booking Helpers
 */
document.addEventListener('DOMContentLoaded', () => {
  const checkInInput = document.getElementById('check_in');
  const checkOutInput = document.getElementById('check_out');
  const roomSelect = document.getElementById('room_id');
  const priceSummary = document.getElementById('booking-price-summary');

  function updateBookingEstimate() {
    if (!checkInInput || !checkOutInput || !roomSelect || !priceSummary) return;

    const checkIn = new Date(checkInInput.value);
    const checkOut = new Date(checkOutInput.value);
    const selectedOption = roomSelect.options[roomSelect.selectedIndex];
    const nightlyRate = selectedOption ? parseFloat(selectedOption.dataset.price || '0') : 0;

    if (!isNaN(checkIn.getTime()) && !isNaN(checkOut.getTime()) && checkOut > checkIn && nightlyRate > 0) {
      const diffDays = Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      const total = diffDays * nightlyRate;
      priceSummary.innerHTML = `
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Duration</span>
          <strong class="tabular-nums">${diffDays} ${diffDays === 1 ? 'Night' : 'Nights'}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Rate per night</span>
          <span class="tabular-nums">ETB ${nightlyRate.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>
        <hr class="my-2">
        <div class="d-flex justify-content-between fs-5">
          <span>Estimated Total</span>
          <strong class="tabular-nums text-success">ETB ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
        </div>
      `;
    } else {
      priceSummary.innerHTML = '<p class="text-muted small mb-0">Select valid check-in, check-out dates, and a room to calculate your stay total in ETB.</p>';
    }
  }

  if (checkInInput && checkOutInput) {
    checkInInput.addEventListener('change', () => {
      if (checkInInput.value) {
        const nextDay = new Date(checkInInput.value);
        nextDay.setDate(nextDay.getDate() + 1);
        checkOutInput.min = nextDay.toISOString().split('T')[0];
        if (!checkOutInput.value || new Date(checkOutInput.value) <= new Date(checkInInput.value)) {
          checkOutInput.value = checkOutInput.min;
        }
      }
      updateBookingEstimate();
    });
    checkOutInput.addEventListener('change', updateBookingEstimate);
  }

  if (roomSelect) {
    roomSelect.addEventListener('change', updateBookingEstimate);
  }

  updateBookingEstimate();
});
