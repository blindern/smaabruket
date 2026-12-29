export function setupDialog() {
  const dialog = document.querySelector<HTMLDialogElement>('#depositum')!
  const openButton =
    document.querySelector<HTMLButtonElement>('#depositum-open')!

  openButton.addEventListener('click', () => {
    // Safari doesn't focus a clicked button, so closing couldn't return to it
    openButton.focus()
    dialog.showModal()
    dialog.scrollTop = 0
  })

  // Selecting text and releasing the mouse outside the box also gives a click
  // on the dialog, so require that the press started there.
  let pressedOutside = false
  dialog.addEventListener('mousedown', (event) => {
    pressedOutside = event.target === dialog
  })
  dialog.addEventListener('click', (event) => {
    if (pressedOutside && event.target === dialog) dialog.close()
  })
}
