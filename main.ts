import { MarkdownView, Notice, Plugin } from "obsidian";

type Source = { text: string; start: number; scrollTo: (offset: number) => void };
type Controls = { root: HTMLElement; voice: HTMLSelectElement; play: HTMLButtonElement; ball: HTMLButtonElement; collapse: HTMLButtonElement };
type ToolbarPosition = { left: number; top: number } | null;

export default class DoubleClickReader extends Plugin {
	private utterance: SpeechSynthesisUtterance | null = null;
	private source: Source | null = null;
	private position = 0;
	private chunkEnd = 0;
	private paused = false;
	private rate = 1;
	private voiceName = "";
	private voiceSignature = "";
	private controls: Controls | null = null;
	private toolbarPosition: ToolbarPosition = null;
	private dragging: { pointerId: number; offsetX: number; offsetY: number } | null = null;

	async onload(): Promise<void> {
		const saved = await this.loadData() as { toolbarPosition?: ToolbarPosition } | null;
		this.toolbarPosition = saved?.toolbarPosition ?? null;
		this.ensureControls();
		this.registerDomEvent(document, "dblclick", (event: MouseEvent) => {
			if (!(event.target instanceof HTMLElement) || !event.target.closest(".markdown-reading-view, .markdown-source-view")) return;
			if (this.utterance || speechSynthesis.speaking) { this.pause(); return; }
			window.setTimeout(() => this.start(event), 0);
		}, true);
		speechSynthesis.addEventListener("voiceschanged", this.onVoicesChanged);
		this.registerInterval(window.setInterval(() => {
			const signature = speechSynthesis.getVoices().map((voice) => `${voice.name}|${voice.lang}`).join(";");
			if (signature !== this.voiceSignature) this.populateVoices();
		}, 5000));
		this.registerDomEvent(document, "pointermove", (event: PointerEvent) => this.moveToolbar(event));
		this.registerDomEvent(document, "pointerup", (event: PointerEvent) => this.finishDragging(event));
		this.addCommand({ id: "stop-reading", name: "Stop double-click reader", callback: () => this.stop() });
	}
	onunload(): void { speechSynthesis.removeEventListener("voiceschanged", this.onVoicesChanged); speechSynthesis.cancel(); this.controls?.root.remove(); this.controls = null; }
	private onVoicesChanged = (): void => this.populateVoices();

