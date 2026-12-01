import {
	formatProcessInfo,
	parseProcessInfo,
	UNIX_COMMAND,
	WINDOWS_COMMAND,
} from '../../module-2/processes'
import { cx, term } from '../components/classNames'
import { card, demoTitle, terminal } from '../components/ui'
import { h } from '../dom'
import './MonitorDemo.css'

const SAMPLES = {
	Windows: {
		platform: 'windows',
		command: WINDOWS_COMMAND.join(' '),
		output: 'Code 46 735051776 8',
	},
	macOS: {
		platform: 'unix',
		command: UNIX_COMMAND.join(' '),
		output: [
			'  0.0   9168 /sbin/launchd',
			' 18.4 412160 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Renderer).app/Contents/MacOS/Code Helper (Renderer)',
			'  6.1 203776 /Applications/Firefox.app/Contents/MacOS/firefox',
		].join('\n'),
	},
	Linux: {
		platform: 'unix',
		command: UNIX_COMMAND.join(' '),
		output: ['  0.0  12288 /sbin/init', '  2.3 102400 bash', ' 31.7 524288 node'].join('\n'),
	},
} as const

type Os = keyof typeof SAMPLES
const SYSTEMS = Object.keys(SAMPLES) as Os[]

/**
 * The browser cannot list the processes of your computer, so this shows the other half: the
 * command the monitor runs, and how its parser turns the output into one line. Edit the output!
 */
export const mountMonitorDemo = () => {
	let os: Os = 'Windows'
	const outputs: Record<Os, string> = {
		Windows: SAMPLES.Windows.output,
		macOS: SAMPLES.macOS.output,
		Linux: SAMPLES.Linux.output,
	}

	const command = h('pre', { class: 'monitor-demo__command' })
	const output = h('textarea', {
		id: 'monitor-output',
		rows: 4,
		spellcheck: false,
		class: 'field monitor-demo__output',
	})
	const result = h('p', { class: cx('terminal__screen', term('green')) })

	const tabs = SYSTEMS.map((name) =>
		h(
			'button',
			{
				type: 'button',
				role: 'tab',
				onclick: () => {
					os = name
					show()
				},
			},
			name,
		),
	)

	const parse = () => {
		result.textContent = formatProcessInfo(parseProcessInfo(SAMPLES[os].platform, output.value))
	}

	const show = () => {
		tabs.forEach((tab, index) => {
			const on = SYSTEMS[index] === os
			tab.setAttribute('aria-selected', String(on))
			tab.className = cx('monitor-demo__tab', on && 'monitor-demo__tab--on')
		})
		command.textContent = SAMPLES[os].command
		output.value = outputs[os]
		parse()
	}

	output.addEventListener('input', () => {
		outputs[os] = output.value
		parse()
	})

	show()
	return card([
		demoTitle(
			'The command and the parser',
			'A web page cannot see your processes, so here you can edit what the operating system answers, and watch the parser of the monitor read it.',
		),
		h(
			'div',
			{ role: 'tablist', 'aria-label': 'Operating system', class: 'monitor-demo__tabs' },
			tabs,
		),
		h('p', { class: 'monitor-demo__label' }, 'The command'),
		command,
		h(
			'label',
			{ htmlFor: 'monitor-output', class: 'monitor-demo__label monitor-demo__label--gap' },
			'Its output',
		),
		output,
		terminal('npm run module-2', result, 'monitor-demo__terminal'),
	])
}
