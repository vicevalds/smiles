document.addEventListener('keydown', (event) => {
	if (
		event.key.toLowerCase() !== 'h' || event.repeat || event.defaultPrevented ||
		event.isComposing || event.altKey || event.ctrlKey || event.metaKey
	) return
	const target = event.target
	if (
		target instanceof HTMLInputElement ||
		target instanceof HTMLTextAreaElement ||
		target instanceof HTMLSelectElement ||
		(target instanceof HTMLElement && target.isContentEditable)
	) return
	const toggle = document.querySelector<HTMLButtonElement>('#sidebar-toggle')
	if (toggle) {
		event.preventDefault()
		toggle.click()
	}
})

document.addEventListener('astro:page-load', () => {
	const shell = document.querySelector<HTMLElement>('[data-app-shell]')
	const toggle = shell?.querySelector<HTMLButtonElement>('#sidebar-toggle')
	if (!shell || !toggle) return
	const content = shell.querySelectorAll<HTMLElement>(
		'#sidebar-form, #sidebar-navigation li > :not(#sidebar-toggle)',
	)
	toggle.addEventListener('click', () => {
		const collapsed = shell.dataset.sidebarCollapsed !== 'true'
		shell.dataset.sidebarCollapsed = String(collapsed)
		toggle.setAttribute('aria-expanded', String(!collapsed))
		toggle.setAttribute('aria-pressed', String(!collapsed))
		const label = collapsed ? 'Show sidebar' : 'Hide sidebar'
		toggle.setAttribute('aria-label', label)
		toggle.title = label
		content.forEach((element) => { element.inert = collapsed })
	})
})
