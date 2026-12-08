const MAX_DISPLAY_VALUES = 6
export type SortDirection = 'none' | 'desc' | 'asc'

export const bindDisplayValues = (
	panel: HTMLElement,
	pillTemplate: HTMLTemplateElement,
	onChange: () => void,
) => {
	const options = panel.querySelector<HTMLElement>('#column-options')!
	const sortButton = panel.querySelector<HTMLButtonElement>('#sort-btn')!
	let slots: (string | null)[] = Array(MAX_DISPLAY_VALUES).fill(null)
	let sortedColumn: string | null = null
	let sortDirection: SortDirection = 'none'
	let hasColumns = false

	const update = () => {
		options.querySelectorAll<HTMLButtonElement>('[data-column]').forEach((pill) => {
			const slot = slots.indexOf(pill.dataset.column ?? '')
			if (slot === -1) delete pill.dataset.slot
			else pill.dataset.slot = String(slot)
			pill.setAttribute('aria-pressed', String(slot !== -1))
		})
		sortButton.disabled = slots[0] === null
		sortButton.textContent = `Sort ${sortDirection === 'none' ? '-' : sortDirection === 'desc' ? '↓' : '↑'}`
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

		if (!sortedColumn || !slots.includes(sortedColumn)) {
			sortedColumn = slots[0]
			sortDirection = 'none'
		}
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
			return String(Math.max(1, Math.ceil(slots.filter((column) => column !== null).length / 2)))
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
		populate(columns: string[], defaultColumn: string | null = null) {
			hasColumns = columns.length > 0
			slots = Array(MAX_DISPLAY_VALUES).fill(null)
			slots[0] = columns.includes(defaultColumn ?? '') ? defaultColumn : null
			sortedColumn = slots[0]
			sortDirection = 'none'
			options.replaceChildren()
			for (const column of columns) {
				const pill = pillTemplate.content.firstElementChild!.cloneNode(true) as HTMLButtonElement
				pill.dataset.column = column
				pill.textContent = column
				options.append(pill)
			}
			panel.hidden = !hasColumns
			update()
		},
	}
}
