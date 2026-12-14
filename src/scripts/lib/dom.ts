export const syncGalleryCards = (
	gallery: HTMLUListElement,
	indices: number[],
	createCard: (index: number) => HTMLLIElement,
	onRemove?: (card: HTMLLIElement) => void,
) => {
	const keep = new Set(indices)
	const cards = new Map<number, HTMLLIElement>()
	for (const card of gallery.querySelectorAll<HTMLLIElement>(':scope > [data-item-index]')) {
		const index = Number(card.dataset.itemIndex)
		if (keep.has(index)) cards.set(index, card)
		else {
			onRemove?.(card)
			card.remove()
		}
	}
	let next = gallery.firstElementChild
	return indices.map((index) => {
		const card = cards.get(index) ?? createCard(index)
		if (card !== next) gallery.insertBefore(card, next)
		next = card.nextElementSibling
		return card
	})
}

export const setCardText = (root: ParentNode, values: string[], titled = false) => {
	root.querySelectorAll<HTMLElement>('[data-card-value]').forEach((element) => {
		element.textContent = values[Number(element.dataset.cardValue)] ?? ''
		if (titled) element.title = element.textContent
	})
}

export const createMessageController = (element: HTMLElement) => ({
	show(message: string) {
		element.textContent = message
		element.hidden = false
	},
	clear() {
		element.textContent = ''
		element.hidden = true
	},
})

const copyText = async (text: string) => {
	try {
		await navigator.clipboard.writeText(text)
		return
	} catch {
		const textarea = document.querySelector<HTMLTextAreaElement>('#clipboard-fallback')!
		textarea.value = text
		textarea.select()
		document.execCommand('copy')
		textarea.value = ''
	}
}

export const createCopyHandler = () => (event: MouseEvent) => {
	const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-copy-button]')
	const value = button?.dataset.copyValue
	if (!button || value === undefined) return
	const label = button.querySelector<HTMLElement>('[data-copy-label]') ?? button
	void copyText(value).then(() => {
		label.textContent = button.dataset.copySuccessText ?? 'Copied'
		window.setTimeout(() => {
			label.textContent = button.dataset.copyIdleText ?? 'Copy'
		}, 1200)
	})
}

export const setCopyButton = (root: ParentNode, selector: string, value: string, label: string) => {
	const button = root.querySelector<HTMLButtonElement>(selector)
	if (!button || !value) return
	button.hidden = false
	button.dataset.copyValue = value
	button.setAttribute('aria-label', label)
}

export const restrictToDigits = (input: HTMLInputElement) => {
	input.addEventListener('input', () => {
		const cleaned = input.value.replace(/[^\d]/g, '')
		if (cleaned !== input.value) input.value = cleaned
	})
}

let horizontalArrowController: AbortController | null = null

export const bindHorizontalArrows = (navigate: (direction: -1 | 1) => boolean) => {
	horizontalArrowController?.abort()
	const controller = new AbortController()
	horizontalArrowController = controller
	window.addEventListener('keydown', (event) => {
		if (
			(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey
		) return
		const target = event.target
		if (
			target instanceof HTMLInputElement ||
			target instanceof HTMLTextAreaElement ||
			target instanceof HTMLSelectElement ||
			(target instanceof HTMLElement && target.isContentEditable)
		) return
		const direction = event.key === 'ArrowRight' ? 1 : -1
		if (navigate(direction)) event.preventDefault()
	}, { signal: controller.signal })
}
