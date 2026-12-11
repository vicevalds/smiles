export const sortByValue = <T>(
	items: T[],
	value: (item: T) => string,
	direction: 'asc' | 'desc',
	toNumber = Number,
) => {
	const rows = items.map((item, index) => ({ item, index, value: value(item).trim() }))
	const numeric = rows.every((row) => row.value === '' || Number.isFinite(toNumber(row.value)))
	const order = direction === 'asc' ? 1 : -1
	return rows.sort((a, b) => {
		if (a.value === '' || b.value === '') {
			return a.value === b.value ? a.index - b.index : a.value === '' ? 1 : -1
		}
		const comparison = numeric
			? toNumber(a.value) - toNumber(b.value)
			: a.value.localeCompare(b.value)
		return comparison === 0 ? a.index - b.index : comparison * order
	}).map((row) => row.item)
}
