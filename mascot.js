const mascot = document.querySelector('.avatar');

function lookAtPointer(event) {
  if (event.pointerType !== 'mouse') return;
  mascot.style.setProperty('--look-x', 2 * event.clientX / window.innerWidth - 1);
  mascot.style.setProperty('--look-y', 2 * event.clientY / window.innerHeight - 1);
}

function resetGaze() {
  mascot.style.removeProperty('--look-x');
  mascot.style.removeProperty('--look-y');
}

window.addEventListener('pointermove', lookAtPointer);
document.documentElement.addEventListener('pointerleave', resetGaze);
window.addEventListener('blur', resetGaze);
