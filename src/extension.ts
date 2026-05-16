import * as vscode from 'vscode'

let log: vscode.OutputChannel

export function activate(context: vscode.ExtensionContext) {
	log = vscode.window.createOutputChannel('scroll-sensitivity')
	log.appendLine('[INFO] scroll-sensitivity is now active')

	// Read the user-defined sensitivity levels (with a fallback default)
	const config = vscode.workspace.getConfiguration('scroll-sensitivity')
	const levels: number[] = config.get<number[]>('sensitivities', [0.5, 1, 3])

	if (!levels.length) {
		log.appendLine('[WARN] No sensitivity levels configured')
		return
	}

	// Restore the last used index (default to middle if unset)
	const startIndex = Math.min(
		context.globalState.get<number>('sensitivityIndex', 1),
		levels.length - 1
	)

	// Apply the initial value on activation
	applySensitivity(startIndex)

	// Increase command
	const increaseCmd = vscode.commands.registerCommand('scroll-sensitivity.increase', () => {
		const currentIndex = context.globalState.get<number>('sensitivityIndex', 0)
		const newIndex = Math.min(currentIndex + 1, levels.length - 1)
		applySensitivity(newIndex)
	})

	// Decrease command
	const decreaseCmd = vscode.commands.registerCommand('scroll-sensitivity.decrease', () => {
		const currentIndex = context.globalState.get<number>('sensitivityIndex', 0)
		const newIndex = Math.max(currentIndex - 1, 0)
		applySensitivity(newIndex)
	})

	context.subscriptions.push(increaseCmd, decreaseCmd)

	function applySensitivity(index: number) {
		// Clamp just in case
		index = Math.max(0, Math.min(index, levels.length - 1))
		context.globalState.update('sensitivityIndex', index)
		vscode.workspace.getConfiguration('editor').update(
			'mouseWheelScrollSensitivity',
			levels[index],
			vscode.ConfigurationTarget.Global
		)
		log.appendLine(`[INFO] applied scroll sensitivity index: ${index}, level: ${levels[index]}`)
	}
}

export function deactivate() { }
