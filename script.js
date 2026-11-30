// RC Rentals & Tours - Rental Message Builder (v0.5.0)

// Find the message builder section on the current branch page
const draftSection = document.querySelector('.draft');

// Only run this script on pages that have the message builder
if (draftSection) {
  // Read which branch page we are on ("Hiriketiya" or "Matara")
  const branchName = draftSection.dataset.branch || 'Hiriketiya';

  // Exact vehicle lists in priority order for each rental type
  const vehiclesByType = {
    'Self-Drive': ['Suzuki Wagon R', 'Toyota Prius', 'Scooter'],
    'With Driver': ['Van', 'Toyota Prius', 'Suzuki Wagon R'],
    'Airport Ride': ['Toyota Prius', 'Suzuki Wagon R', 'Van']
  };

  // Grab all form inputs, preview box, and copy button from the page
  const rentalTypeSelect = document.getElementById('rental-type');
  const vehicleSelect = document.getElementById('vehicle');
  const startDateInput = document.getElementById('start-date');
  const startTimeSelect = document.getElementById('start-time');
  const endDateInput = document.getElementById('end-date');
  const endTimeSelect = document.getElementById('end-time');
  const endLabel = document.getElementById('end-label');
  const previewBox = document.getElementById('message-preview');
  const copyBtn = document.getElementById('copy-btn');
  const copyHint = document.getElementById('copy-hint');

  // Build clean 30-minute time choices from 12:00 AM to 11:30 PM
  function fillTimeOptions(selectElement) {
    for (let hour = 0; hour < 24; hour++) {
      for (const mins of ['00', '30']) {
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        const label = `${displayHour}:${mins} ${period}`;
        const option = document.createElement('option');
        option.value = label;
        option.textContent = label;
        if (label === '10:00 AM') option.selected = true;
        selectElement.appendChild(option);
      }
    }
  }

  // Replace vehicle dropdown choices whenever Rental Type changes
  function updateVehicleOptions() {
    const chosenType = rentalTypeSelect.value;
    const list = vehiclesByType[chosenType] || [];
    vehicleSelect.innerHTML = '';
    for (const item of list) {
      const option = document.createElement('option');
      option.value = item;
      option.textContent = item;
      vehicleSelect.appendChild(option);
    }
    endLabel.textContent = chosenType === 'Airport Ride' ? 'To (Optional return)' : 'To (Date & Time)';
  }

  // Turn a YYYY-MM-DD date string into a friendly format like "5 Dec 2026"
  function formatNiceDate(isoDate) {
    if (!isoDate) return '[Select date]';
    const [year, month, day] = isoDate.split('-').map(Number);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[month - 1]} ${year}`;
  }

  // Build and show the live WhatsApp message inside the preview box
  function updateMessagePreview() {
    const type = rentalTypeSelect.value;
    const vehicle = vehicleSelect.value;
    const fromText = `${formatNiceDate(startDateInput.value)} at ${startTimeSelect.value}`;
    const lines = [
      `Hi! I'd like to check availability in ${branchName}:`,
      `• Rental Type: ${type}`,
      `• Vehicle: ${vehicle}`,
      `• From: ${fromText}`
    ];

    // Include the return line unless Airport Ride has no return date chosen
    if (type !== 'Airport Ride' || endDateInput.value) {
      const toText = `${formatNiceDate(endDateInput.value)} at ${endTimeSelect.value}`;
      lines.push(`• To: ${toText}`);
    }

    previewBox.textContent = lines.join('\n');
  }

  // Prevent picking past dates by setting today as the earliest date
  const todayIso = new Date().toISOString().split('T')[0];
  startDateInput.min = todayIso;
  endDateInput.min = todayIso;

  // Keep the return date from falling earlier than the pickup date
  startDateInput.addEventListener('change', () => {
    endDateInput.min = startDateInput.value || todayIso;
    if (endDateInput.value && endDateInput.value < startDateInput.value) {
      endDateInput.value = startDateInput.value;
    }
    updateMessagePreview();
  });

  // Update vehicles and message whenever Rental Type changes
  rentalTypeSelect.addEventListener('change', () => {
    updateVehicleOptions();
    updateMessagePreview();
  });

  // Refresh the message preview whenever vehicle, time, or return date changes
  vehicleSelect.addEventListener('change', updateMessagePreview);
  startTimeSelect.addEventListener('change', updateMessagePreview);
  endDateInput.addEventListener('change', updateMessagePreview);
  endTimeSelect.addEventListener('change', updateMessagePreview);

  // Copy the drafted message to the visitor's clipboard when clicked
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(previewBox.textContent);
      copyBtn.textContent = 'Copied! ✓';
      copyHint.textContent = 'Copied — tap WhatsApp Anytime above and paste.';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Message';
        copyHint.textContent = 'Copy and paste into WhatsApp above.';
      }, 2500);
    } catch {
      copyHint.textContent = 'Select the preview text above and copy manually.';
    }
  });

  // Fill initial dropdowns and show the starter preview on page load
  fillTimeOptions(startTimeSelect);
  fillTimeOptions(endTimeSelect);
  updateVehicleOptions();
  updateMessagePreview();
}