	private start(event: MouseEvent): void {
		const target = event.target as HTMLElement;
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (target.closest(".markdown-source-view") && view?.editor) {
			const editor = view.editor, cursor = editor.getCursor("from"), value = editor.getValue();
			const start = value.split("\n").slice(0, cursor.line).reduce((n, line) => n + line.length + 1, 0) + cursor.ch;
			this.source = { text: value, start, scrollTo: (offset) => {
				const parts = editor.getValue().slice(0, offset).split("\n"), point = { line: parts.length - 1, ch: parts.at(-1)!.length };
				editor.scrollIntoView({ from: point, to: point }, true);
			} };
		} else {
			const root = target.closest(".markdown-preview-view");
			if (!root) return;
			const nodes = this.textNodes(root), text = nodes.map((n) => n.nodeValue ?? "").join("");
			const range = (document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(event.clientX, event.clientY);
			let start = 0;
			for (const node of nodes) { if (node === range?.startContainer) { start += (node.nodeValue ?? "").slice(0, range.startOffset).length; break; } start += (node.nodeValue ?? "").length; }
			this.source = { text, start, scrollTo: (offset) => this.pageScroll(root, nodes, offset) };
		}
		if (!this.source?.text.trim()) { new Notice("这里没有可朗读的文本"); return; }
		this.position = this.source.start; this.paused = false; this.ensureControls(); this.speakNext();
	}

	private textNodes(root: Element): Text[] {
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (node) =>
			node.parentElement?.closest("script,style,code,.frontmatter,.metadata-container") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
		const answer: Text[] = []; while (walker.nextNode()) answer.push(walker.currentNode as Text); return answer;
	}

	private pageScroll(root: Element, nodes: Text[], offset: number): void {
		let used = 0;
		for (const node of nodes) {
			const size = (node.nodeValue ?? "").length;
			if (offset <= used + size) {
				const range = document.createRange(); range.setStart(node, Math.max(0, offset - used)); range.collapse(true);
				const rect = range.getBoundingClientRect(), scroller = root.closest(".workspace-leaf-content")?.querySelector<HTMLElement>(".view-content");
				if (!scroller) return;
				const page = scroller.clientHeight * 0.78;
				if (rect.bottom > window.innerHeight * 0.86) scroller.scrollBy({ top: page, behavior: "smooth" });
				else if (rect.top < window.innerHeight * 0.14) scroller.scrollBy({ top: -page, behavior: "smooth" });
				return;
			}
			used += size;
		}
	}

	private speakNext(): void {
import { MarkdownView, Notice, Plugin } from "obsidian";

type Source = { text: string; start: number; scrollTo: (offset: number) => void };
type Controls = { root: HTMLElement; voice: HTMLSelectElement; play: HTMLButtonElement; ball: HTMLButtonElement; collapse: HTMLButtonElement };
type ToolbarPosition = { left: number; top: number } | null;

export default class DoubleClickReader extends Plugin {
	private utterance: SpeechSynthesisUtterance | null = null;
	private source: Source | null = null;
	private position = 0;
	private chunkEnd = 0;
	private paused = false;
	private rate = 1;
	private voiceName = "";
	private voiceSignature = "";
	private controls: Controls | null = null;
	private toolbarPosition: ToolbarPosition = null;
	private dragging: { pointerId: number; offsetX: number; offsetY: number } | null = null;

	async onload(): Promise<void> {
		const saved = await this.loadData() as { toolbarPosition?: ToolbarPosition } | null;
		this.toolbarPosition = saved?.toolbarPosition ?? null;
		this.ensureControls();
		this.registerDomEvent(document, "dblclick", (event: MouseEvent) => {
			if (!(event.target instanceof HTMLElement) || !event.target.closest(".markdown-reading-view, .markdown-source-view")) return;
			if (this.utterance || speechSynthesis.speaking) { this.pause(); return; }
			window.setTimeout(() => this.start(event), 0);
		}, true);
		speechSynthesis.addEventListener("voiceschanged", this.onVoicesChanged);
		this.registerInterval(window.setInterval(() => {
			const signature = speechSynthesis.getVoices().map((voice) => `${voice.name}|${voice.lang}`).join(";");
			if (signature !== this.voiceSignature) this.populateVoices();
		}, 5000));
		this.registerDomEvent(document, "pointermove", (event: PointerEvent) => this.moveToolbar(event));
		this.registerDomEvent(document, "pointerup", (event: PointerEvent) => this.finishDragging(event));
		this.addCommand({ id: "stop-reading", name: "Stop double-click reader", callback: () => this.stop() });
	}
	onunload(): void { speechSynthesis.removeEventListener("voiceschanged", this.onVoicesChanged); speechSynthesis.cancel(); this.controls?.root.remove(); this.controls = null; }
	private onVoicesChanged = (): void => this.populateVoices();

	private start(event: MouseEvent): void {
		const target = event.target as HTMLElement;
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (target.closest(".markdown-source-view") && view?.editor) {
			const editor = view.editor, cursor = editor.getCursor("from"), value = editor.getValue();
			const start = value.split("\n").slice(0, cursor.line).reduce((n, line) => n + line.length + 1, 0) + cursor.ch;
			this.source = { text: value, start, scrollTo: (offset) => {
				const parts = editor.getValue().slice(0, offset).split("\n"), point = { line: parts.length - 1, ch: parts.at(-1)!.length };
				editor.scrollIntoView({ from: point, to: point }, true);
			} };
		} else {
			const root = target.closest(".markdown-preview-view");
			if (!root) return;
			const nodes = this.textNodes(root), text = nodes.map((n) => n.nodeValue ?? "").join("");
			const range = (document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(event.clientX, event.clientY);
			let start = 0;
			for (const node of nodes) { if (node === range?.startContainer) { start += (node.nodeValue ?? "").slice(0, range.startOffset).length; break; } start += (node.nodeValue ?? "").length; }
			this.source = { text, start, scrollTo: (offset) => this.pageScroll(root, nodes, offset) };
		}
		if (!this.source?.text.trim()) { new Notice("这里没有可朗读的文本"); return; }
		this.position = this.source.start; this.paused = false; this.ensureControls(); this.speakNext();
	}

	private textNodes(root: Element): Text[] {
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (node) =>
			node.parentElement?.closest("script,style,code,.frontmatter,.metadata-container") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
		const answer: Text[] = []; while (walker.nextNode()) answer.push(walker.currentNode as Text); return answer;
	}

	private pageScroll(root: Element, nodes: Text[], offset: number): void {
		let used = 0;
		for (const node of nodes) {
			const size = (node.nodeValue ?? "").length;
			if (offset <= used + size) {
				const range = document.createRange(); range.setStart(node, Math.max(0, offset - used)); range.collapse(true);
				const rect = range.getBoundingClientRect(), scroller = root.closest(".workspace-leaf-content")?.querySelector<HTMLElement>(".view-content");
				if (!scroller) return;
				const page = scroller.clientHeight * 0.78;
				if (rect.bottom > window.innerHeight * 0.86) scroller.scrollBy({ top: page, behavior: "smooth" });
				else if (rect.top < window.innerHeight * 0.14) scroller.scrollBy({ top: -page, behavior: "smooth" });
				return;
			}
			used += size;
		}
	}

	private speakNext(): void {
		if (!this.source || this.paused) return;
		while (this.position < this.source.text.length && !this.source.text.slice(this.position).trim()) this.position++;
		if (this.position >= this.source.text.length) { new Notice("朗读完成"); this.stop(); return; }
		this.chunkEnd = this.boundary(this.source.text, this.position);
		const spoken = this.speechText(this.source.text.slice(this.position, this.chunkEnd));
		if (!spoken) { this.position = this.chunkEnd; this.speakNext(); return; }
		this.source.scrollTo(this.position);
		const utterance = new SpeechSynthesisUtterance(spoken);
		utterance.lang = "zh-CN"; utterance.rate = this.rate;
		const voice = speechSynthesis.getVoices().find((v) => v.name === this.voiceName); if (voice) utterance.voice = voice;
		utterance.onend = () => { if (this.utterance !== utterance || this.paused) return; this.position = this.chunkEnd; this.utterance = null; this.speakNext(); };
		utterance.onerror = () => { if (!this.paused) this.stop(); };
		this.utterance = utterance; this.playLabel(); speechSynthesis.speak(utterance);
	}

	private boundary(text: string, start: number): number {
		const max = Math.min(text.length, start + 180); for (let i = start + 1; i < max; i++) if (/[。！？；.!?;\n]/.test(text[i])) return i + 1; return max;
	}
	private speechText(text: string): string {
		return text.replace(/\s+/g, " ").replace(/[，,]/g, "，逗号，").replace(/[。\.]/g, "。句号。").replace(/[！!]/g, "！感叹号！").replace(/[？?]/g, "？问号？").replace(/[；;]/g, "；分号；").replace(/[：:]/g, "：冒号：").replace(/[、】【]/g, "，顿号，").trim();
	}
	private previous(text: string, start: number): number { for (let i = Math.max(0, start - 2); i > 0; i--) if (/[。！？；.!?;\n]/.test(text[i])) return i + 1; return 0; }
	private pause(): void { if (!this.utterance) return; this.paused = true; speechSynthesis.cancel(); this.utterance = null; this.playLabel(); new Notice("朗读已暂停"); }
	private toggle(): void { if (!this.source) return; if (this.utterance) this.pause(); else { this.paused = false; this.speakNext(); } }
	private seek(offset: number): void { if (!this.source) return; this.position = Math.max(0, Math.min(this.source.text.length, offset)); this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.speakNext(); }
	private seekSeconds(seconds: number): void { this.seek(this.position + Math.round(seconds * 5 * this.rate)); }
	private stop(): void { this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.source = null; this.playLabel(); }

	private ensureControls(): void {
		if (this.controls) return;
		const root = document.body.createDiv({ cls: "double-click-reader-controls" });
		if (this.toolbarPosition) this.applyToolbarPosition(root, this.toolbarPosition);
		const handle = root.createSpan({ text: "朗读  ⠿", cls: "double-click-reader-title", attr: { title: "按住并拖动导航栏" } });
		handle.addEventListener("pointerdown", (event) => this.beginDragging(event, root));
		this.button(root, "↶ 15秒", () => this.seekSeconds(-15));
		this.button(root, "‹ 句", () => this.seek(this.previous(this.source?.text ?? "", this.position)));
		const play = this.button(root, "暂停", () => this.toggle());
		this.button(root, "句 ›", () => this.seek(this.boundary(this.source?.text ?? "", this.position)));
		this.button(root, "15秒 ↷", () => this.seekSeconds(15));
		const rate = root.createEl("select", { cls: "double-click-reader-rate", attr: { "aria-label": "朗读倍速" } });
		for (const value of [.75, 1, 1.25, 1.5, 1.75, 2]) rate.createEl("option", { text: `${value}×`, value: String(value) });
		rate.value = String(this.rate); rate.onchange = () => { this.rate = Number(rate.value); if (this.source) this.seek(this.position); };
		const voice = root.createEl("select", { cls: "double-click-reader-voice", attr: { "aria-label": "朗读音色" } });
		voice.onchange = () => { this.voiceName = voice.value; if (this.source) this.seek(this.position); };
		this.button(root, "停止", () => this.stop());
		const collapse = this.button(root, "×", () => this.setCollapsed(true));
		collapse.addClass("double-click-reader-collapse");
		const ball = root.createEl("button", { text: "🔊", cls: "double-click-reader-ball", attr: { title: "展开朗读导航栏", "aria-label": "展开朗读导航栏" } });
		ball.onclick = () => this.setCollapsed(false);
		this.controls = { root, voice, play, ball, collapse }; this.populateVoices();
	}
	private beginDragging(event: PointerEvent, root: HTMLElement): void {
		if (event.button !== 0) return;
		const rect = root.getBoundingClientRect();
		this.dragging = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
		event.preventDefault();
	}
	private moveToolbar(event: PointerEvent): void {
		if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls) return;
		const root = this.controls.root;
		const left = Math.max(8, Math.min(window.innerWidth - root.offsetWidth - 8, event.clientX - this.dragging.offsetX));
		const top = Math.max(8, Math.min(window.innerHeight - root.offsetHeight - 8, event.clientY - this.dragging.offsetY));
		this.applyToolbarPosition(root, { left, top });
	}
	private finishDragging(event: PointerEvent): void {
		if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls) return;
		this.dragging = null;
		const rect = this.controls.root.getBoundingClientRect();
		this.toolbarPosition = { left: rect.left, top: rect.top };
		void this.saveData({ toolbarPosition: this.toolbarPosition });
	}
	private applyToolbarPosition(root: HTMLElement, position: Exclude<ToolbarPosition, null>): void {
		root.setCssProps({
			left: `${position.left}px`,
			top: `${position.top}px`,
			bottom: "auto",
			transform: "none",
		});
	}
	private setCollapsed(collapsed: boolean): void {
		if (!this.controls) return;
		this.controls.root.toggleClass("is-collapsed", collapsed);
	}
	private button(root: HTMLElement, text: string, callback: () => void): HTMLButtonElement { const b = root.createEl("button", { text, cls: "double-click-reader-button" }); b.onclick = callback; return b; }
	private populateVoices(): void {
		const select = this.controls?.voice; if (!select) return; const voices = speechSynthesis.getVoices(); select.empty();
		this.voiceSignature = voices.map((voice) => `${voice.name}|${voice.lang}`).join(";");
		for (const voice of voices) select.createEl("option", { text: `${voice.name} (${voice.lang})`, value: voice.name });
		if (!this.voiceName || !voices.some((v) => v.name === this.voiceName)) this.voiceName = voices.find((v) => v.lang.startsWith("zh"))?.name ?? voices[0]?.name ?? "";
		select.value = this.voiceName;
	}
	private playLabel(): void { if (this.controls) this.controls.play.textContent = this.paused ? "继续" : "暂停"; }
}
		while (this.position < this.source.text.length && !this.source.text.slice(this.position).trim()) this.position++;
		if (this.position >= this.source.text.length) { new Notice("朗读完成"); this.stop(); return; }
		this.chunkEnd = this.boundary(this.source.text, this.position);
		const spoken = this.speechText(this.source.text.slice(this.position, this.chunkEnd));
		if (!spoken) { this.position = this.chunkEnd; this.speakNext(); return; }
		this.source.scrollTo(this.position);
		const utterance = new SpeechSynthesisUtterance(spoken);
		utterance.lang = "zh-CN"; utterance.rate = this.rate;
		const voice = speechSynthesis.getVoices().find((v) => v.name === this.voiceName); if (voice) utterance.voice = voice;
		utterance.onend = () => { if (this.utterance !== utterance || this.paused) return; this.position = this.chunkEnd; this.utterance = null; this.speakNext(); };
		utterance.onerror = () => { if (!this.paused) this.stop(); };
		this.utterance = utterance; this.playLabel(); speechSynthesis.speak(utterance);
	}

