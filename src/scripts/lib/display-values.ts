const MAX_DISPLAY_VALUES = 8
type SortDirection = 'none' | 'desc' | 'asc'

export const bindDisplayValues = (
	panel: HTMLElement,
	pillTemplate: HTMLTemplateElement,
	onChange: () => void,
) => {
	const options = panel.querySelector<HTMLElement>('#column-options')!
	const scrollbarObserver = new ResizeObserver(() => {
		if (options.getClientRects().length === 0) return
		options.dataset.scrollbarGutter = String(options.offsetWidth - options.clientWidth)
	})
	scrollbarObserver.observe(options)
	document.addEventListener('astro:before-swap', () => scrollbarObserver.disconnect(), { once: true })
	const sortPanel = panel.parentElement!.querySelector<HTMLElement>('#sort-panel')!
	const sortButton = sortPanel.querySelector<HTMLButtonElement>('#sort-btn')!
	const sortSelect = sortPanel.querySelector<HTMLSelectElement>('#sort-column')!
	let slots: (string | null)[] = Array(MAX_DISPLAY_VALUES).fill(null)
	let sortedColumn: string | null = null
	let sortDirection: SortDirection = 'none'
	let hasColumns = false

	const update = () => {
		options.querySelectorAll<HTMLButtonElement>('[data-column]').forEach((pill) => {
			pill.setAttribute('aria-pressed', String(slots.includes(pill.dataset.column ?? '')))
		})
		sortSelect.value = sortedColumn ?? ''
		sortButton.disabled = sortedColumn === null
		sortButton.textContent = sortDirection === 'none' ? '-' : sortDirection === 'desc' ? '↓' : '↑'
		const sortLabel = sortDirection === 'none' ? 'Unsorted' : sortDirection === 'desc' ? 'Descending' : 'Ascending'
		sortButton.setAttribute('aria-label', sortLabel)
		sortButton.title = sortLabel
	}

	options.addEventListener('click', (event) => {
		const pill = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-column]')
		const column = pill?.dataset.column
		if (!column) return

		const selectedSlot = slots.indexOf(column)
		if (selectedSlot === -1) {
			const emptySlot = slots.indexOf(null)
			if (emptySlot === -1) return
			slots[emptySlot] = column
		} else {
			slots.splice(selectedSlot, 1)
			slots.push(null)
		}

		update()
		onChange()
	})

	sortSelect.addEventListener('change', () => {
		sortedColumn = sortSelect.value || null
		sortDirection = sortedColumn ? 'desc' : 'none'
		update()
		onChange()
	})

	sortButton.addEventListener('click', () => {
		if (!sortedColumn) return
		sortDirection = sortDirection === 'none' ? 'desc' : sortDirection === 'desc' ? 'asc' : 'none'
		update()
		onChange()
	})

	return {
		get slots() {
			return slots
		},
		get rowCount() {
			return String(Math.ceil(slots.filter((column) => column !== null).length / 2))
		},
		get sortedColumn() {
			return sortedColumn
		},
		get sortDirection() {
			return sortDirection
		},
		get hasColumns() {
			return hasColumns
		},
		populate(columns: string[], sortColumns = columns) {
			hasColumns = columns.length > 0
			slots = Array(MAX_DISPLAY_VALUES).fill(null)
			sortedColumn = null
			sortDirection = 'none'
			sortSelect.replaceChildren(new Option('', ''))
			for (const column of sortColumns) {
				sortSelect.add(new Option(column, column))
			}
			options.replaceChildren()
			for (const column of columns) {
				const pill = pillTemplate.content.firstElementChild!.cloneNode(true) as HTMLButtonElement
				pill.dataset.column = column
				pill.textContent = column
				options.append(pill)
			}
			panel.hidden = !hasColumns
			sortPanel.hidden = sortColumns.length === 0
			update()
		},
	}
}
