/* ESTADO GLOBAL */
const state = {
  pelicula: null,
  sala: null,
  fecha: null,
  horario: null,
  cantidad: 2,
  precioPorEntrada: 2800,
  asientos: [],
  pago: 'Mercado Pago'
};

const elements = {
  qtyMinus: document.getElementById('qtyMinus'),
  qtyPlus: document.getElementById('qtyPlus'),
  qtyDisplay: document.getElementById('qtyDisplay'),
  tipoEntrada: document.getElementById('tipoEntrada'),
  totalPriceEl: document.getElementById('totalPrice'),
  selectedSeatsText: document.getElementById('selectedSeats'),
  btnComprar: document.getElementById('btnComprar'),
  modalOverlay: document.getElementById('modalOverlay'),
  modalClose: document.getElementById('modalClose'),
  movieButtons: document.querySelectorAll('.btn-comprar'),
  horarios: document.querySelectorAll('.horario'),
  seatButtons: document.querySelectorAll('.seats-grid .seat'),
  paymentRadios: document.querySelectorAll('input[name="paymentMethod"]'),
  cardDetails: document.getElementById('cardDetails'),
  cardTypeRadios: document.querySelectorAll('input[name="cardType"]'),
  cardNumber: document.getElementById('cardNumber'),
  cardName: document.getElementById('cardName'),
  cardLast: document.getElementById('cardLast'),
  cardExpiry: document.getElementById('cardExpiry'),
  cardCvv: document.getElementById('cardCvv'),
  paymentNote: document.getElementById('paymentNote'),
  modalMovie: document.getElementById('modalMovie'),
  modalSeats: document.getElementById('modalSeats'),
  modalHorario: document.getElementById('modalHorario'),
  modalPayment: document.getElementById('modalPayment'),
  modalTotal: document.getElementById('modalTotal'),
  downloadTicketBtn: document.getElementById('downloadTicketBtn'),
  selectPelicula: document.getElementById('selectPelicula'),
  selectSala: document.getElementById('selectSala'),
  selectFecha: document.getElementById('selectFecha'),
  selectHorario: document.getElementById('selectHorario'),
  formWarning: document.getElementById('formWarning'),
  carouselTrack: document.getElementById('carouselTrack'),
  carouselWrapper: document.querySelector('.carousel-wrapper'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  carouselDots: document.getElementById('carouselDots'),
  burger: document.getElementById('burger'),
  mobileMenu: document.getElementById('mobileMenu')
};

let carouselCurrentIndex = 1;
let carouselSlideWidth = 0;
let carouselOriginalCount = 0;
let carouselPosition = 0;
let carouselGap = 20;
let carouselFrame = null;
let carouselPlaying = false;
let carouselLastTime = 0;
const carouselSpeedPxPerSecond = 25;

const horarioOptionsByMovie = {
  'Sombras del Pasado (IMAX)': ['14:30', '17:00', '20:15', '22:45'],
  'Horizonte Cero (4DX)': ['15:00', '18:30', '21:00'],
  'La Última Llama': ['13:00', '16:30', '19:45', '23:00'],
  'El Séptimo Eco (Dolby)': ['20:00', '22:30'],
  'Masks of Fate': ['12:00', '15:30', '18:00'],
  'Nova Protocol': ['14:00', '17:30', '21:00']
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const on = (el, e, fn) => el && el.addEventListener(e, fn);
const onAll = (list, e, fn) => list.forEach(el => on(el, e, fn));

function formatMoney(value) {
  return '$' + value.toLocaleString('es-AR');
}

function updateTotal() {
  const cantidad = Math.max(1, state.cantidad);
  state.precioPorEntrada = Number(elements.tipoEntrada?.value || 2800);
  const total = cantidad * state.precioPorEntrada;
  if (elements.totalPriceEl) {
    elements.totalPriceEl.textContent = formatMoney(total);
  }
}

function updatePaymentNote(method = state.pago) {
  if (!elements.paymentNote) return;
  elements.paymentNote.textContent = method === 'Tarjeta'
    ? 'Simulación de pago: completa los datos de la tarjeta para finalizar.'
    : 'Simulación de pago: Mercado Pago ficticio.';
}

function showCardDetails(show) {
  if (elements.cardDetails) {
    elements.cardDetails.classList.toggle('hidden', !show);
  }
}

function getSelectedPayment() {
  const checked = Array.from(elements.paymentRadios || []).find(input => input.checked);
  return checked ? checked.value : 'Mercado Pago';
}

function isCardSectionValid() {
  const cardType = Array.from(elements.cardTypeRadios || []).some(input => input.checked);
  const number = elements.cardNumber?.value.replace(/\D/g, '').trim() || '';
  const name = elements.cardName?.value.trim() || '';
  const last = elements.cardLast?.value.trim() || '';
  const expiry = elements.cardExpiry?.value.trim() || '';
  const cvv = elements.cardCvv?.value.trim() || '';
  return cardType && number.length >= 12 && name !== '' && last !== '' && expiry.length >= 4 && cvv.length >= 3;
}

function getSelectedSeatIds() {
  return Array.from(elements.seatButtons || [])
    .filter(button => button.classList.contains('selected'))
    .map(button => button.dataset.seat)
    .filter(Boolean);
}

function syncSeatStateFromDom() {
  state.asientos = getSelectedSeatIds();
  state.cantidad = Math.max(1, state.asientos.length || 1);
  if (elements.qtyDisplay) {
    elements.qtyDisplay.textContent = state.cantidad;
  }
  setSelectedSeatsText();
  updateTotal();
}

function isFormComplete() {
  const pelicula = Boolean(elements.selectPelicula?.value);
  const sala = Boolean(elements.selectSala?.value);
  const fecha = Boolean(elements.selectFecha?.value);
  const horario = Boolean(elements.selectHorario?.value);
  const asientos = getSelectedSeatIds().length > 0;
  const paymentMethod = getSelectedPayment();
  const paymentValid = paymentMethod === 'Tarjeta' ? isCardSectionValid() : true;
  return pelicula && sala && fecha && horario && asientos && paymentValid;
}

function validatePaymentButton() {
  const valid = isFormComplete();
  if (elements.btnComprar) {
    elements.btnComprar.disabled = !valid;
  }
  if (elements.formWarning) {
    if (valid) {
      elements.formWarning.textContent = '';
    } else if (getSelectedPayment() === 'Tarjeta') {
      elements.formWarning.textContent = 'Completa todos los datos de tarjeta además de película, sala, fecha, horario y asientos.';
    } else {
      elements.formWarning.textContent = 'Selecciona película, sala, fecha, horario y al menos un asiento para habilitar el pago.';
    }
  }
}

function setQuantity(value) {
  state.cantidad = Math.max(1, value);
  if (elements.qtyDisplay) {
    elements.qtyDisplay.textContent = state.cantidad;
  }
  updateTotal();
  validatePaymentButton();
}

function setSelectedSeatsText() {
  if (elements.selectedSeatsText) {
    elements.selectedSeatsText.textContent = state.asientos.length ? state.asientos.join(', ') : 'Ninguno';
  }
}

function clearSeatSelection() {
  state.asientos = [];
  elements.seatButtons.forEach(button => button.classList.remove('selected'));
  syncSeatStateFromDom();
  validatePaymentButton();
}

function toggleSeat(button) {
  const seatId = button.dataset.seat;
  if (!seatId || button.classList.contains('reserved')) return;

  const isSelected = button.classList.contains('selected');
  button.classList.toggle('selected', !isSelected);

  syncSeatStateFromDom();
  validatePaymentButton();
}

function updateHorarioOptions() {
  if (!elements.selectHorario) return;
  const selectedMovie = elements.selectPelicula?.value || state.pelicula || '';
  const availableTimes = horarioOptionsByMovie[selectedMovie] || ['14:30', '17:00', '20:15', '22:45'];
  const currentValue = elements.selectHorario.value;

  elements.selectHorario.innerHTML = '<option value="">— Seleccioná un horario —</option>' + availableTimes.map(time => `<option value="${time}">${time}</option>`).join('');

  if (availableTimes.includes(currentValue)) {
    elements.selectHorario.value = currentValue;
  } else {
    elements.selectHorario.value = availableTimes[0] || '';
  }

  state.horario = elements.selectHorario.value || null;
}

function syncFormState() {
  state.pelicula = elements.selectPelicula?.value || null;
  state.sala = elements.selectSala?.value || null;
  state.fecha = elements.selectFecha?.value || null;
  state.horario = elements.selectHorario?.value || null;
  state.precioPorEntrada = Number(elements.tipoEntrada?.value || 2800);
  updateHorarioOptions();
  updateTotal();
  validatePaymentButton();
}

function selectMovie(title) {
  if (!elements.selectPelicula) return;
  const option = Array.from(elements.selectPelicula.options).find(item => item.textContent.includes(title));
  if (option) {
    elements.selectPelicula.value = option.value || option.textContent.trim();
  }
  state.pelicula = title;
  syncFormState();
}

function updateCardSection() {
  const paymentMethod = getSelectedPayment();
  state.pago = paymentMethod;
  showCardDetails(paymentMethod === 'Tarjeta');
  updatePaymentNote(paymentMethod);
  validatePaymentButton();
}

function openModal() {
  elements.modalOverlay?.classList.add('active');
}

function closeModal() {
  elements.modalOverlay?.classList.remove('active');
}

function updateModalSummary() {
  if (!elements.modalMovie || !elements.modalSeats || !elements.modalHorario || !elements.modalPayment || !elements.modalTotal) return;
  elements.modalMovie.textContent = state.pelicula || '—';
  elements.modalSeats.textContent = state.asientos.length ? state.asientos.join(', ') : 'Ninguno';
  elements.modalHorario.textContent = state.horario || '—';
  elements.modalPayment.textContent = state.pago;
  elements.modalTotal.textContent = formatMoney(state.cantidad * state.precioPorEntrada);
}

function downloadTicket() {
  const content = [
    'PopCine Ticket Electrónico',
    '',
    `Película: ${state.pelicula || '—'}`,
    `Horario: ${state.horario || '—'}`,
    `Asientos: ${state.asientos.length ? state.asientos.join(', ') : 'Ninguno'}`,
    `Método de pago: ${state.pago}`,
    `Total: ${formatMoney(state.cantidad * state.precioPorEntrada)}`,
    '',
    'Gracias por elegir PopCine.'
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'popcine-ticket.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function createCarouselDots(count) {
  if (!elements.carouselDots) return;
  elements.carouselDots.innerHTML = '';
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.addEventListener('click', () => goToCarouselSlide(i + 1));
    elements.carouselDots.appendChild(dot);
  }
  updateCarouselDots();
}

function updateCarouselDots() {
  if (!elements.carouselDots) return;
  const dots = Array.from(elements.carouselDots.children);
  if (!dots.length) return;
  const normalizedIndex = carouselCurrentIndex === carouselOriginalCount + 1 ? 1 : carouselCurrentIndex;
  let activeIndex = normalizedIndex - 1;
  if (activeIndex < 0) activeIndex = dots.length - 1;
  if (activeIndex >= dots.length) activeIndex = 0;
  dots.forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
}

function setCarouselPosition(offset = null) {
  if (!elements.carouselTrack) return;
  const target = offset ?? -(carouselSlideWidth * carouselCurrentIndex);
  elements.carouselTrack.style.transform = `translate3d(${target}px, 0, 0)`;
}

function stepCarouselAnimation(timestamp) {
  if (!elements.carouselTrack || !carouselPlaying || !carouselSlideWidth) {
    carouselFrame = requestAnimationFrame(stepCarouselAnimation);
    return;
  }

  if (!carouselLastTime) carouselLastTime = timestamp;
  const delta = (timestamp - carouselLastTime) / 1000;
  carouselLastTime = timestamp;

  carouselPosition -= carouselSpeedPxPerSecond * delta;
  const lastRealSlideOffset = -(carouselSlideWidth * carouselOriginalCount);
  const wrapThreshold = lastRealSlideOffset - 4;
  if (carouselPosition <= wrapThreshold) {
    carouselPosition = -carouselSlideWidth;
    carouselCurrentIndex = 1;
    carouselLastTime = timestamp;
  } else {
    carouselCurrentIndex = Math.round(-carouselPosition / carouselSlideWidth) || 1;
  }

  setCarouselPosition(carouselPosition);
  updateCarouselDots();
  carouselFrame = requestAnimationFrame(stepCarouselAnimation);
}

function startCarouselAuto() {
  stopCarouselAuto();
  carouselPlaying = true;
  carouselLastTime = 0;
  carouselFrame = requestAnimationFrame(stepCarouselAnimation);
}

function stopCarouselAuto() {
  carouselPlaying = false;
  if (carouselFrame) {
    cancelAnimationFrame(carouselFrame);
    carouselFrame = null;
  }
}

function goToCarouselSlide(index) {
  carouselCurrentIndex = index;
  carouselPosition = -(carouselSlideWidth * carouselCurrentIndex);
  setCarouselPosition(carouselPosition);
  updateCarouselDots();
  startCarouselAuto();
}

function moveCarousel(direction) {
  if (!elements.carouselTrack) return;
  carouselCurrentIndex += direction === 'next' ? 1 : -1;
  if (carouselCurrentIndex < 1) carouselCurrentIndex = carouselOriginalCount;
  if (carouselCurrentIndex > carouselOriginalCount) carouselCurrentIndex = 1;
  carouselPosition = -(carouselSlideWidth * carouselCurrentIndex);
  setCarouselPosition(carouselPosition);
  updateCarouselDots();
  startCarouselAuto();
}

function adjustCarouselWidth() {
  if (!elements.carouselTrack || !carouselOriginalCount) return;
  const firstSlide = elements.carouselTrack.querySelector('.movie-card');
  if (!firstSlide) return;
  const computedTrack = getComputedStyle(elements.carouselTrack);
  carouselGap = parseFloat(computedTrack.columnGap || computedTrack.gap || 24) || 24;
  carouselSlideWidth = firstSlide.getBoundingClientRect().width + carouselGap;
  carouselPosition = -(carouselSlideWidth * carouselCurrentIndex);
  setCarouselPosition(carouselPosition);
}

function createCarousel() {
  if (!elements.carouselTrack) return;
  const slides = Array.from(elements.carouselTrack.children);
  if (!slides.length) return;

  carouselOriginalCount = slides.length;
  const firstClone = slides[0].cloneNode(true);
  const lastClone = slides[slides.length - 1].cloneNode(true);
  elements.carouselTrack.appendChild(firstClone);
  elements.carouselTrack.insertBefore(lastClone, elements.carouselTrack.firstChild);

  requestAnimationFrame(() => {
    const computedTrack = getComputedStyle(elements.carouselTrack);
    carouselGap = parseFloat(computedTrack.columnGap || computedTrack.gap || 24) || 24;
    carouselSlideWidth = slides[0].getBoundingClientRect().width + carouselGap;
    carouselCurrentIndex = 1;
    carouselPosition = -carouselSlideWidth;
    elements.carouselTrack.style.transition = 'none';
    setCarouselPosition(carouselPosition);
    createCarouselDots(carouselOriginalCount);
    startCarouselAuto();
  });

  elements.carouselTrack.addEventListener('mouseenter', stopCarouselAuto);
  elements.carouselTrack.addEventListener('mouseleave', startCarouselAuto);
}

function bindEvents() {
  on(elements.qtyMinus, 'click', () => setQuantity(state.cantidad - 1));
  on(elements.qtyPlus, 'click', () => setQuantity(state.cantidad + 1));

  onAll([elements.tipoEntrada, elements.selectPelicula, elements.selectSala, elements.selectFecha, elements.selectHorario], 'change', syncFormState);
  onAll([elements.tipoEntrada, elements.selectPelicula, elements.selectSala, elements.selectFecha, elements.selectHorario], 'input', syncFormState);
  onAll(Array.from(elements.paymentRadios || []), 'change', updateCardSection);
  onAll(Array.from(elements.cardTypeRadios || []), 'change', validatePaymentButton);
  onAll([elements.cardNumber, elements.cardName, elements.cardLast, elements.cardExpiry, elements.cardCvv].filter(Boolean), 'input', validatePaymentButton);

  on(elements.btnComprar, 'click', event => {
    event.preventDefault();
    if (!isFormComplete()) return validatePaymentButton();
    elements.btnComprar.disabled = true;
    elements.btnComprar.textContent = 'Procesando...';
    window.setTimeout(() => {
      elements.btnComprar.disabled = false;
      elements.btnComprar.textContent = 'Continuar con la compra';
      updateModalSummary();
      openModal();
    }, 900);
  });

  on(elements.modalClose, 'click', closeModal);
  on(elements.downloadTicketBtn, 'click', downloadTicket);

  elements.movieButtons.forEach(button => {
    on(button, 'click', () => {
      const title = button.closest('.movie-card')?.querySelector('.movie-title')?.textContent.trim();
      if (title) {
        selectMovie(title);
        document.getElementById('entradas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  elements.horarios.forEach(horario => {
    on(horario, 'click', () => {
      elements.horarios.forEach(item => item.classList.remove('active'));
      horario.classList.add('active');
      state.horario = horario.textContent.trim();
      if (elements.selectHorario) elements.selectHorario.value = state.horario;
      syncFormState();
    });
  });

  elements.seatButtons.forEach(button => {
    if (!button.disabled) on(button, 'click', () => toggleSeat(button));
  });

  on(elements.prevBtn, 'click', () => moveCarousel('prev'));
  on(elements.nextBtn, 'click', () => moveCarousel('next'));
  on(elements.burger, 'click', () => {
    elements.mobileMenu.classList.toggle('open');
    elements.burger.classList.toggle('open');
  });

  window.addEventListener('resize', adjustCarouselWidth);
}

function setInitialSelections() {
  const isSelectableOption = option => {
    const text = option.textContent.trim();
    return text !== '' && !text.startsWith('—');
  };

  if (elements.selectPelicula) {
    const firstOption = Array.from(elements.selectPelicula.options).find(isSelectableOption);
    if (firstOption) {
      elements.selectPelicula.value = firstOption.value || firstOption.textContent.trim();
      state.pelicula = firstOption.value || firstOption.textContent.trim();
    }
  }

  if (elements.selectSala) {
    const firstOption = Array.from(elements.selectSala.options).find(isSelectableOption);
    if (firstOption) {
      elements.selectSala.value = firstOption.value || firstOption.textContent.trim();
      state.sala = firstOption.value || firstOption.textContent.trim();
    }
  }

  if (elements.selectFecha) {
    elements.selectFecha.value = new Date().toISOString().split('T')[0];
    state.fecha = elements.selectFecha.value;
  }

  if (elements.selectHorario) {
    const firstOption = Array.from(elements.selectHorario.options).find(isSelectableOption);
    if (firstOption) {
      elements.selectHorario.value = firstOption.value || firstOption.textContent.trim();
      state.horario = firstOption.value || firstOption.textContent.trim();
    }
  }

  if (elements.tipoEntrada) {
    state.precioPorEntrada = Number(elements.tipoEntrada.value || 2800);
  }

  updateTotal();
  syncSeatStateFromDom();
  updatePaymentNote();
  updateCardSection();
  validatePaymentButton();
}

function init() {
  setInitialSelections();
  createCarousel();
  bindEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