	private boundary(text: string, start: number): number {
		const max = Math.min(text.length, start + 180); for (let i = start + 1; i < max; i++) if (/[。！？；.!?;\n]/.test(text[i])) return i + 1; return max;
	}
	private speechText(text: string): string {
		return text.replace(/\s+/g, " ").replace(/[，,]/g, "，逗号，").replace(/[。\.]/g, "。句号。").replace(/[！!]/g, "！感叹号！").replace(/[？?]/g, "？问号？").replace(/[；;]/g, "；分号；").replace(/[：:]/g, "：冒号：").replace(/[、】【]/g, "，顿号，").trim();
	}
	private previous(text: string, start: number): number { for (let i = Math.max(0, start - 2); i > 0; i--) if (/[。！？；.!?;\n]/.test(text[i])) return i + 1; return 0; }
	private pause(): void { if (!this.utterance) return; this.paused = true; speechSynthesis.cancel(); this.utterance = null; this.playLabel(); new Notice("朗读已暂停"); }
	private toggle(): void { if (!this.source) return; if (this.utterance) this.pause(); else { this.paused = false; this.speakNext(); } }
	private seek(offset: number): void { if (!this.source) return; this.position = Math.max(0, Math.min(this.source.text.length, offset)); this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.speakNext(); }
	private seekSeconds(seconds: number): void { this.seek(this.position + Math.round(seconds * 5 * this.rate)); }
	private stop(): void { this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.source = null; this.playLabel(); }

