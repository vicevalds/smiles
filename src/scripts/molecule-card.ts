document.addEventListener('click', (event) => {
	if (!(event.target instanceof Element)) return
	const button = event.target.closest<HTMLButtonElement>('[data-card-highlight]')
	const card = button?.closest<HTMLElement>('[data-molecule-card]')
	if (!button || !card) return
	const highlighted = button.getAttribute('aria-pressed') !== 'true'
	button.setAttribute('aria-pressed', String(highlighted))
	card.dataset.cardHighlighted = String(highlighted)
	card.dispatchEvent(new CustomEvent('molecule:selection-change', { bubbles: true }))
})
