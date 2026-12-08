import { parseDelimitedLine } from './csv'

const PLACEHOLDER = 'Select the SMILES column'

export const findSmilesColumn = (header: string[]) => {
	const normalized = header.map((column) => column.replace(/^\uFEFF/, '').trim().toLowerCase())
	const smilesIndex = normalized.indexOf('smiles')
	return smilesIndex === -1 ? normalized.indexOf('mol.smiles') : smilesIndex
}

export const bindSmilesColumn = (form: HTMLFormElement, onSelect: (text: string) => void) => {
	const panel = form.querySelector<HTMLElement>('#smiles-column-panel')!
	const button = form.querySelector<HTMLButtonElement>('#smiles-column')!
	const label = button.querySelector<HTMLElement>('[data-smiles-column-label]')!
	const list = form.querySelector<HTMLUListElement>('#smiles-column-list')!
	let pending: { text: string; header: string[]; delimiter: string; start: number; end: number } | null = null
	let active = -1

	const options = () => [...list.querySelectorAll<HTMLLIElement>('[role="option"]')]

	const setActive = (index: number) => {
		const items = options()
		if (!items.length) return
		active = Math.max(0, Math.min(items.length - 1, index))
		items.forEach((item, i) => item.toggleAttribute('data-active', i === active))
		list.setAttribute('aria-activedescendant', items[active].id)
		items[active].scrollIntoView({ block: 'nearest' })
	}

	const isOpen = () => !list.hidden

	const open = () => {
		if (button.disabled || isOpen()) return
		list.hidden = false
		button.setAttribute('aria-expanded', 'true')
		const selected = options().findIndex((item) => item.getAttribute('aria-selected') === 'true')
		setActive(selected === -1 ? 0 : selected)
		list.focus({ preventScroll: true })
	}

	const close = (refocus = true) => {
		if (!isOpen()) return
		list.hidden = true
		button.setAttribute('aria-expanded', 'false')
		list.removeAttribute('aria-activedescendant')
		if (refocus) button.focus({ preventScroll: true })
	}

	const choose = (index: number) => {
		if (!pending) return
		const items = options()
		const item = items[index]
		if (!item) return
		items.forEach((option, i) => option.setAttribute('aria-selected', String(i === index)))
		label.textContent = item.textContent
		label.classList.add('text-black')
		close()
		const { text, header, delimiter, start, end } = pending
		const columns = header.map((column, i) => i === index ? 'SMILES' : column)
		const firstLine = columns.map((column) => `"${column.replace(/"/g, '""')}"`).join(delimiter)
		onSelect(text.slice(0, start) + firstLine + text.slice(end))
	}

	const reset = () => {
		pending = null
		close(false)
		delete panel.dataset.open
		panel.inert = true
		button.disabled = true
		list.replaceChildren()
		label.textContent = PLACEHOLDER
		label.classList.remove('text-black')
		active = -1
	}

	form.querySelector('#smiles-file')!.addEventListener('change', reset)
	form.querySelector('#smiles-text')!.addEventListener('input', reset)
	form.addEventListener('viewer:clean', reset)

	button.addEventListener('click', () => (isOpen() ? close() : open()))
	button.addEventListener('keydown', (event) => {
		if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
			event.preventDefault()
			open()
		}
	})

	list.addEventListener('click', (event) => {
		const item = (event.target as Element).closest<HTMLLIElement>('[role="option"]')
		if (item) choose(options().indexOf(item))
	})
	list.addEventListener('mousemove', (event) => {
		const item = (event.target as Element).closest<HTMLLIElement>('[role="option"]')
		if (item) {
			const index = options().indexOf(item)
			if (index !== active) setActive(index)
		}
	})
	list.addEventListener('keydown', (event) => {
		const last = options().length - 1
		const actions: Record<string, () => void> = {
			ArrowDown: () => setActive(active + 1),
			ArrowUp: () => setActive(active - 1),
			Home: () => setActive(0),
			End: () => setActive(last),
			Enter: () => choose(active),
			' ': () => choose(active),
			Escape: () => close(),
			Tab: () => close(),
		}
		const action = actions[event.key]
		if (!action) return
		if (event.key !== 'Tab') event.preventDefault()
		action()
	})
	list.addEventListener('focusout', (event) => {
		const next = event.relatedTarget as Node | null
		if (next && (list.contains(next) || button.contains(next))) return
		close(false)
	})
	document.addEventListener('pointerdown', (event) => {
		const target = event.target as Node
		if (isOpen() && !list.contains(target) && !button.contains(target)) close(false)
	})

	return (text: string, delimiter: string) => {
		const firstLine = /\S[^\r\n]*/.exec(text)
		if (!firstLine) return false
		const header = parseDelimitedLine(firstLine[0], delimiter)
		if (findSmilesColumn(header) !== -1) return false

		pending = { text, header, delimiter, start: firstLine.index, end: firstLine.index + firstLine[0].length }
		list.replaceChildren(...header.map((column, index) => {
			const item = document.createElement('li')
			item.id = `smiles-column-option-${index}`
			item.role = 'option'
			item.setAttribute('aria-selected', 'false')
			item.className = 'cursor-pointer truncate px-1 py-0.5 text-black data-[active]:bg-accent'
			item.textContent = column || `Column ${index + 1}`
			return item
		}))
		label.textContent = PLACEHOLDER
		label.classList.remove('text-black')
		active = -1
		button.disabled = false
		panel.inert = false
		panel.dataset.open = 'true'
		button.focus({ preventScroll: true })
		return true
	}
}