	private ensureControls(): void {
		if (this.controls) return;
		const root = document.body.createDiv({ cls: "double-click-reader-controls" });
		if (this.toolbarPosition) this.applyToolbarPosition(root, this.toolbarPosition);
		const handle = root.createSpan({ text: "朗读  ⠿", cls: "double-click-reader-title", attr: { title: "按住并拖动导航栏" } });
		handle.addEventListener("pointerdown", (event) => this.beginDragging(event, root));
		this.button(root, "↶ 15秒", () => this.seekSeconds(-15));
		this.button(root, "‹ 句", () => this.seek(this.previous(this.source?.text ?? "", this.position)));
		const play = this.button(root, "暂停", () => this.toggle());
		this.button(root, "句 ›", () => this.seek(this.boundary(this.source?.text ?? "", this.position)));
		this.button(root, "15秒 ↷", () => this.seekSeconds(15));
		const rate = root.createEl("select", { cls: "double-click-reader-rate", attr: { "aria-label": "朗读倍速" } });
		for (const value of [.75, 1, 1.25, 1.5, 1.75, 2]) rate.createEl("option", { text: `${value}×`, value: String(value) });
		rate.value = String(this.rate); rate.onchange = () => { this.rate = Number(rate.value); if (this.source) this.seek(this.position); };
		const voice = root.createEl("select", { cls: "double-click-reader-voice", attr: { "aria-label": "朗读音色" } });
		voice.onchange = () => { this.voiceName = voice.value; if (this.source) this.seek(this.position); };
		this.button(root, "停止", () => this.stop());
		const collapse = this.button(root, "×", () => this.setCollapsed(true));
		collapse.addClass("double-click-reader-collapse");
		const ball = root.createEl("button", { text: "🔊", cls: "double-click-reader-ball", attr: { title: "展开朗读导航栏", "aria-label": "展开朗读导航栏" } });
		ball.onclick = () => this.setCollapsed(false);
		this.controls = { root, voice, play, ball, collapse }; this.populateVoices();
	}
	private beginDragging(event: PointerEvent, root: HTMLElement): void {
		if (event.button !== 0) return;
		const rect = root.getBoundingClientRect();
		this.dragging = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
		event.preventDefault();
	}
	private moveToolbar(event: PointerEvent): void {
		if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls) return;
		const root = this.controls.root;
		const left = Math.max(8, Math.min(window.innerWidth - root.offsetWidth - 8, event.clientX - this.dragging.offsetX));
		const top = Math.max(8, Math.min(window.innerHeight - root.offsetHeight - 8, event.clientY - this.dragging.offsetY));
		this.applyToolbarPosition(root, { left, top });
	}
	private finishDragging(event: PointerEvent): void {
		if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls) return;
		this.dragging = null;
		const rect = this.controls.root.getBoundingClientRect();
		this.toolbarPosition = { left: rect.left, top: rect.top };
		void this.saveData({ toolbarPosition: this.toolbarPosition });
	}
	private applyToolbarPosition(root: HTMLElement, position: Exclude<ToolbarPosition, null>): void {
		root.style.left = `${position.left}px`; root.style.top = `${position.top}px`; root.style.bottom = "auto"; root.style.transform = "none";
	}
	private setCollapsed(collapsed: boolean): void {
		if (!this.controls) return;
		this.controls.root.toggleClass("is-collapsed", collapsed);
	}
	private button(root: HTMLElement, text: string, callback: () => void): HTMLButtonElement { const b = root.createEl("button", { text, cls: "double-click-reader-button" }); b.onclick = callback; return b; }
	private populateVoices(): void {
		const select = this.controls?.voice; if (!select) return; const voices = speechSynthesis.getVoices(); select.empty();
		this.voiceSignature = voices.map((voice) => `${voice.name}|${voice.lang}`).join(";");
		for (const voice of voices) select.createEl("option", { text: `${voice.name} (${voice.lang})`, value: voice.name });
		if (!this.voiceName || !voices.some((v) => v.name === this.voiceName)) this.voiceName = voices.find((v) => v.lang.startsWith("zh"))?.name ?? voices[0]?.name ?? "";
		select.value = this.voiceName;
	}
	private playLabel(): void { if (this.controls) this.controls.play.textContent = this.paused ? "继续" : "暂停"; }
}
