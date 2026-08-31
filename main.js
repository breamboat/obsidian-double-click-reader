"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const obsidian_1 = require("obsidian");
class DoubleClickReader extends obsidian_1.Plugin {
    constructor() {
        super(...arguments);
        this.utterance = null;
        this.source = null;
        this.position = 0;
        this.chunkEnd = 0;
        this.paused = false;
        this.rate = 1;
        this.voiceName = "";
        this.voiceSignature = "";
        this.controls = null;
        this.toolbarPosition = null;
        this.dragging = null;
        this.onVoicesChanged = () => this.populateVoices();
    }
    async onload() {
        const saved = await this.loadData();
        this.toolbarPosition = saved?.toolbarPosition ?? null;
        this.ensureControls();
        this.registerDomEvent(document, "dblclick", (event) => {
            if (!(event.target instanceof HTMLElement) || !event.target.closest(".markdown-reading-view, .markdown-source-view"))
                return;
            if (this.utterance || speechSynthesis.speaking) {
                this.pause();
                return;
            }
            window.setTimeout(() => this.start(event), 0);
        }, true);
        speechSynthesis.addEventListener("voiceschanged", this.onVoicesChanged);
        this.registerInterval(window.setInterval(() => {
            const signature = speechSynthesis.getVoices().map((voice) => `${voice.name}|${voice.lang}`).join(";");
            if (signature !== this.voiceSignature)
                this.populateVoices();
        }, 5000));
        this.registerDomEvent(document, "pointermove", (event) => this.moveToolbar(event));
        this.registerDomEvent(document, "pointerup", (event) => this.finishDragging(event));
        this.addCommand({ id: "stop-reading", name: "Stop double-click reader", callback: () => this.stop() });
    }
    onunload() { speechSynthesis.removeEventListener("voiceschanged", this.onVoicesChanged); speechSynthesis.cancel(); this.controls?.root.remove(); this.controls = null; }
    start(event) {
        const target = event.target;
        const view = this.app.workspace.getActiveViewOfType(obsidian_1.MarkdownView);
        if (target.closest(".markdown-source-view") && view?.editor) {
            const editor = view.editor, cursor = editor.getCursor("from"), value = editor.getValue();
            const start = value.split("\n").slice(0, cursor.line).reduce((n, line) => n + line.length + 1, 0) + cursor.ch;
            this.source = { text: value, start, scrollTo: (offset) => {
                    const parts = editor.getValue().slice(0, offset).split("\n"), point = { line: parts.length - 1, ch: parts.at(-1).length };
                    editor.scrollIntoView({ from: point, to: point }, true);
                } };
        }
        else {
            const root = target.closest(".markdown-preview-view");
            if (!root)
                return;
            const nodes = this.textNodes(root), text = nodes.map((n) => n.nodeValue ?? "").join("");
            const range = document.caretRangeFromPoint?.(event.clientX, event.clientY);
            let start = 0;
            for (const node of nodes) {
                if (node === range?.startContainer) {
                    start += (node.nodeValue ?? "").slice(0, range.startOffset).length;
                    break;
                }
                start += (node.nodeValue ?? "").length;
            }
            this.source = { text, start, scrollTo: (offset) => this.pageScroll(root, nodes, offset) };
        }
        if (!this.source?.text.trim()) {
            new obsidian_1.Notice("这里没有可朗读的文本");
            return;
        }
        this.position = this.source.start;
        this.paused = false;
        this.ensureControls();
        this.speakNext();
    }
    textNodes(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (node) => node.parentElement?.closest("script,style,code,.frontmatter,.metadata-container") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
        const answer = [];
        while (walker.nextNode())
            answer.push(walker.currentNode);
        return answer;
    }
    pageScroll(root, nodes, offset) {
        let used = 0;
        for (const node of nodes) {
            const size = (node.nodeValue ?? "").length;
            if (offset <= used + size) {
                const range = document.createRange();
                range.setStart(node, Math.max(0, offset - used));
                range.collapse(true);
                const rect = range.getBoundingClientRect(), scroller = root.closest(".workspace-leaf-content")?.querySelector(".view-content");
                if (!scroller)
                    return;
                const page = scroller.clientHeight * 0.78;
                if (rect.bottom > window.innerHeight * 0.86)
                    scroller.scrollBy({ top: page, behavior: "smooth" });
                else if (rect.top < window.innerHeight * 0.14)
                    scroller.scrollBy({ top: -page, behavior: "smooth" });
                return;
            }
            used += size;
        }
    }
    speakNext() {
        if (!this.source || this.paused)
            return;
        while (this.position < this.source.text.length && !this.source.text.slice(this.position).trim())
            this.position++;
        if (this.position >= this.source.text.length) {
            new obsidian_1.Notice("朗读完成");
            this.stop();
            return;
        }
        this.chunkEnd = this.boundary(this.source.text, this.position);
        const spoken = this.speechText(this.source.text.slice(this.position, this.chunkEnd));
        if (!spoken) {
            this.position = this.chunkEnd;
            this.speakNext();
            return;
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const obsidian_1 = require("obsidian");
class DoubleClickReader extends obsidian_1.Plugin {
    constructor() {
        super(...arguments);
        this.utterance = null;
        this.source = null;
        this.position = 0;
        this.chunkEnd = 0;
        this.paused = false;
        this.rate = 1;
        this.voiceName = "";
        this.voiceSignature = "";
        this.controls = null;
        this.toolbarPosition = null;
        this.dragging = null;
        this.onVoicesChanged = () => this.populateVoices();
    }
    async onload() {
        const saved = await this.loadData();
        this.toolbarPosition = saved?.toolbarPosition ?? null;
        this.ensureControls();
        this.registerDomEvent(document, "dblclick", (event) => {
            if (!(event.target instanceof HTMLElement) || !event.target.closest(".markdown-reading-view, .markdown-source-view"))
                return;
            if (this.utterance || speechSynthesis.speaking) {
                this.pause();
                return;
            }
            window.setTimeout(() => this.start(event), 0);
        }, true);
        speechSynthesis.addEventListener("voiceschanged", this.onVoicesChanged);
        this.registerInterval(window.setInterval(() => {
            const signature = speechSynthesis.getVoices().map((voice) => `${voice.name}|${voice.lang}`).join(";");
            if (signature !== this.voiceSignature)
                this.populateVoices();
        }, 5000));
        this.registerDomEvent(document, "pointermove", (event) => this.moveToolbar(event));
        this.registerDomEvent(document, "pointerup", (event) => this.finishDragging(event));
        this.addCommand({ id: "stop-reading", name: "Stop double-click reader", callback: () => this.stop() });
    }
    onunload() { speechSynthesis.removeEventListener("voiceschanged", this.onVoicesChanged); speechSynthesis.cancel(); this.controls?.root.remove(); this.controls = null; }
    start(event) {
        const target = event.target;
        const view = this.app.workspace.getActiveViewOfType(obsidian_1.MarkdownView);
        if (target.closest(".markdown-source-view") && view?.editor) {
            const editor = view.editor, cursor = editor.getCursor("from"), value = editor.getValue();
            const start = value.split("\n").slice(0, cursor.line).reduce((n, line) => n + line.length + 1, 0) + cursor.ch;
            this.source = { text: value, start, scrollTo: (offset) => {
                    const parts = editor.getValue().slice(0, offset).split("\n"), point = { line: parts.length - 1, ch: parts.at(-1).length };
                    editor.scrollIntoView({ from: point, to: point }, true);
                } };
        }
        else {
            const root = target.closest(".markdown-preview-view");
            if (!root)
                return;
            const nodes = this.textNodes(root), text = nodes.map((n) => n.nodeValue ?? "").join("");
            const range = document.caretRangeFromPoint?.(event.clientX, event.clientY);
            let start = 0;
            for (const node of nodes) {
                if (node === range?.startContainer) {
                    start += (node.nodeValue ?? "").slice(0, range.startOffset).length;
                    break;
                }
                start += (node.nodeValue ?? "").length;
            }
            this.source = { text, start, scrollTo: (offset) => this.pageScroll(root, nodes, offset) };
        }
        if (!this.source?.text.trim()) {
            new obsidian_1.Notice("这里没有可朗读的文本");
            return;
        }
        this.position = this.source.start;
        this.paused = false;
        this.ensureControls();
        this.speakNext();
    }
    textNodes(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (node) => node.parentElement?.closest("script,style,code,.frontmatter,.metadata-container") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
        const answer = [];
        while (walker.nextNode())
            answer.push(walker.currentNode);
        return answer;
    }
    pageScroll(root, nodes, offset) {
        let used = 0;
        for (const node of nodes) {
            const size = (node.nodeValue ?? "").length;
            if (offset <= used + size) {
                const range = document.createRange();
                range.setStart(node, Math.max(0, offset - used));
                range.collapse(true);
                const rect = range.getBoundingClientRect(), scroller = root.closest(".workspace-leaf-content")?.querySelector(".view-content");
                if (!scroller)
                    return;
                const page = scroller.clientHeight * 0.78;
                if (rect.bottom > window.innerHeight * 0.86)
                    scroller.scrollBy({ top: page, behavior: "smooth" });
                else if (rect.top < window.innerHeight * 0.14)
                    scroller.scrollBy({ top: -page, behavior: "smooth" });
                return;
            }
            used += size;
        }
    }
    speakNext() {
        if (!this.source || this.paused)
            return;
        while (this.position < this.source.text.length && !this.source.text.slice(this.position).trim())
            this.position++;
        if (this.position >= this.source.text.length) {
            new obsidian_1.Notice("朗读完成");
            this.stop();
            return;
        }
        this.chunkEnd = this.boundary(this.source.text, this.position);
        const spoken = this.speechText(this.source.text.slice(this.position, this.chunkEnd));
        if (!spoken) {
            this.position = this.chunkEnd;
            this.speakNext();
            return;
        }
        this.source.scrollTo(this.position);
        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.lang = "zh-CN";
        utterance.rate = this.rate;
        const voice = speechSynthesis.getVoices().find((v) => v.name === this.voiceName);
        if (voice)
            utterance.voice = voice;
        utterance.onend = () => { if (this.utterance !== utterance || this.paused)
            return; this.position = this.chunkEnd; this.utterance = null; this.speakNext(); };
        utterance.onerror = () => { if (!this.paused)
            this.stop(); };
        this.utterance = utterance;
        this.playLabel();
        speechSynthesis.speak(utterance);
    }
    boundary(text, start) {
        const max = Math.min(text.length, start + 180);
        for (let i = start + 1; i < max; i++)
            if (/[。！？；.!?;\n]/.test(text[i]))
                return i + 1;
        return max;
    }
    speechText(text) {
        return text.replace(/\s+/g, " ").replace(/[，,]/g, "，逗号，").replace(/[。\.]/g, "。句号。").replace(/[！!]/g, "！感叹号！").replace(/[？?]/g, "？问号？").replace(/[；;]/g, "；分号；").replace(/[：:]/g, "：冒号：").replace(/[、】【]/g, "，顿号，").trim();
    }
    previous(text, start) { for (let i = Math.max(0, start - 2); i > 0; i--)
        if (/[。！？；.!?;\n]/.test(text[i]))
            return i + 1; return 0; }
    pause() { if (!this.utterance)
        return; this.paused = true; speechSynthesis.cancel(); this.utterance = null; this.playLabel(); new obsidian_1.Notice("朗读已暂停"); }
    toggle() { if (!this.source)
        return; if (this.utterance)
        this.pause();
    else {
        this.paused = false;
        this.speakNext();
    } }
    seek(offset) { if (!this.source)
        return; this.position = Math.max(0, Math.min(this.source.text.length, offset)); this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.speakNext(); }
    seekSeconds(seconds) { this.seek(this.position + Math.round(seconds * 5 * this.rate)); }
    stop() { this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.source = null; this.playLabel(); }
    ensureControls() {
        if (this.controls)
            return;
        const root = document.body.createDiv({ cls: "double-click-reader-controls" });
        if (this.toolbarPosition)
            this.applyToolbarPosition(root, this.toolbarPosition);
        const handle = root.createSpan({ text: "朗读  ⠿", cls: "double-click-reader-title", attr: { title: "按住并拖动导航栏" } });
        handle.addEventListener("pointerdown", (event) => this.beginDragging(event, root));
        this.button(root, "↶ 15秒", () => this.seekSeconds(-15));
        this.button(root, "‹ 句", () => this.seek(this.previous(this.source?.text ?? "", this.position)));
        const play = this.button(root, "暂停", () => this.toggle());
        this.button(root, "句 ›", () => this.seek(this.boundary(this.source?.text ?? "", this.position)));
        this.button(root, "15秒 ↷", () => this.seekSeconds(15));
        const rate = root.createEl("select", { cls: "double-click-reader-rate", attr: { "aria-label": "朗读倍速" } });
        for (const value of [.75, 1, 1.25, 1.5, 1.75, 2])
            rate.createEl("option", { text: `${value}×`, value: String(value) });
        rate.value = String(this.rate);
        rate.onchange = () => { this.rate = Number(rate.value); if (this.source)
            this.seek(this.position); };
        const voice = root.createEl("select", { cls: "double-click-reader-voice", attr: { "aria-label": "朗读音色" } });
        voice.onchange = () => { this.voiceName = voice.value; if (this.source)
            this.seek(this.position); };
        this.button(root, "停止", () => this.stop());
        const collapse = this.button(root, "×", () => this.setCollapsed(true));
        collapse.addClass("double-click-reader-collapse");
        const ball = root.createEl("button", { text: "🔊", cls: "double-click-reader-ball", attr: { title: "展开朗读导航栏", "aria-label": "展开朗读导航栏" } });
        ball.onclick = () => this.setCollapsed(false);
        this.controls = { root, voice, play, ball, collapse };
        this.populateVoices();
    }
    beginDragging(event, root) {
        if (event.button !== 0)
            return;
        const rect = root.getBoundingClientRect();
        this.dragging = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
        event.preventDefault();
    }
    moveToolbar(event) {
        if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls)
            return;
        const root = this.controls.root;
        const left = Math.max(8, Math.min(window.innerWidth - root.offsetWidth - 8, event.clientX - this.dragging.offsetX));
        const top = Math.max(8, Math.min(window.innerHeight - root.offsetHeight - 8, event.clientY - this.dragging.offsetY));
        this.applyToolbarPosition(root, { left, top });
    }
    finishDragging(event) {
        if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls)
            return;
        this.dragging = null;
        const rect = this.controls.root.getBoundingClientRect();
        this.toolbarPosition = { left: rect.left, top: rect.top };
        void this.saveData({ toolbarPosition: this.toolbarPosition });
    }
    applyToolbarPosition(root, position) {
        root.setCssProps({
            left: `${position.left}px`,
            top: `${position.top}px`,
            bottom: "auto",
            transform: "none",
        });
    }
    setCollapsed(collapsed) {
        if (!this.controls)
            return;
        this.controls.root.toggleClass("is-collapsed", collapsed);
    }
    button(root, text, callback) { const b = root.createEl("button", { text, cls: "double-click-reader-button" }); b.onclick = callback; return b; }
    populateVoices() {
        const select = this.controls?.voice;
        if (!select)
            return;
        const voices = speechSynthesis.getVoices();
        select.empty();
        this.voiceSignature = voices.map((voice) => `${voice.name}|${voice.lang}`).join(";");
        for (const voice of voices)
            select.createEl("option", { text: `${voice.name} (${voice.lang})`, value: voice.name });
        if (!this.voiceName || !voices.some((v) => v.name === this.voiceName))
            this.voiceName = voices.find((v) => v.lang.startsWith("zh"))?.name ?? voices[0]?.name ?? "";
        select.value = this.voiceName;
    }
    playLabel() { if (this.controls)
        this.controls.play.textContent = this.paused ? "继续" : "暂停"; }
}
exports.default = DoubleClickReader;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWFpbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL21haW4udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBd0Q7QUFNeEQsTUFBcUIsaUJBQWtCLFNBQVEsaUJBQU07SUFBckQ7O1FBQ1MsY0FBUyxHQUFvQyxJQUFJLENBQUM7UUFDbEQsV0FBTSxHQUFrQixJQUFJLENBQUM7UUFDN0IsYUFBUSxHQUFHLENBQUMsQ0FBQztRQUNiLGFBQVEsR0FBRyxDQUFDLENBQUM7UUFDYixXQUFNLEdBQUcsS0FBSyxDQUFDO1FBQ2YsU0FBSSxHQUFHLENBQUMsQ0FBQztRQUNULGNBQVMsR0FBRyxFQUFFLENBQUM7UUFDZixtQkFBYyxHQUFHLEVBQUUsQ0FBQztRQUNwQixhQUFRLEdBQW9CLElBQUksQ0FBQztRQUNqQyxvQkFBZSxHQUFvQixJQUFJLENBQUM7UUFDeEMsYUFBUSxHQUFtRSxJQUFJLENBQUM7UUFxQmhGLG9CQUFlLEdBQUcsR0FBUyxFQUFFLENBQUMsSUFBSSxDQUFDLGNBQWMsRUFBRSxDQUFDO0lBNkk3RCxDQUFDO0lBaEtBLEtBQUssQ0FBQyxNQUFNO1FBQ1gsTUFBTSxLQUFLLEdBQUcsTUFBTSxJQUFJLENBQUMsUUFBUSxFQUFrRCxDQUFDO1FBQ3BGLElBQUksQ0FBQyxlQUFlLEdBQUcsS0FBSyxFQUFFLGVBQWUsSUFBSSxJQUFJLENBQUM7UUFDdEQsSUFBSSxDQUFDLGNBQWMsRUFBRSxDQUFDO1FBQ3RCLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxRQUFRLEVBQUUsVUFBVSxFQUFFLENBQUMsS0FBaUIsRUFBRSxFQUFFO1lBQ2pFLElBQUksQ0FBQyxDQUFDLEtBQUssQ0FBQyxNQUFNLFlBQVksV0FBVyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQywrQ0FBK0MsQ0FBQztnQkFBRSxPQUFPO1lBQzdILElBQUksSUFBSSxDQUFDLFNBQVMsSUFBSSxlQUFlLENBQUMsUUFBUSxFQUFFLENBQUM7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QUFJLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLElBQUksaUJBQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDMUosTUFBTSxLQUFXLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTTtRQUFFLE9BQU8sQ0FBQyxJQUFJLElBQUksQ0FBQyxTQUFTO1FBQUUsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1NBQU0sQ0FBQztRQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDO1FBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO0lBQUMsQ0FBQyxDQUFDLENBQUM7SUFDOUgsSUFBSSxDQUFDLE1BQWMsSUFBVSxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU07UUFBRSxPQUFPLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxLQUFLLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDeE4sV0FBVyxDQUFDLE9BQWUsSUFBVSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLEdBQUcsQ0FBQyxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUN0RyxJQUFJLEtBQVcsSUFBSSxDQUFDLE1BQU0sR0FBRyxLQUFLLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUU1SCxjQUFjO1FBQ3JCLElBQUksSUFBSSxDQUFDLFFBQVE7WUFBRSxPQUFPO1FBQzFCLE1BQU0sSUFBSSxHQUFHLFFBQVEsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUUsR0FBRyxFQUFFLDhCQUE4QixFQUFFLENBQUMsQ0FBQztRQUM5RSxJQUFJLElBQUksQ0FBQyxlQUFlO1lBQUUsSUFBSSxDQUFDLG9CQUFvQixDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUM7UUFDaEYsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLDJCQUEyQixFQUFFLElBQUksRUFBRSxFQUFFLEtBQUssRUFBRSxVQUFVLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDakgsTUFBTSxDQUFDLGdCQUFnQixDQUFDLGFBQWEsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQztRQUNuRixJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDeEQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLElBQUksSUFBSSxFQUFFLEVBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNqRyxNQUFNLElBQUksR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDLENBQUM7UUFDMUQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLElBQUksSUFBSSxFQUFFLEVBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNqRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ3ZELE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsUUFBUSxFQUFFLEVBQUUsR0FBRyxFQUFFLDBCQUEwQixFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxNQUFNLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDMUcsS0FBSyxNQUFNLEtBQUssSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxRQUFRLEVBQUUsRUFBRSxJQUFJLEVBQUUsR0FBRyxLQUFLLEdBQUcsRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN2SCxJQUFJLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFBQyxJQUFJLENBQUMsUUFBUSxHQUFHLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQyxJQUFJLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDLE1BQU07WUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNySSxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLFFBQVEsRUFBRSxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsRUFBRSxJQUFJLEVBQUUsRUFBRSxZQUFZLEVBQUUsTUFBTSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQzVHLEtBQUssQ0FBQyxRQUFRLEdBQUcsR0FBRyxFQUFFLEdBQUcsSUFBSSxDQUFDLFNBQVMsR0FBRyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsSUFBSSxJQUFJLENBQUMsTUFBTTtZQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3BHLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUMzQyxNQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ3ZFLFFBQVEsQ0FBQyxRQUFRLENBQUMsOEJBQThCLENBQUMsQ0FBQztRQUNsRCxNQUFNLElBQUksR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLDBCQUEwQixFQUFFLElBQUksRUFBRSxFQUFFLEtBQUssRUFBRSxTQUFTLEVBQUUsWUFBWSxFQUFFLFNBQVMsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUMzSSxJQUFJLENBQUMsT0FBTyxHQUFHLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDOUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksRUFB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QUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxFQUFFLElBQUksSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxJQUFJLEVBQUUsQ0FBQztRQUNuSyxNQUFNLENBQUMsS0FBSyxHQUFHLElBQUksQ0FBQyxTQUFTLENBQUM7SUFDL0IsQ0FBQztJQUNPLFNBQVMsS0FBVyxJQUFJLElBQUksQ0FBQyxRQUFRO1FBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsV0FBVyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztDQUM1RztBQTdLRCxvQ0E2S0MiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBNYXJrZG93blZpZXcsIE5vdGljZSwgUGx1Z2luIH0gZnJvbSBcIm9ic2lkaWFuXCI7XG5cbnR5cGUgU291cmNlID0geyB0ZXh0OiBzdHJpbmc7IHN0YXJ0OiBudW1iZXI7IHNjcm9sbFRvOiAob2Zmc2V0OiBudW1iZXIpID0+IHZvaWQgfTtcbnR5cGUgQ29udHJvbHMgPSB7IHJvb3Q6IEhUTUxFbGVtZW50OyB2b2ljZTogSFRNTFNlbGVjdEVsZW1lbnQ7IHBsYXk6IEhUTUxCdXR0b25FbGVtZW50OyBiYWxsOiBIVE1MQnV0dG9uRWxlbWVudDsgY29sbGFwc2U6IEhUTUxCdXR0b25FbGVtZW50IH07XG50eXBlIFRvb2xiYXJQb3NpdGlvbiA9IHsgbGVmdDogbnVtYmVyOyB0b3A6IG51bWJlciB9IHwgbnVsbDtcblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgRG91YmxlQ2xpY2tSZWFkZXIgZXh0ZW5kcyBQbHVnaW4ge1xuXHRwcml2YXRlIHV0dGVyYW5jZTogU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlIHwgbnVsbCA9IG51bGw7XG5cdHByaXZhdGUgc291cmNlOiBTb3VyY2UgfCBudWxsID0gbnVsbDtcblx0cHJpdmF0ZSBwb3NpdGlvbiA9IDA7XG5cdHByaXZhdGUgY2h1bmtFbmQgPSAwO1xuXHRwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXHRwcml2YXRlIHJhdGUgPSAxO1xuXHRwcml2YXRlIHZvaWNlTmFtZSA9IFwiXCI7XG5cdHByaXZhdGUgdm9pY2VTaWduYXR1cmUgPSBcIlwiO1xuXHRwcml2YXRlIGNvbnRyb2xzOiBDb250cm9scyB8IG51bGwgPSBudWxsO1xuXHRwcml2YXRlIHRvb2xiYXJQb3NpdGlvbjogVG9vbGJhclBvc2l0aW9uID0gbnVsbDtcblx0cHJpdmF0ZSBkcmFnZ2luZzogeyBwb2ludGVySWQ6IG51bWJlcjsgb2Zmc2V0WDogbnVtYmVyOyBvZmZzZXRZOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG5cdGFzeW5jIG9ubG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBzYXZlZCA9IGF3YWl0IHRoaXMubG9hZERhdGEoKSBhcyB7IHRvb2xiYXJQb3NpdGlvbj86IFRvb2xiYXJQb3NpdGlvbiB9IHwgbnVsbDtcblx0XHR0aGlzLnRvb2xiYXJQb3NpdGlvbiA9IHNhdmVkPy50b29sYmFyUG9zaXRpb24gPz8gbnVsbDtcblx0XHR0aGlzLmVuc3VyZUNvbnRyb2xzKCk7XG5cdFx0dGhpcy5yZWdpc3RlckRvbUV2ZW50KGRvY3VtZW50LCBcImRibGNsaWNrXCIsIChldmVudDogTW91c2VFdmVudCkgPT4ge1xuXHRcdFx0aWYgKCEoZXZlbnQudGFyZ2V0IGluc3RhbmNlb2YgSFRNTEVsZW1lbnQpIHx8ICFldmVudC50YXJnZXQuY2xvc2VzdChcIi5tYXJrZG93bi1yZWFkaW5nLXZpZXcsIC5tYXJrZG93bi1zb3VyY2Utdmlld1wiKSkgcmV0dXJuO1xuXHRcdFx0aWYgKHRoaXMudXR0ZXJhbmNlIHx8IHNwZWVjaFN5bnRoZXNpcy5zcGVha2luZykgeyB0aGlzLnBhdXNlKCk7IHJldHVybjsgfVxuXHRcdFx0d2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5zdGFydChldmVudCksIDApO1xuXHRcdH0sIHRydWUpO1xuXHRcdHNwZWVjaFN5bnRoZXNpcy5hZGRFdmVudExpc3RlbmVyKFwidm9pY2VzY2hhbmdlZFwiLCB0aGlzLm9uVm9pY2VzQ2hhbmdlZCk7XG5cdFx0dGhpcy5yZWdpc3RlckludGVydmFsKHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG5cdFx0XHRjb25zdCBzaWduYXR1cmUgPSBzcGVlY2hTeW50aGVzaXMuZ2V0Vm9pY2VzKCkubWFwKCh2b2ljZSkgPT4gYCR7dm9pY2UubmFtZX18JHt2b2ljZS5sYW5nfWApLmpvaW4oXCI7XCIpO1xuXHRcdFx0aWYgKHNpZ25hdHVyZSAhPT0gdGhpcy52b2ljZVNpZ25hdHVyZSkgdGhpcy5wb3B1bGF0ZVZvaWNlcygpO1xuXHRcdH0sIDUwMDApKTtcblx0XHR0aGlzLnJlZ2lzdGVyRG9tRXZlbnQoZG9jdW1lbnQsIFwicG9pbnRlcm1vdmVcIiwgKGV2ZW50OiBQb2ludGVyRXZlbnQpID0+IHRoaXMubW92ZVRvb2xiYXIoZXZlbnQpKTtcblx0XHR0aGlzLnJlZ2lzdGVyRG9tRXZlbnQoZG9jdW1lbnQsIFwicG9pbnRlcnVwXCIsIChldmVudDogUG9pbnRlckV2ZW50KSA9PiB0aGlzLmZpbmlzaERyYWdnaW5nKGV2ZW50KSk7XG5cdFx0dGhpcy5hZGRDb21tYW5kKHsgaWQ6IFwic3RvcC1yZWFkaW5nXCIsIG5hbWU6IFwiU3RvcCBkb3VibGUtY2xpY2sgcmVhZGVyXCIsIGNhbGxiYWNrOiAoKSA9PiB0aGlzLnN0b3AoKSB9KTtcblx0fVxuXHRvbnVubG9hZCgpOiB2b2lkIHsgc3BlZWNoU3ludGhlc2lzLnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJ2b2ljZXNjaGFuZ2VkXCIsIHRoaXMub25Wb2ljZXNDaGFuZ2VkKTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLmNvbnRyb2xzPy5yb290LnJlbW92ZSgpOyB0aGlzLmNvbnRyb2xzID0gbnVsbDsgfVxuXHRwcml2YXRlIG9uVm9pY2VzQ2hhbmdlZCA9ICgpOiB2b2lkID0+IHRoaXMucG9wdWxhdGVWb2ljZXMoKTtcblxuXHRwcml2YXRlIHN0YXJ0KGV2ZW50OiBNb3VzZUV2ZW50KTogdm9pZCB7XG5cdFx0Y29uc3QgdGFyZ2V0ID0gZXZlbnQudGFyZ2V0IGFzIEhUTUxFbGVtZW50O1xuXHRcdGNvbnN0IHZpZXcgPSB0aGlzLmFwcC53b3Jrc3BhY2UuZ2V0QWN0aXZlVmlld09mVHlwZShNYXJrZG93blZpZXcpO1xuXHRcdGlmICh0YXJnZXQuY2xvc2VzdChcIi5tYXJrZG93bi1zb3VyY2Utdmlld1wiKSAmJiB2aWV3Py5lZGl0b3IpIHtcblx0XHRcdGNvbnN0IGVkaXRvciA9IHZpZXcuZWRpdG9yLCBjdXJzb3IgPSBlZGl0b3IuZ2V0Q3Vyc29yKFwiZnJvbVwiKSwgdmFsdWUgPSBlZGl0b3IuZ2V0VmFsdWUoKTtcblx0XHRcdGNvbnN0IHN0YXJ0ID0gdmFsdWUuc3BsaXQoXCJcXG5cIikuc2xpY2UoMCwgY3Vyc29yLmxpbmUpLnJlZHVjZSgobiwgbGluZSkgPT4gbiArIGxpbmUubGVuZ3RoICsgMSwgMCkgKyBjdXJzb3IuY2g7XG5cdFx0XHR0aGlzLnNvdXJjZSA9IHsgdGV4dDogdmFsdWUsIHN0YXJ0LCBzY3JvbGxUbzogKG9mZnNldCkgPT4ge1xuXHRcdFx0XHRjb25zdCBwYXJ0cyA9IGVkaXRvci5nZXRWYWx1ZSgpLnNsaWNlKDAsIG9mZnNldCkuc3BsaXQoXCJcXG5cIiksIHBvaW50ID0geyBsaW5lOiBwYXJ0cy5sZW5ndGggLSAxLCBjaDogcGFydHMuYXQoLTEpIS5sZW5ndGggfTtcblx0XHRcdFx0ZWRpdG9yLnNjcm9sbEludG9WaWV3KHsgZnJvbTogcG9pbnQsIHRvOiBwb2ludCB9LCB0cnVlKTtcblx0XHRcdH0gfTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3Qgcm9vdCA9IHRhcmdldC5jbG9zZXN0KFwiLm1hcmtkb3duLXByZXZpZXctdmlld1wiKTtcblx0XHRcdGlmICghcm9vdCkgcmV0dXJuO1xuXHRcdFx0Y29uc3Qgbm9kZXMgPSB0aGlzLnRleHROb2Rlcyhyb290KSwgdGV4dCA9IG5vZGVzLm1hcCgobikgPT4gbi5ub2RlVmFsdWUgPz8gXCJcIikuam9pbihcIlwiKTtcblx0XHRcdGNvbnN0IHJhbmdlID0gKGRvY3VtZW50IGFzIERvY3VtZW50ICYgeyBjYXJldFJhbmdlRnJvbVBvaW50PzogKHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiBSYW5nZSB8IG51bGwgfSkuY2FyZXRSYW5nZUZyb21Qb2ludD8uKGV2ZW50LmNsaWVudFgsIGV2ZW50LmNsaWVudFkpO1xuXHRcdFx0bGV0IHN0YXJ0ID0gMDtcblx0XHRcdGZvciAoY29uc3Qgbm9kZSBvZiBub2RlcykgeyBpZiAobm9kZSA9PT0gcmFuZ2U/LnN0YXJ0Q29udGFpbmVyKSB7IHN0YXJ0ICs9IChub2RlLm5vZGVWYWx1ZSA/PyBcIlwiKS5zbGljZSgwLCByYW5nZS5zdGFydE9mZnNldCkubGVuZ3RoOyBicmVhazsgfSBzdGFydCArPSAobm9kZS5ub2RlVmFsdWUgPz8gXCJcIikubGVuZ3RoOyB9XG5cdFx0XHR0aGlzLnNvdXJjZSA9IHsgdGV4dCwgc3RhcnQsIHNjcm9sbFRvOiAob2Zmc2V0KSA9PiB0aGlzLnBhZ2VTY3JvbGwocm9vdCwgbm9kZXMsIG9mZnNldCkgfTtcblx0XHR9XG5cdFx0aWYgKCF0aGlzLnNvdXJjZT8udGV4dC50cmltKCkpIHsgbmV3IE5vdGljZShcIui/memHjOayoeacieWPr+acl+ivu+eahOaWh+acrFwiKTsgcmV0dXJuOyB9XG5cdFx0dGhpcy5wb3NpdGlvbiA9IHRoaXMuc291cmNlLnN0YXJ0OyB0aGlzLnBhdXNlZCA9IGZhbHNlOyB0aGlzLmVuc3VyZUNvbnRyb2xzKCk7IHRoaXMuc3BlYWtOZXh0KCk7XG5cdH1cblxuXHRwcml2YXRlIHRleHROb2Rlcyhyb290OiBFbGVtZW50KTogVGV4dFtdIHtcblx0XHRjb25zdCB3YWxrZXIgPSBkb2N1bWVudC5jcmVhdGVUcmVlV2Fsa2VyKHJvb3QsIE5vZGVGaWx0ZXIuU0hPV19URVhULCB7IGFjY2VwdE5vZGU6IChub2RlKSA9PlxuXHRcdFx0bm9kZS5wYXJlbnRFbGVtZW50Py5jbG9zZXN0KFwic2NyaXB0LHN0eWxlLGNvZGUsLmZyb250bWF0dGVyLC5tZXRhZGF0YS1jb250YWluZXJcIikgPyBOb2RlRmlsdGVyLkZJTFRFUl9SRUpFQ1QgOiBOb2RlRmlsdGVyLkZJTFRFUl9BQ0NFUFQgfSk7XG5cdFx0Y29uc3QgYW5zd2VyOiBUZXh0W10gPSBbXTsgd2hpbGUgKHdhbGtlci5uZXh0Tm9kZSgpKSBhbnN3ZXIucHVzaCh3YWxrZXIuY3VycmVudE5vZGUgYXMgVGV4dCk7IHJldHVybiBhbnN3ZXI7XG5cdH1cblxuXHRwcml2YXRlIHBhZ2VTY3JvbGwocm9vdDogRWxlbWVudCwgbm9kZXM6IFRleHRbXSwgb2Zmc2V0OiBudW1iZXIpOiB2b2lkIHtcblx0XHRsZXQgdXNlZCA9IDA7XG5cdFx0Zm9yIChjb25zdCBub2RlIG9mIG5vZGVzKSB7XG5cdFx0XHRjb25zdCBzaXplID0gKG5vZGUubm9kZVZhbHVlID8/IFwiXCIpLmxlbmd0aDtcblx0XHRcdGlmIChvZmZzZXQgPD0gdXNlZCArIHNpemUpIHtcblx0XHRcdFx0Y29uc3QgcmFuZ2UgPSBkb2N1bWVudC5jcmVhdGVSYW5nZSgpOyByYW5nZS5zZXRTdGFydChub2RlLCBNYXRoLm1heCgwLCBvZmZzZXQgLSB1c2VkKSk7IHJhbmdlLmNvbGxhcHNlKHRydWUpO1xuXHRcdFx0XHRjb25zdCByZWN0ID0gcmFuZ2UuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCksIHNjcm9sbGVyID0gcm9vdC5jbG9zZXN0KFwiLndvcmtzcGFjZS1sZWFmLWNvbnRlbnRcIik/LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFwiLnZpZXctY29udGVudFwiKTtcblx0XHRcdFx0aWYgKCFzY3JvbGxlcikgcmV0dXJuO1xuXHRcdFx0XHRjb25zdCBwYWdlID0gc2Nyb2xsZXIuY2xpZW50SGVpZ2h0ICogMC43ODtcblx0XHRcdFx0aWYgKHJlY3QuYm90dG9tID4gd2luZG93LmlubmVySGVpZ2h0ICogMC44Nikgc2Nyb2xsZXIuc2Nyb2xsQnkoeyB0b3A6IHBhZ2UsIGJlaGF2aW9yOiBcInNtb290aFwiIH0pO1xuXHRcdFx0XHRlbHNlIGlmIChyZWN0LnRvcCA8IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMTQpIHNjcm9sbGVyLnNjcm9sbEJ5KHsgdG9wOiAtcGFnZSwgYmVoYXZpb3I6IFwic21vb3RoXCIgfSk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHRcdHVzZWQgKz0gc2l6ZTtcblx0XHR9XG5cdH1cblxuXHRwcml2YXRlIHNwZWFrTmV4dCgpOiB2b2lkIHtcblx0XHRpZiAoIXRoaXMuc291cmNlIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cdFx0d2hpbGUgKHRoaXMucG9zaXRpb24gPCB0aGlzLnNvdXJjZS50ZXh0Lmxlbmd0aCAmJiAhdGhpcy5zb3VyY2UudGV4dC5zbGljZSh0aGlzLnBvc2l0aW9uKS50cmltKCkpIHRoaXMucG9zaXRpb24rKztcblx0XHRpZiAodGhpcy5wb3NpdGlvbiA+PSB0aGlzLnNvdXJjZS50ZXh0Lmxlbmd0aCkgeyBuZXcgTm90aWNlKFwi5pyX6K+75a6M5oiQXCIpOyB0aGlzLnN0b3AoKTsgcmV0dXJuOyB9XG5cdFx0dGhpcy5jaHVua0VuZCA9IHRoaXMuYm91bmRhcnkodGhpcy5zb3VyY2UudGV4dCwgdGhpcy5wb3NpdGlvbik7XG5cdFx0Y29uc3Qgc3Bva2VuID0gdGhpcy5zcGVlY2hUZXh0KHRoaXMuc291cmNlLnRleHQuc2xpY2UodGhpcy5wb3NpdGlvbiwgdGhpcy5jaHVua0VuZCkpO1xuXHRcdGlmICghc3Bva2VuKSB7IHRoaXMucG9zaXRpb24gPSB0aGlzLmNodW5rRW5kOyB0aGlzLnNwZWFrTmV4dCgpOyByZXR1cm47IH1cblx0XHR0aGlzLnNvdXJjZS5zY3JvbGxUbyh0aGlzLnBvc2l0aW9uKTtcblx0XHRjb25zdCB1dHRlcmFuY2UgPSBuZXcgU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlKHNwb2tlbik7XG5cdFx0dXR0ZXJhbmNlLmxhbmcgPSBcInpoLUNOXCI7IHV0dGVyYW5jZS5yYXRlID0gdGhpcy5yYXRlO1xuXHRcdGNvbnN0IHZvaWNlID0gc3BlZWNoU3ludGhlc2lzLmdldFZvaWNlcygpLmZpbmQoKHYpID0+IHYubmFtZSA9PT0gdGhpcy52b2ljZU5hbWUpOyBpZiAodm9pY2UpIHV0dGVyYW5jZS52b2ljZSA9IHZvaWNlO1xuXHRcdHV0dGVyYW5jZS5vbmVuZCA9ICgpID0+IHsgaWYgKHRoaXMudXR0ZXJhbmNlICE9PSB1dHRlcmFuY2UgfHwgdGhpcy5wYXVzZWQpIHJldHVybjsgdGhpcy5wb3NpdGlvbiA9IHRoaXMuY2h1bmtFbmQ7IHRoaXMudXR0ZXJhbmNlID0gbnVsbDsgdGhpcy5zcGVha05leHQoKTsgfTtcblx0XHR1dHRlcmFuY2Uub25lcnJvciA9ICgpID0+IHsgaWYgKCF0aGlzLnBhdXNlZCkgdGhpcy5zdG9wKCk7IH07XG5cdFx0dGhpcy51dHRlcmFuY2UgPSB1dHRlcmFuY2U7IHRoaXMucGxheUxhYmVsKCk7IHNwZWVjaFN5bnRoZXNpcy5zcGVhayh1dHRlcmFuY2UpO1xuXHR9XG5cblx0cHJpdmF0ZSBib3VuZGFyeSh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIpOiBudW1iZXIge1xuXHRcdGNvbnN0IG1heCA9IE1hdGgubWluKHRleHQubGVuZ3RoLCBzdGFydCArIDE4MCk7IGZvciAobGV0IGkgPSBzdGFydCArIDE7IGkgPCBtYXg7IGkrKykgaWYgKC9b44CC77yB77yf77ybLiE/O1xcbl0vLnRlc3QodGV4dFtpXSkpIHJldHVybiBpICsgMTsgcmV0dXJuIG1heDtcblx0fVxuXHRwcml2YXRlIHNwZWVjaFRleHQodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRyZXR1cm4gdGV4dC5yZXBsYWNlKC9cXHMrL2csIFwiIFwiKS5yZXBsYWNlKC9b77yMLF0vZywgXCLvvIzpgJflj7fvvIxcIikucmVwbGFjZSgvW+OAglxcLl0vZywgXCLjgILlj6Xlj7fjgIJcIikucmVwbGFjZSgvW++8gSFdL2csIFwi77yB5oSf5Y+55Y+377yBXCIpLnJlcGxhY2UoL1vvvJ8/XS9nLCBcIu+8n+mXruWPt++8n1wiKS5yZXBsYWNlKC9b77ybO10vZywgXCLvvJvliIblj7fvvJtcIikucmVwbGFjZSgvW++8mjpdL2csIFwi77ya5YaS5Y+377yaXCIpLnJlcGxhY2UoL1vjgIHjgJHjgJBdL2csIFwi77yM6aG/5Y+377yMXCIpLnRyaW0oKTtcblx0fVxuXHRwcml2YXRlIHByZXZpb3VzKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlcik6IG51bWJlciB7IGZvciAobGV0IGkgPSBNYXRoLm1heCgwLCBzdGFydCAtIDIpOyBpID4gMDsgaS0tKSBpZiAoL1vjgILvvIHvvJ/vvJsuIT87XFxuXS8udGVzdCh0ZXh0W2ldKSkgcmV0dXJuIGkgKyAxOyByZXR1cm4gMDsgfVxuXHRwcml2YXRlIHBhdXNlKCk6IHZvaWQgeyBpZiAoIXRoaXMudXR0ZXJhbmNlKSByZXR1cm47IHRoaXMucGF1c2VkID0gdHJ1ZTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLnV0dGVyYW5jZSA9IG51bGw7IHRoaXMucGxheUxhYmVsKCk7IG5ldyBOb3RpY2UoXCLmnJfor7vlt7LmmoLlgZxcIik7IH1cblx0cHJpdmF0ZSB0b2dnbGUoKTogdm9pZCB7IGlmICghdGhpcy5zb3VyY2UpIHJldHVybjsgaWYgKHRoaXMudXR0ZXJhbmNlKSB0aGlzLnBhdXNlKCk7IGVsc2UgeyB0aGlzLnBhdXNlZCA9IGZhbHNlOyB0aGlzLnNwZWFrTmV4dCgpOyB9IH1cblx0cHJpdmF0ZSBzZWVrKG9mZnNldDogbnVtYmVyKTogdm9pZCB7IGlmICghdGhpcy5zb3VyY2UpIHJldHVybjsgdGhpcy5wb3NpdGlvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuc291cmNlLnRleHQubGVuZ3RoLCBvZmZzZXQpKTsgdGhpcy5wYXVzZWQgPSBmYWxzZTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLnV0dGVyYW5jZSA9IG51bGw7IHRoaXMuc3BlYWtOZXh0KCk7IH1cblx0cHJpdmF0ZSBzZWVrU2Vjb25kcyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHsgdGhpcy5zZWVrKHRoaXMucG9zaXRpb24gKyBNYXRoLnJvdW5kKHNlY29uZHMgKiA1ICogdGhpcy5yYXRlKSk7IH1cblx0cHJpdmF0ZSBzdG9wKCk6IHZvaWQgeyB0aGlzLnBhdXNlZCA9IGZhbHNlOyBzcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7IHRoaXMudXR0ZXJhbmNlID0gbnVsbDsgdGhpcy5zb3VyY2UgPSBudWxsOyB0aGlzLnBsYXlMYWJlbCgpOyB9XG5cblx0cHJpdmF0ZSBlbnN1cmVDb250cm9scygpOiB2b2lkIHtcblx0XHRpZiAodGhpcy5jb250cm9scykgcmV0dXJuO1xuXHRcdGNvbnN0IHJvb3QgPSBkb2N1bWVudC5ib2R5LmNyZWF0ZURpdih7IGNsczogXCJkb3VibGUtY2xpY2stcmVhZGVyLWNvbnRyb2xzXCIgfSk7XG5cdFx0aWYgKHRoaXMudG9vbGJhclBvc2l0aW9uKSB0aGlzLmFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3QsIHRoaXMudG9vbGJhclBvc2l0aW9uKTtcblx0XHRjb25zdCBoYW5kbGUgPSByb290LmNyZWF0ZVNwYW4oeyB0ZXh0OiBcIuacl+ivuyAg4qC/XCIsIGNsczogXCJkb3VibGUtY2xpY2stcmVhZGVyLXRpdGxlXCIsIGF0dHI6IHsgdGl0bGU6IFwi5oyJ5L2P5bm25ouW5Yqo5a+86Iiq5qCPXCIgfSB9KTtcblx0XHRoYW5kbGUuYWRkRXZlbnRMaXN0ZW5lcihcInBvaW50ZXJkb3duXCIsIChldmVudCkgPT4gdGhpcy5iZWdpbkRyYWdnaW5nKGV2ZW50LCByb290KSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCLihrYgMTXnp5JcIiwgKCkgPT4gdGhpcy5zZWVrU2Vjb25kcygtMTUpKTtcblx0XHR0aGlzLmJ1dHRvbihyb290LCBcIuKAuSDlj6VcIiwgKCkgPT4gdGhpcy5zZWVrKHRoaXMucHJldmlvdXModGhpcy5zb3VyY2U/LnRleHQgPz8gXCJcIiwgdGhpcy5wb3NpdGlvbikpKTtcblx0XHRjb25zdCBwbGF5ID0gdGhpcy5idXR0b24ocm9vdCwgXCLmmoLlgZxcIiwgKCkgPT4gdGhpcy50b2dnbGUoKSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCLlj6Ug4oC6XCIsICgpID0+IHRoaXMuc2Vlayh0aGlzLmJvdW5kYXJ5KHRoaXMuc291cmNlPy50ZXh0ID8/IFwiXCIsIHRoaXMucG9zaXRpb24pKSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCIxNeenkiDihrdcIiwgKCkgPT4gdGhpcy5zZWVrU2Vjb25kcygxNSkpO1xuXHRcdGNvbnN0IHJhdGUgPSByb290LmNyZWF0ZUVsKFwic2VsZWN0XCIsIHsgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItcmF0ZVwiLCBhdHRyOiB7IFwiYXJpYS1sYWJlbFwiOiBcIuacl+ivu+WAjemAn1wiIH0gfSk7XG5cdFx0Zm9yIChjb25zdCB2YWx1ZSBvZiBbLjc1LCAxLCAxLjI1LCAxLjUsIDEuNzUsIDJdKSByYXRlLmNyZWF0ZUVsKFwib3B0aW9uXCIsIHsgdGV4dDogYCR7dmFsdWV9w5dgLCB2YWx1ZTogU3RyaW5nKHZhbHVlKSB9KTtcblx0XHRyYXRlLnZhbHVlID0gU3RyaW5nKHRoaXMucmF0ZSk7IHJhdGUub25jaGFuZ2UgPSAoKSA9PiB7IHRoaXMucmF0ZSA9IE51bWJlcihyYXRlLnZhbHVlKTsgaWYgKHRoaXMuc291cmNlKSB0aGlzLnNlZWsodGhpcy5wb3NpdGlvbik7IH07XG5cdFx0Y29uc3Qgdm9pY2UgPSByb290LmNyZWF0ZUVsKFwic2VsZWN0XCIsIHsgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItdm9pY2VcIiwgYXR0cjogeyBcImFyaWEtbGFiZWxcIjogXCLmnJfor7vpn7PoibJcIiB9IH0pO1xuXHRcdHZvaWNlLm9uY2hhbmdlID0gKCkgPT4geyB0aGlzLnZvaWNlTmFtZSA9IHZvaWNlLnZhbHVlOyBpZiAodGhpcy5zb3VyY2UpIHRoaXMuc2Vlayh0aGlzLnBvc2l0aW9uKTsgfTtcblx0XHR0aGlzLmJ1dHRvbihyb290LCBcIuWBnOatolwiLCAoKSA9PiB0aGlzLnN0b3AoKSk7XG5cdFx0Y29uc3QgY29sbGFwc2UgPSB0aGlzLmJ1dHRvbihyb290LCBcIsOXXCIsICgpID0+IHRoaXMuc2V0Q29sbGFwc2VkKHRydWUpKTtcblx0XHRjb2xsYXBzZS5hZGRDbGFzcyhcImRvdWJsZS1jbGljay1yZWFkZXItY29sbGFwc2VcIik7XG5cdFx0Y29uc3QgYmFsbCA9IHJvb3QuY3JlYXRlRWwoXCJidXR0b25cIiwgeyB0ZXh0OiBcIvCflIpcIiwgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItYmFsbFwiLCBhdHRyOiB7IHRpdGxlOiBcIuWxleW8gOacl+ivu+WvvOiIquagj1wiLCBcImFyaWEtbGFiZWxcIjogXCLlsZXlvIDmnJfor7vlr7zoiKrmoI9cIiB9IH0pO1xuXHRcdGJhbGwub25jbGljayA9ICgpID0+IHRoaXMuc2V0Q29sbGFwc2VkKGZhbHNlKTtcblx0XHR0aGlzLmNvbnRyb2xzID0geyByb290LCB2b2ljZSwgcGxheSwgYmFsbCwgY29sbGFwc2UgfTsgdGhpcy5wb3B1bGF0ZVZvaWNlcygpO1xuXHR9XG5cdHByaXZhdGUgYmVnaW5EcmFnZ2luZyhldmVudDogUG9pbnRlckV2ZW50LCByb290OiBIVE1MRWxlbWVudCk6IHZvaWQge1xuXHRcdGlmIChldmVudC5idXR0b24gIT09IDApIHJldHVybjtcblx0XHRjb25zdCByZWN0ID0gcm9vdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblx0XHR0aGlzLmRyYWdnaW5nID0geyBwb2ludGVySWQ6IGV2ZW50LnBvaW50ZXJJZCwgb2Zmc2V0WDogZXZlbnQuY2xpZW50WCAtIHJlY3QubGVmdCwgb2Zmc2V0WTogZXZlbnQuY2xpZW50WSAtIHJlY3QudG9wIH07XG5cdFx0ZXZlbnQucHJldmVudERlZmF1bHQoKTtcblx0fVxuXHRwcml2YXRlIG1vdmVUb29sYmFyKGV2ZW50OiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcblx0XHRpZiAoIXRoaXMuZHJhZ2dpbmcgfHwgZXZlbnQucG9pbnRlcklkICE9PSB0aGlzLmRyYWdnaW5nLnBvaW50ZXJJZCB8fCAhdGhpcy5jb250cm9scykgcmV0dXJuO1xuXHRcdGNvbnN0IHJvb3QgPSB0aGlzLmNvbnRyb2xzLnJvb3Q7XG5cdFx0Y29uc3QgbGVmdCA9IE1hdGgubWF4KDgsIE1hdGgubWluKHdpbmRvdy5pbm5lcldpZHRoIC0gcm9vdC5vZmZzZXRXaWR0aCAtIDgsIGV2ZW50LmNsaWVudFggLSB0aGlzLmRyYWdnaW5nLm9mZnNldFgpKTtcblx0XHRjb25zdCB0b3AgPSBNYXRoLm1heCg4LCBNYXRoLm1pbih3aW5kb3cuaW5uZXJIZWlnaHQgLSByb290Lm9mZnNldEhlaWdodCAtIDgsIGV2ZW50LmNsaWVudFkgLSB0aGlzLmRyYWdnaW5nLm9mZnNldFkpKTtcblx0XHR0aGlzLmFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3QsIHsgbGVmdCwgdG9wIH0pO1xuXHR9XG5cdHByaXZhdGUgZmluaXNoRHJhZ2dpbmcoZXZlbnQ6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuXHRcdGlmICghdGhpcy5kcmFnZ2luZyB8fCBldmVudC5wb2ludGVySWQgIT09IHRoaXMuZHJhZ2dpbmcucG9pbnRlcklkIHx8ICF0aGlzLmNvbnRyb2xzKSByZXR1cm47XG5cdFx0dGhpcy5kcmFnZ2luZyA9IG51bGw7XG5cdFx0Y29uc3QgcmVjdCA9IHRoaXMuY29udHJvbHMucm9vdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblx0XHR0aGlzLnRvb2xiYXJQb3NpdGlvbiA9IHsgbGVmdDogcmVjdC5sZWZ0LCB0b3A6IHJlY3QudG9wIH07XG5cdFx0dm9pZCB0aGlzLnNhdmVEYXRhKHsgdG9vbGJhclBvc2l0aW9uOiB0aGlzLnRvb2xiYXJQb3NpdGlvbiB9KTtcblx0fVxuXHRwcml2YXRlIGFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3Q6IEhUTUxFbGVtZW50LCBwb3NpdGlvbjogRXhjbHVkZTxUb29sYmFyUG9zaXRpb24sIG51bGw+KTogdm9pZCB7XG5cdFx0cm9vdC5zZXRDc3NQcm9wcyh7XG5cdFx0XHRsZWZ0OiBgJHtwb3NpdGlvbi5sZWZ0fXB4YCxcblx0XHRcdHRvcDogYCR7cG9zaXRpb24udG9wfXB4YCxcblx0XHRcdGJvdHRvbTogXCJhdXRvXCIsXG5cdFx0XHR0cmFuc2Zvcm06IFwibm9uZVwiLFxuXHRcdH0pO1xuXHR9XG5cdHByaXZhdGUgc2V0Q29sbGFwc2VkKGNvbGxhcHNlZDogYm9vbGVhbik6IHZvaWQge1xuXHRcdGlmICghdGhpcy5jb250cm9scykgcmV0dXJuO1xuXHRcdHRoaXMuY29udHJvbHMucm9vdC50b2dnbGVDbGFzcyhcImlzLWNvbGxhcHNlZFwiLCBjb2xsYXBzZWQpO1xuXHR9XG5cdHByaXZhdGUgYnV0dG9uKHJvb3Q6IEhUTUxFbGVtZW50LCB0ZXh0OiBzdHJpbmcsIGNhbGxiYWNrOiAoKSA9PiB2b2lkKTogSFRNTEJ1dHRvbkVsZW1lbnQgeyBjb25zdCBiID0gcm9vdC5jcmVhdGVFbChcImJ1dHRvblwiLCB7IHRleHQsIGNsczogXCJkb3VibGUtY2xpY2stcmVhZGVyLWJ1dHRvblwiIH0pOyBiLm9uY2xpY2sgPSBjYWxsYmFjazsgcmV0dXJuIGI7IH1cblx0cHJpdmF0ZSBwb3B1bGF0ZVZvaWNlcygpOiB2b2lkIHtcblx0XHRjb25zdCBzZWxlY3QgPSB0aGlzLmNvbnRyb2xzPy52b2ljZTsgaWYgKCFzZWxlY3QpIHJldHVybjsgY29uc3Qgdm9pY2VzID0gc3BlZWNoU3ludGhlc2lzLmdldFZvaWNlcygpOyBzZWxlY3QuZW1wdHkoKTtcblx0XHR0aGlzLnZvaWNlU2lnbmF0dXJlID0gdm9pY2VzLm1hcCgodm9pY2UpID0+IGAke3ZvaWNlLm5hbWV9fCR7dm9pY2UubGFuZ31gKS5qb2luKFwiO1wiKTtcblx0XHRmb3IgKGNvbnN0IHZvaWNlIG9mIHZvaWNlcykgc2VsZWN0LmNyZWF0ZUVsKFwib3B0aW9uXCIsIHsgdGV4dDogYCR7dm9pY2UubmFtZX0gKCR7dm9pY2UubGFuZ30pYCwgdmFsdWU6IHZvaWNlLm5hbWUgfSk7XG5cdFx0aWYgKCF0aGlzLnZvaWNlTmFtZSB8fCAhdm9pY2VzLnNvbWUoKHYpID0+IHYubmFtZSA9PT0gdGhpcy52b2ljZU5hbWUpKSB0aGlzLnZvaWNlTmFtZSA9IHZvaWNlcy5maW5kKCh2KSA9PiB2Lmxhbmcuc3RhcnRzV2l0aChcInpoXCIpKT8ubmFtZSA/PyB2b2ljZXNbMF0/Lm5hbWUgPz8gXCJcIjtcblx0XHRzZWxlY3QudmFsdWUgPSB0aGlzLnZvaWNlTmFtZTtcblx0fVxuXHRwcml2YXRlIHBsYXlMYWJlbCgpOiB2b2lkIHsgaWYgKHRoaXMuY29udHJvbHMpIHRoaXMuY29udHJvbHMucGxheS50ZXh0Q29udGVudCA9IHRoaXMucGF1c2VkID8gXCLnu6fnu61cIiA6IFwi5pqC5YGcXCI7IH1cbn1cbiJdfQ==        this.source.scrollTo(this.position);
        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.lang = "zh-CN";
        utterance.rate = this.rate;
        const voice = speechSynthesis.getVoices().find((v) => v.name === this.voiceName);
        if (voice)
            utterance.voice = voice;
        utterance.onend = () => { if (this.utterance !== utterance || this.paused)
            return; this.position = this.chunkEnd; this.utterance = null; this.speakNext(); };
        utterance.onerror = () => { if (!this.paused)
            this.stop(); };
        this.utterance = utterance;
        this.playLabel();
        speechSynthesis.speak(utterance);
    }
    boundary(text, start) {
        const max = Math.min(text.length, start + 180);
        for (let i = start + 1; i < max; i++)
            if (/[。！？；.!?;\n]/.test(text[i]))
                return i + 1;
        return max;
    }
    speechText(text) {
        return text.replace(/\s+/g, " ").replace(/[，,]/g, "，逗号，").replace(/[。\.]/g, "。句号。").replace(/[！!]/g, "！感叹号！").replace(/[？?]/g, "？问号？").replace(/[；;]/g, "；分号；").replace(/[：:]/g, "：冒号：").replace(/[、】【]/g, "，顿号，").trim();
    }
    previous(text, start) { for (let i = Math.max(0, start - 2); i > 0; i--)
        if (/[。！？；.!?;\n]/.test(text[i]))
            return i + 1; return 0; }
    pause() { if (!this.utterance)
        return; this.paused = true; speechSynthesis.cancel(); this.utterance = null; this.playLabel(); new obsidian_1.Notice("朗读已暂停"); }
    toggle() { if (!this.source)
        return; if (this.utterance)
        this.pause();
    else {
        this.paused = false;
        this.speakNext();
    } }
    seek(offset) { if (!this.source)
        return; this.position = Math.max(0, Math.min(this.source.text.length, offset)); this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.speakNext(); }
    seekSeconds(seconds) { this.seek(this.position + Math.round(seconds * 5 * this.rate)); }
    stop() { this.paused = false; speechSynthesis.cancel(); this.utterance = null; this.source = null; this.playLabel(); }
    ensureControls() {
        if (this.controls)
            return;
        const root = document.body.createDiv({ cls: "double-click-reader-controls" });
        if (this.toolbarPosition)
            this.applyToolbarPosition(root, this.toolbarPosition);
        const handle = root.createSpan({ text: "朗读  ⠿", cls: "double-click-reader-title", attr: { title: "按住并拖动导航栏" } });
        handle.addEventListener("pointerdown", (event) => this.beginDragging(event, root));
        this.button(root, "↶ 15秒", () => this.seekSeconds(-15));
        this.button(root, "‹ 句", () => this.seek(this.previous(this.source?.text ?? "", this.position)));
        const play = this.button(root, "暂停", () => this.toggle());
        this.button(root, "句 ›", () => this.seek(this.boundary(this.source?.text ?? "", this.position)));
        this.button(root, "15秒 ↷", () => this.seekSeconds(15));
        const rate = root.createEl("select", { cls: "double-click-reader-rate", attr: { "aria-label": "朗读倍速" } });
        for (const value of [.75, 1, 1.25, 1.5, 1.75, 2])
            rate.createEl("option", { text: `${value}×`, value: String(value) });
        rate.value = String(this.rate);
        rate.onchange = () => { this.rate = Number(rate.value); if (this.source)
            this.seek(this.position); };
        const voice = root.createEl("select", { cls: "double-click-reader-voice", attr: { "aria-label": "朗读音色" } });
        voice.onchange = () => { this.voiceName = voice.value; if (this.source)
            this.seek(this.position); };
        this.button(root, "停止", () => this.stop());
        const collapse = this.button(root, "×", () => this.setCollapsed(true));
        collapse.addClass("double-click-reader-collapse");
        const ball = root.createEl("button", { text: "🔊", cls: "double-click-reader-ball", attr: { title: "展开朗读导航栏", "aria-label": "展开朗读导航栏" } });
        ball.onclick = () => this.setCollapsed(false);
        this.controls = { root, voice, play, ball, collapse };
        this.populateVoices();
    }
    beginDragging(event, root) {
        if (event.button !== 0)
            return;
        const rect = root.getBoundingClientRect();
        this.dragging = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
        event.preventDefault();
    }
    moveToolbar(event) {
        if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls)
            return;
        const root = this.controls.root;
        const left = Math.max(8, Math.min(window.innerWidth - root.offsetWidth - 8, event.clientX - this.dragging.offsetX));
        const top = Math.max(8, Math.min(window.innerHeight - root.offsetHeight - 8, event.clientY - this.dragging.offsetY));
        this.applyToolbarPosition(root, { left, top });
    }
    finishDragging(event) {
        if (!this.dragging || event.pointerId !== this.dragging.pointerId || !this.controls)
            return;
        this.dragging = null;
        const rect = this.controls.root.getBoundingClientRect();
        this.toolbarPosition = { left: rect.left, top: rect.top };
        void this.saveData({ toolbarPosition: this.toolbarPosition });
    }
    applyToolbarPosition(root, position) {
        root.style.left = `${position.left}px`;
        root.style.top = `${position.top}px`;
        root.style.bottom = "auto";
        root.style.transform = "none";
    }
    setCollapsed(collapsed) {
        if (!this.controls)
            return;
        this.controls.root.toggleClass("is-collapsed", collapsed);
    }
    button(root, text, callback) { const b = root.createEl("button", { text, cls: "double-click-reader-button" }); b.onclick = callback; return b; }
    populateVoices() {
        const select = this.controls?.voice;
        if (!select)
            return;
        const voices = speechSynthesis.getVoices();
        select.empty();
        this.voiceSignature = voices.map((voice) => `${voice.name}|${voice.lang}`).join(";");
        for (const voice of voices)
            select.createEl("option", { text: `${voice.name} (${voice.lang})`, value: voice.name });
        if (!this.voiceName || !voices.some((v) => v.name === this.voiceName))
            this.voiceName = voices.find((v) => v.lang.startsWith("zh"))?.name ?? voices[0]?.name ?? "";
        select.value = this.voiceName;
    }
    playLabel() { if (this.controls)
        this.controls.play.textContent = this.paused ? "继续" : "暂停"; }
}
exports.default = DoubleClickReader;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWFpbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL21haW4udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBd0Q7QUFNeEQsTUFBcUIsaUJBQWtCLFNBQVEsaUJBQU07SUFBckQ7O1FBQ1MsY0FBUyxHQUFvQyxJQUFJLENBQUM7UUFDbEQsV0FBTSxHQUFrQixJQUFJLENBQUM7UUFDN0IsYUFBUSxHQUFHLENBQUMsQ0FBQztRQUNiLGFBQVEsR0FBRyxDQUFDLENBQUM7UUFDYixXQUFNLEdBQUcsS0FBSyxDQUFDO1FBQ2YsU0FBSSxHQUFHLENBQUMsQ0FBQztRQUNULGNBQVMsR0FBRyxFQUFFLENBQUM7UUFDZixtQkFBYyxHQUFHLEVBQUUsQ0FBQztRQUNwQixhQUFRLEdBQW9CLElBQUksQ0FBQztRQUNqQyxvQkFBZSxHQUFvQixJQUFJLENBQUM7UUFDeEMsYUFBUSxHQUFtRSxJQUFJLENBQUM7UUFxQmhGLG9CQUFlLEdBQUcsR0FBUyxFQUFFLENBQUMsSUFBSSxDQUFDLGNBQWMsRUFBRSxDQUFDO0lBd0k3RCxDQUFDO0lBM0pBLEtBQUssQ0FBQyxNQUFNO1FBQ1gsTUFBTSxLQUFLLEdBQUcsTUFBTSxJQUFJLENBQUMsUUFBUSxFQUFrRCxDQUFDO1FBQ3BGLElBQUksQ0FBQyxlQUFlLEdBQUcsS0FBSyxFQUFFLGVBQWUsSUFBSSxJQUFJLENBQUM7UUFDdEQsSUFBSSxDQUFDLGNBQWMsRUFBRSxDQUFDO1FBQ3RCLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxRQUFRLEVBQUUsVUFBVSxFQUFFLENBQUMsS0FBaUIsRUFBRSxFQUFFO1lBQ2pFLElBQUksQ0FBQyxDQUFDLEtBQUssQ0FBQyxNQUFNLFlBQVksV0FBVyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQywrQ0FBK0MsQ0FBQztnQkFBRSxPQUFPO1lBQzdILElBQUksSUFBSSxDQUFDLFNBQVMsSUFBSSxlQUFlLENBQUMsUUFBUSxFQUFFLENBQUM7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QUFJLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLElBQUksaUJBQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDMUosTUFBTSxLQUFXLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTTtRQUFFLE9BQU8sQ0FBQyxJQUFJLElBQUksQ0FBQyxTQUFTO1FBQUUsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1NBQU0sQ0FBQztRQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDO1FBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO0lBQUMsQ0FBQyxDQUFDLENBQUM7SUFDOUgsSUFBSSxDQUFDLE1BQWMsSUFBVSxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU07UUFBRSxPQUFPLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxLQUFLLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDeE4sV0FBVyxDQUFDLE9BQWUsSUFBVSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLEdBQUcsQ0FBQyxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUN0RyxJQUFJLEtBQVcsSUFBSSxDQUFDLE1BQU0sR0FBRyxLQUFLLENBQUMsQ0FBQyxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUU1SCxjQUFjO1FBQ3JCLElBQUksSUFBSSxDQUFDLFFBQVE7WUFBRSxPQUFPO1FBQzFCLE1BQU0sSUFBSSxHQUFHLFFBQVEsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUUsR0FBRyxFQUFFLDhCQUE4QixFQUFFLENBQUMsQ0FBQztRQUM5RSxJQUFJLElBQUksQ0FBQyxlQUFlO1lBQUUsSUFBSSxDQUFDLG9CQUFvQixDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUM7UUFDaEYsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLDJCQUEyQixFQUFFLElBQUksRUFBRSxFQUFFLEtBQUssRUFBRSxVQUFVLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDakgsTUFBTSxDQUFDLGdCQUFnQixDQUFDLGFBQWEsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQztRQUNuRixJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDeEQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLElBQUksSUFBSSxFQUFFLEVBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNqRyxNQUFNLElBQUksR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDLENBQUM7UUFDMUQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLElBQUksSUFBSSxFQUFFLEVBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNqRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ3ZELE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsUUFBUSxFQUFFLEVBQUUsR0FBRyxFQUFFLDBCQUEwQixFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxNQUFNLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDMUcsS0FBSyxNQUFNLEtBQUssSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxRQUFRLEVBQUUsRUFBRSxJQUFJLEVBQUUsR0FBRyxLQUFLLEdBQUcsRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN2SCxJQUFJLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFBQyxJQUFJLENBQUMsUUFBUSxHQUFHLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQyxJQUFJLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDLE1BQU07WUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNySSxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLFFBQVEsRUFBRSxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsRUFBRSxJQUFJLEVBQUUsRUFBRSxZQUFZLEVBQUUsTUFBTSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQzVHLEtBQUssQ0FBQyxRQUFRLEdBQUcsR0FBRyxFQUFFLEdBQUcsSUFBSSxDQUFDLFNBQVMsR0FBRyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsSUFBSSxJQUFJLENBQUMsTUFBTTtZQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3BHLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUMzQyxNQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ3ZFLFFBQVEsQ0FBQyxRQUFRLENBQUMsOEJBQThCLENBQUMsQ0FBQztRQUNsRCxNQUFNLElBQUksR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLDBCQUEwQixFQUFFLElBQUksRUFBRSxFQUFFLEtBQUssRUFBRSxTQUFTLEVBQUUsWUFBWSxFQUFFLFNBQVMsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUMzSSxJQUFJLENBQUMsT0FBTyxHQUFHLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDOUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQztRQUFDLElBQUksQ0FBQyxjQUFjLEVBQUUsQ0FBQztJQUM5RSxDQUFDO0lBQ08sYUFBYSxDQUFDLEtBQW1CLEVBQUUsSUFBaUI7UUFDM0QsSUFBSSxLQUFLLENBQUMsTUFBTSxLQUFLLENBQUM7WUFBRSxPQUFPO1FBQy9CLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxxQkFBcUIsRUFBRSxDQUFDO1FBQzFDLElBQUksQ0FBQyxRQUFRLEdBQUcsRUFBRSxTQUFTLEVBQUUsS0FBSyxDQUFDLFNBQVMsRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRyxJQUFJLENBQUMsSUFBSSxFQUFFLE9BQU8sRUFBRSxLQUFLLENBQUMsT0FBTyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztRQUN0SCxLQUFLLENBQUMsY0FBYyxFQUFFLENBQUM7SUFDeEIsQ0FBQztJQUNPLFdBQVcsQ0FBQyxLQUFtQjtRQUN0QyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsSUFBSSxLQUFLLENBQUMsU0FBUyxLQUFLLElBQUksQ0FBQyxRQUFRLENBQUMsU0FBUyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVE7WUFBRSxPQUFPO1FBQzVGLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDO1FBQ2hDLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDLFVBQVUsR0FBRyxJQUFJLENBQUMsV0FBVyxHQUFHLENBQUMsRUFBRSxLQUFLLENBQUMsT0FBTyxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUNwSCxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxXQUFXLEdBQUcsSUFBSSxDQUFDLFlBQVksR0FBRyxDQUFDLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7UUFDckgsSUFBSSxDQUFDLG9CQUFvQixDQUFDLElBQUksRUFBRSxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0lBQ2hELENBQUM7SUFDTyxjQUFjLENBQUMsS0FBbUI7UUFDekMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLElBQUksS0FBSyxDQUFDLFNBQVMsS0FBSyxJQUFJLENBQUMsUUFBUSxDQUFDLFNBQVMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRO1lBQUUsT0FBTztRQUM1RixJQUFJLENBQUMsUUFBUSxHQUFHLElBQUksQ0FBQztRQUNyQixNQUFNLElBQUksR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsRUFBRSxDQUFDO1FBQ3hELElBQUksQ0FBQyxlQUFlLEdBQUcsRUFBRSxJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUksRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO1FBQzFELEtBQUssSUFBSSxDQUFDLFFBQVEsQ0FBQyxFQUFFLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZSxFQUFFLENBQUMsQ0FBQztJQUMvRCxDQUFDO0lBQ08sb0JBQW9CLENBQUMsSUFBaUIsRUFBRSxRQUF3QztRQUN2RixJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksR0FBRyxHQUFHLFFBQVEsQ0FBQyxJQUFJLElBQUksQ0FBQztRQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxHQUFHLEdBQUcsUUFBUSxDQUFDLEdBQUcsSUFBSSxDQUFDO1FBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFNLEdBQUcsTUFBTSxDQUFDO1FBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxTQUFTLEdBQUcsTUFBTSxDQUFDO0lBQ3pJLENBQUM7SUFDTyxZQUFZLENBQUMsU0FBa0I7UUFDdEMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRO1lBQUUsT0FBTztRQUMzQixJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsY0FBYyxFQUFFLFNBQVMsQ0FBQyxDQUFDO0lBQzNELENBQUM7SUFDTyxNQUFNLENBQUMsSUFBaUIsRUFBRSxJQUFZLEVBQUUsUUFBb0IsSUFBdUIsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLFFBQVEsQ0FBQyxRQUFRLEVBQUUsRUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLDRCQUE0QixFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLEdBQUcsUUFBUSxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ3BNLGNBQWM7UUFDckIsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLFFBQVEsRUFBRSxLQUFLLENBQUM7UUFBQyxJQUFJLENBQUMsTUFBTTtZQUFFLE9BQU87UUFBQyxNQUFNLE1BQU0sR0FBRyxlQUFlLENBQUMsU0FBUyxFQUFFLENBQUM7UUFBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDckgsSUFBSSxDQUFDLGNBQWMsR0FBRyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxHQUFHLEtBQUssQ0FBQyxJQUFJLElBQUksS0FBSyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3JGLEtBQUssTUFBTSxLQUFLLElBQUksTUFBTTtZQUFFLE1BQU0sQ0FBQyxRQUFRLENBQUMsUUFBUSxFQUFFLEVBQUUsSUFBSSxFQUFFLEdBQUcsS0FBSyxDQUFDLElBQUksS0FBSyxLQUFLLENBQUMsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1FBQ3BILElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksS0FBSyxJQUFJLENBQUMsU0FBUyxDQUFDO1lBQUUsSUFBSSxDQUFDLFNBQVMsR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxFQUFFLElBQUksSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxJQUFJLEVBQUUsQ0FBQztRQUNuSyxNQUFNLENBQUMsS0FBSyxHQUFHLElBQUksQ0FBQyxTQUFTLENBQUM7SUFDL0IsQ0FBQztJQUNPLFNBQVMsS0FBVyxJQUFJLElBQUksQ0FBQyxRQUFRO1FBQUUsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsV0FBVyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztDQUM1RztBQXhLRCxvQ0F3S0MiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBNYXJrZG93blZpZXcsIE5vdGljZSwgUGx1Z2luIH0gZnJvbSBcIm9ic2lkaWFuXCI7XG5cbnR5cGUgU291cmNlID0geyB0ZXh0OiBzdHJpbmc7IHN0YXJ0OiBudW1iZXI7IHNjcm9sbFRvOiAob2Zmc2V0OiBudW1iZXIpID0+IHZvaWQgfTtcbnR5cGUgQ29udHJvbHMgPSB7IHJvb3Q6IEhUTUxFbGVtZW50OyB2b2ljZTogSFRNTFNlbGVjdEVsZW1lbnQ7IHBsYXk6IEhUTUxCdXR0b25FbGVtZW50OyBiYWxsOiBIVE1MQnV0dG9uRWxlbWVudDsgY29sbGFwc2U6IEhUTUxCdXR0b25FbGVtZW50IH07XG50eXBlIFRvb2xiYXJQb3NpdGlvbiA9IHsgbGVmdDogbnVtYmVyOyB0b3A6IG51bWJlciB9IHwgbnVsbDtcblxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgRG91YmxlQ2xpY2tSZWFkZXIgZXh0ZW5kcyBQbHVnaW4ge1xuXHRwcml2YXRlIHV0dGVyYW5jZTogU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlIHwgbnVsbCA9IG51bGw7XG5cdHByaXZhdGUgc291cmNlOiBTb3VyY2UgfCBudWxsID0gbnVsbDtcblx0cHJpdmF0ZSBwb3NpdGlvbiA9IDA7XG5cdHByaXZhdGUgY2h1bmtFbmQgPSAwO1xuXHRwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXHRwcml2YXRlIHJhdGUgPSAxO1xuXHRwcml2YXRlIHZvaWNlTmFtZSA9IFwiXCI7XG5cdHByaXZhdGUgdm9pY2VTaWduYXR1cmUgPSBcIlwiO1xuXHRwcml2YXRlIGNvbnRyb2xzOiBDb250cm9scyB8IG51bGwgPSBudWxsO1xuXHRwcml2YXRlIHRvb2xiYXJQb3NpdGlvbjogVG9vbGJhclBvc2l0aW9uID0gbnVsbDtcblx0cHJpdmF0ZSBkcmFnZ2luZzogeyBwb2ludGVySWQ6IG51bWJlcjsgb2Zmc2V0WDogbnVtYmVyOyBvZmZzZXRZOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG5cdGFzeW5jIG9ubG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBzYXZlZCA9IGF3YWl0IHRoaXMubG9hZERhdGEoKSBhcyB7IHRvb2xiYXJQb3NpdGlvbj86IFRvb2xiYXJQb3NpdGlvbiB9IHwgbnVsbDtcblx0XHR0aGlzLnRvb2xiYXJQb3NpdGlvbiA9IHNhdmVkPy50b29sYmFyUG9zaXRpb24gPz8gbnVsbDtcblx0XHR0aGlzLmVuc3VyZUNvbnRyb2xzKCk7XG5cdFx0dGhpcy5yZWdpc3RlckRvbUV2ZW50KGRvY3VtZW50LCBcImRibGNsaWNrXCIsIChldmVudDogTW91c2VFdmVudCkgPT4ge1xuXHRcdFx0aWYgKCEoZXZlbnQudGFyZ2V0IGluc3RhbmNlb2YgSFRNTEVsZW1lbnQpIHx8ICFldmVudC50YXJnZXQuY2xvc2VzdChcIi5tYXJrZG93bi1yZWFkaW5nLXZpZXcsIC5tYXJrZG93bi1zb3VyY2Utdmlld1wiKSkgcmV0dXJuO1xuXHRcdFx0aWYgKHRoaXMudXR0ZXJhbmNlIHx8IHNwZWVjaFN5bnRoZXNpcy5zcGVha2luZykgeyB0aGlzLnBhdXNlKCk7IHJldHVybjsgfVxuXHRcdFx0d2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5zdGFydChldmVudCksIDApO1xuXHRcdH0sIHRydWUpO1xuXHRcdHNwZWVjaFN5bnRoZXNpcy5hZGRFdmVudExpc3RlbmVyKFwidm9pY2VzY2hhbmdlZFwiLCB0aGlzLm9uVm9pY2VzQ2hhbmdlZCk7XG5cdFx0dGhpcy5yZWdpc3RlckludGVydmFsKHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG5cdFx0XHRjb25zdCBzaWduYXR1cmUgPSBzcGVlY2hTeW50aGVzaXMuZ2V0Vm9pY2VzKCkubWFwKCh2b2ljZSkgPT4gYCR7dm9pY2UubmFtZX18JHt2b2ljZS5sYW5nfWApLmpvaW4oXCI7XCIpO1xuXHRcdFx0aWYgKHNpZ25hdHVyZSAhPT0gdGhpcy52b2ljZVNpZ25hdHVyZSkgdGhpcy5wb3B1bGF0ZVZvaWNlcygpO1xuXHRcdH0sIDUwMDApKTtcblx0XHR0aGlzLnJlZ2lzdGVyRG9tRXZlbnQoZG9jdW1lbnQsIFwicG9pbnRlcm1vdmVcIiwgKGV2ZW50OiBQb2ludGVyRXZlbnQpID0+IHRoaXMubW92ZVRvb2xiYXIoZXZlbnQpKTtcblx0XHR0aGlzLnJlZ2lzdGVyRG9tRXZlbnQoZG9jdW1lbnQsIFwicG9pbnRlcnVwXCIsIChldmVudDogUG9pbnRlckV2ZW50KSA9PiB0aGlzLmZpbmlzaERyYWdnaW5nKGV2ZW50KSk7XG5cdFx0dGhpcy5hZGRDb21tYW5kKHsgaWQ6IFwic3RvcC1yZWFkaW5nXCIsIG5hbWU6IFwiU3RvcCBkb3VibGUtY2xpY2sgcmVhZGVyXCIsIGNhbGxiYWNrOiAoKSA9PiB0aGlzLnN0b3AoKSB9KTtcblx0fVxuXHRvbnVubG9hZCgpOiB2b2lkIHsgc3BlZWNoU3ludGhlc2lzLnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJ2b2ljZXNjaGFuZ2VkXCIsIHRoaXMub25Wb2ljZXNDaGFuZ2VkKTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLmNvbnRyb2xzPy5yb290LnJlbW92ZSgpOyB0aGlzLmNvbnRyb2xzID0gbnVsbDsgfVxuXHRwcml2YXRlIG9uVm9pY2VzQ2hhbmdlZCA9ICgpOiB2b2lkID0+IHRoaXMucG9wdWxhdGVWb2ljZXMoKTtcblxuXHRwcml2YXRlIHN0YXJ0KGV2ZW50OiBNb3VzZUV2ZW50KTogdm9pZCB7XG5cdFx0Y29uc3QgdGFyZ2V0ID0gZXZlbnQudGFyZ2V0IGFzIEhUTUxFbGVtZW50O1xuXHRcdGNvbnN0IHZpZXcgPSB0aGlzLmFwcC53b3Jrc3BhY2UuZ2V0QWN0aXZlVmlld09mVHlwZShNYXJrZG93blZpZXcpO1xuXHRcdGlmICh0YXJnZXQuY2xvc2VzdChcIi5tYXJrZG93bi1zb3VyY2Utdmlld1wiKSAmJiB2aWV3Py5lZGl0b3IpIHtcblx0XHRcdGNvbnN0IGVkaXRvciA9IHZpZXcuZWRpdG9yLCBjdXJzb3IgPSBlZGl0b3IuZ2V0Q3Vyc29yKFwiZnJvbVwiKSwgdmFsdWUgPSBlZGl0b3IuZ2V0VmFsdWUoKTtcblx0XHRcdGNvbnN0IHN0YXJ0ID0gdmFsdWUuc3BsaXQoXCJcXG5cIikuc2xpY2UoMCwgY3Vyc29yLmxpbmUpLnJlZHVjZSgobiwgbGluZSkgPT4gbiArIGxpbmUubGVuZ3RoICsgMSwgMCkgKyBjdXJzb3IuY2g7XG5cdFx0XHR0aGlzLnNvdXJjZSA9IHsgdGV4dDogdmFsdWUsIHN0YXJ0LCBzY3JvbGxUbzogKG9mZnNldCkgPT4ge1xuXHRcdFx0XHRjb25zdCBwYXJ0cyA9IGVkaXRvci5nZXRWYWx1ZSgpLnNsaWNlKDAsIG9mZnNldCkuc3BsaXQoXCJcXG5cIiksIHBvaW50ID0geyBsaW5lOiBwYXJ0cy5sZW5ndGggLSAxLCBjaDogcGFydHMuYXQoLTEpIS5sZW5ndGggfTtcblx0XHRcdFx0ZWRpdG9yLnNjcm9sbEludG9WaWV3KHsgZnJvbTogcG9pbnQsIHRvOiBwb2ludCB9LCB0cnVlKTtcblx0XHRcdH0gfTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3Qgcm9vdCA9IHRhcmdldC5jbG9zZXN0KFwiLm1hcmtkb3duLXByZXZpZXctdmlld1wiKTtcblx0XHRcdGlmICghcm9vdCkgcmV0dXJuO1xuXHRcdFx0Y29uc3Qgbm9kZXMgPSB0aGlzLnRleHROb2Rlcyhyb290KSwgdGV4dCA9IG5vZGVzLm1hcCgobikgPT4gbi5ub2RlVmFsdWUgPz8gXCJcIikuam9pbihcIlwiKTtcblx0XHRcdGNvbnN0IHJhbmdlID0gKGRvY3VtZW50IGFzIERvY3VtZW50ICYgeyBjYXJldFJhbmdlRnJvbVBvaW50PzogKHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiBSYW5nZSB8IG51bGwgfSkuY2FyZXRSYW5nZUZyb21Qb2ludD8uKGV2ZW50LmNsaWVudFgsIGV2ZW50LmNsaWVudFkpO1xuXHRcdFx0bGV0IHN0YXJ0ID0gMDtcblx0XHRcdGZvciAoY29uc3Qgbm9kZSBvZiBub2RlcykgeyBpZiAobm9kZSA9PT0gcmFuZ2U/LnN0YXJ0Q29udGFpbmVyKSB7IHN0YXJ0ICs9IChub2RlLm5vZGVWYWx1ZSA/PyBcIlwiKS5zbGljZSgwLCByYW5nZS5zdGFydE9mZnNldCkubGVuZ3RoOyBicmVhazsgfSBzdGFydCArPSAobm9kZS5ub2RlVmFsdWUgPz8gXCJcIikubGVuZ3RoOyB9XG5cdFx0XHR0aGlzLnNvdXJjZSA9IHsgdGV4dCwgc3RhcnQsIHNjcm9sbFRvOiAob2Zmc2V0KSA9PiB0aGlzLnBhZ2VTY3JvbGwocm9vdCwgbm9kZXMsIG9mZnNldCkgfTtcblx0XHR9XG5cdFx0aWYgKCF0aGlzLnNvdXJjZT8udGV4dC50cmltKCkpIHsgbmV3IE5vdGljZShcIui/memHjOayoeacieWPr+acl+ivu+eahOaWh+acrFwiKTsgcmV0dXJuOyB9XG5cdFx0dGhpcy5wb3NpdGlvbiA9IHRoaXMuc291cmNlLnN0YXJ0OyB0aGlzLnBhdXNlZCA9IGZhbHNlOyB0aGlzLmVuc3VyZUNvbnRyb2xzKCk7IHRoaXMuc3BlYWtOZXh0KCk7XG5cdH1cblxuXHRwcml2YXRlIHRleHROb2Rlcyhyb290OiBFbGVtZW50KTogVGV4dFtdIHtcblx0XHRjb25zdCB3YWxrZXIgPSBkb2N1bWVudC5jcmVhdGVUcmVlV2Fsa2VyKHJvb3QsIE5vZGVGaWx0ZXIuU0hPV19URVhULCB7IGFjY2VwdE5vZGU6IChub2RlKSA9PlxuXHRcdFx0bm9kZS5wYXJlbnRFbGVtZW50Py5jbG9zZXN0KFwic2NyaXB0LHN0eWxlLGNvZGUsLmZyb250bWF0dGVyLC5tZXRhZGF0YS1jb250YWluZXJcIikgPyBOb2RlRmlsdGVyLkZJTFRFUl9SRUpFQ1QgOiBOb2RlRmlsdGVyLkZJTFRFUl9BQ0NFUFQgfSk7XG5cdFx0Y29uc3QgYW5zd2VyOiBUZXh0W10gPSBbXTsgd2hpbGUgKHdhbGtlci5uZXh0Tm9kZSgpKSBhbnN3ZXIucHVzaCh3YWxrZXIuY3VycmVudE5vZGUgYXMgVGV4dCk7IHJldHVybiBhbnN3ZXI7XG5cdH1cblxuXHRwcml2YXRlIHBhZ2VTY3JvbGwocm9vdDogRWxlbWVudCwgbm9kZXM6IFRleHRbXSwgb2Zmc2V0OiBudW1iZXIpOiB2b2lkIHtcblx0XHRsZXQgdXNlZCA9IDA7XG5cdFx0Zm9yIChjb25zdCBub2RlIG9mIG5vZGVzKSB7XG5cdFx0XHRjb25zdCBzaXplID0gKG5vZGUubm9kZVZhbHVlID8/IFwiXCIpLmxlbmd0aDtcblx0XHRcdGlmIChvZmZzZXQgPD0gdXNlZCArIHNpemUpIHtcblx0XHRcdFx0Y29uc3QgcmFuZ2UgPSBkb2N1bWVudC5jcmVhdGVSYW5nZSgpOyByYW5nZS5zZXRTdGFydChub2RlLCBNYXRoLm1heCgwLCBvZmZzZXQgLSB1c2VkKSk7IHJhbmdlLmNvbGxhcHNlKHRydWUpO1xuXHRcdFx0XHRjb25zdCByZWN0ID0gcmFuZ2UuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCksIHNjcm9sbGVyID0gcm9vdC5jbG9zZXN0KFwiLndvcmtzcGFjZS1sZWFmLWNvbnRlbnRcIik/LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFwiLnZpZXctY29udGVudFwiKTtcblx0XHRcdFx0aWYgKCFzY3JvbGxlcikgcmV0dXJuO1xuXHRcdFx0XHRjb25zdCBwYWdlID0gc2Nyb2xsZXIuY2xpZW50SGVpZ2h0ICogMC43ODtcblx0XHRcdFx0aWYgKHJlY3QuYm90dG9tID4gd2luZG93LmlubmVySGVpZ2h0ICogMC44Nikgc2Nyb2xsZXIuc2Nyb2xsQnkoeyB0b3A6IHBhZ2UsIGJlaGF2aW9yOiBcInNtb290aFwiIH0pO1xuXHRcdFx0XHRlbHNlIGlmIChyZWN0LnRvcCA8IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMTQpIHNjcm9sbGVyLnNjcm9sbEJ5KHsgdG9wOiAtcGFnZSwgYmVoYXZpb3I6IFwic21vb3RoXCIgfSk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHRcdHVzZWQgKz0gc2l6ZTtcblx0XHR9XG5cdH1cblxuXHRwcml2YXRlIHNwZWFrTmV4dCgpOiB2b2lkIHtcblx0XHRpZiAoIXRoaXMuc291cmNlIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cdFx0d2hpbGUgKHRoaXMucG9zaXRpb24gPCB0aGlzLnNvdXJjZS50ZXh0Lmxlbmd0aCAmJiAhdGhpcy5zb3VyY2UudGV4dC5zbGljZSh0aGlzLnBvc2l0aW9uKS50cmltKCkpIHRoaXMucG9zaXRpb24rKztcblx0XHRpZiAodGhpcy5wb3NpdGlvbiA+PSB0aGlzLnNvdXJjZS50ZXh0Lmxlbmd0aCkgeyBuZXcgTm90aWNlKFwi5pyX6K+75a6M5oiQXCIpOyB0aGlzLnN0b3AoKTsgcmV0dXJuOyB9XG5cdFx0dGhpcy5jaHVua0VuZCA9IHRoaXMuYm91bmRhcnkodGhpcy5zb3VyY2UudGV4dCwgdGhpcy5wb3NpdGlvbik7XG5cdFx0Y29uc3Qgc3Bva2VuID0gdGhpcy5zcGVlY2hUZXh0KHRoaXMuc291cmNlLnRleHQuc2xpY2UodGhpcy5wb3NpdGlvbiwgdGhpcy5jaHVua0VuZCkpO1xuXHRcdGlmICghc3Bva2VuKSB7IHRoaXMucG9zaXRpb24gPSB0aGlzLmNodW5rRW5kOyB0aGlzLnNwZWFrTmV4dCgpOyByZXR1cm47IH1cblx0XHR0aGlzLnNvdXJjZS5zY3JvbGxUbyh0aGlzLnBvc2l0aW9uKTtcblx0XHRjb25zdCB1dHRlcmFuY2UgPSBuZXcgU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlKHNwb2tlbik7XG5cdFx0dXR0ZXJhbmNlLmxhbmcgPSBcInpoLUNOXCI7IHV0dGVyYW5jZS5yYXRlID0gdGhpcy5yYXRlO1xuXHRcdGNvbnN0IHZvaWNlID0gc3BlZWNoU3ludGhlc2lzLmdldFZvaWNlcygpLmZpbmQoKHYpID0+IHYubmFtZSA9PT0gdGhpcy52b2ljZU5hbWUpOyBpZiAodm9pY2UpIHV0dGVyYW5jZS52b2ljZSA9IHZvaWNlO1xuXHRcdHV0dGVyYW5jZS5vbmVuZCA9ICgpID0+IHsgaWYgKHRoaXMudXR0ZXJhbmNlICE9PSB1dHRlcmFuY2UgfHwgdGhpcy5wYXVzZWQpIHJldHVybjsgdGhpcy5wb3NpdGlvbiA9IHRoaXMuY2h1bmtFbmQ7IHRoaXMudXR0ZXJhbmNlID0gbnVsbDsgdGhpcy5zcGVha05leHQoKTsgfTtcblx0XHR1dHRlcmFuY2Uub25lcnJvciA9ICgpID0+IHsgaWYgKCF0aGlzLnBhdXNlZCkgdGhpcy5zdG9wKCk7IH07XG5cdFx0dGhpcy51dHRlcmFuY2UgPSB1dHRlcmFuY2U7IHRoaXMucGxheUxhYmVsKCk7IHNwZWVjaFN5bnRoZXNpcy5zcGVhayh1dHRlcmFuY2UpO1xuXHR9XG5cblx0cHJpdmF0ZSBib3VuZGFyeSh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIpOiBudW1iZXIge1xuXHRcdGNvbnN0IG1heCA9IE1hdGgubWluKHRleHQubGVuZ3RoLCBzdGFydCArIDE4MCk7IGZvciAobGV0IGkgPSBzdGFydCArIDE7IGkgPCBtYXg7IGkrKykgaWYgKC9b44CC77yB77yf77ybLiE/O1xcbl0vLnRlc3QodGV4dFtpXSkpIHJldHVybiBpICsgMTsgcmV0dXJuIG1heDtcblx0fVxuXHRwcml2YXRlIHNwZWVjaFRleHQodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRyZXR1cm4gdGV4dC5yZXBsYWNlKC9cXHMrL2csIFwiIFwiKS5yZXBsYWNlKC9b77yMLF0vZywgXCLvvIzpgJflj7fvvIxcIikucmVwbGFjZSgvW+OAglxcLl0vZywgXCLjgILlj6Xlj7fjgIJcIikucmVwbGFjZSgvW++8gSFdL2csIFwi77yB5oSf5Y+55Y+377yBXCIpLnJlcGxhY2UoL1vvvJ8/XS9nLCBcIu+8n+mXruWPt++8n1wiKS5yZXBsYWNlKC9b77ybO10vZywgXCLvvJvliIblj7fvvJtcIikucmVwbGFjZSgvW++8mjpdL2csIFwi77ya5YaS5Y+377yaXCIpLnJlcGxhY2UoL1vjgIHjgJHjgJBdL2csIFwi77yM6aG/5Y+377yMXCIpLnRyaW0oKTtcblx0fVxuXHRwcml2YXRlIHByZXZpb3VzKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlcik6IG51bWJlciB7IGZvciAobGV0IGkgPSBNYXRoLm1heCgwLCBzdGFydCAtIDIpOyBpID4gMDsgaS0tKSBpZiAoL1vjgILvvIHvvJ/vvJsuIT87XFxuXS8udGVzdCh0ZXh0W2ldKSkgcmV0dXJuIGkgKyAxOyByZXR1cm4gMDsgfVxuXHRwcml2YXRlIHBhdXNlKCk6IHZvaWQgeyBpZiAoIXRoaXMudXR0ZXJhbmNlKSByZXR1cm47IHRoaXMucGF1c2VkID0gdHJ1ZTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLnV0dGVyYW5jZSA9IG51bGw7IHRoaXMucGxheUxhYmVsKCk7IG5ldyBOb3RpY2UoXCLmnJfor7vlt7LmmoLlgZxcIik7IH1cblx0cHJpdmF0ZSB0b2dnbGUoKTogdm9pZCB7IGlmICghdGhpcy5zb3VyY2UpIHJldHVybjsgaWYgKHRoaXMudXR0ZXJhbmNlKSB0aGlzLnBhdXNlKCk7IGVsc2UgeyB0aGlzLnBhdXNlZCA9IGZhbHNlOyB0aGlzLnNwZWFrTmV4dCgpOyB9IH1cblx0cHJpdmF0ZSBzZWVrKG9mZnNldDogbnVtYmVyKTogdm9pZCB7IGlmICghdGhpcy5zb3VyY2UpIHJldHVybjsgdGhpcy5wb3NpdGlvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuc291cmNlLnRleHQubGVuZ3RoLCBvZmZzZXQpKTsgdGhpcy5wYXVzZWQgPSBmYWxzZTsgc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpOyB0aGlzLnV0dGVyYW5jZSA9IG51bGw7IHRoaXMuc3BlYWtOZXh0KCk7IH1cblx0cHJpdmF0ZSBzZWVrU2Vjb25kcyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHsgdGhpcy5zZWVrKHRoaXMucG9zaXRpb24gKyBNYXRoLnJvdW5kKHNlY29uZHMgKiA1ICogdGhpcy5yYXRlKSk7IH1cblx0cHJpdmF0ZSBzdG9wKCk6IHZvaWQgeyB0aGlzLnBhdXNlZCA9IGZhbHNlOyBzcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7IHRoaXMudXR0ZXJhbmNlID0gbnVsbDsgdGhpcy5zb3VyY2UgPSBudWxsOyB0aGlzLnBsYXlMYWJlbCgpOyB9XG5cblx0cHJpdmF0ZSBlbnN1cmVDb250cm9scygpOiB2b2lkIHtcblx0XHRpZiAodGhpcy5jb250cm9scykgcmV0dXJuO1xuXHRcdGNvbnN0IHJvb3QgPSBkb2N1bWVudC5ib2R5LmNyZWF0ZURpdih7IGNsczogXCJkb3VibGUtY2xpY2stcmVhZGVyLWNvbnRyb2xzXCIgfSk7XG5cdFx0aWYgKHRoaXMudG9vbGJhclBvc2l0aW9uKSB0aGlzLmFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3QsIHRoaXMudG9vbGJhclBvc2l0aW9uKTtcblx0XHRjb25zdCBoYW5kbGUgPSByb290LmNyZWF0ZVNwYW4oeyB0ZXh0OiBcIuacl+ivuyAg4qC/XCIsIGNsczogXCJkb3VibGUtY2xpY2stcmVhZGVyLXRpdGxlXCIsIGF0dHI6IHsgdGl0bGU6IFwi5oyJ5L2P5bm25ouW5Yqo5a+86Iiq5qCPXCIgfSB9KTtcblx0XHRoYW5kbGUuYWRkRXZlbnRMaXN0ZW5lcihcInBvaW50ZXJkb3duXCIsIChldmVudCkgPT4gdGhpcy5iZWdpbkRyYWdnaW5nKGV2ZW50LCByb290KSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCLihrYgMTXnp5JcIiwgKCkgPT4gdGhpcy5zZWVrU2Vjb25kcygtMTUpKTtcblx0XHR0aGlzLmJ1dHRvbihyb290LCBcIuKAuSDlj6VcIiwgKCkgPT4gdGhpcy5zZWVrKHRoaXMucHJldmlvdXModGhpcy5zb3VyY2U/LnRleHQgPz8gXCJcIiwgdGhpcy5wb3NpdGlvbikpKTtcblx0XHRjb25zdCBwbGF5ID0gdGhpcy5idXR0b24ocm9vdCwgXCLmmoLlgZxcIiwgKCkgPT4gdGhpcy50b2dnbGUoKSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCLlj6Ug4oC6XCIsICgpID0+IHRoaXMuc2Vlayh0aGlzLmJvdW5kYXJ5KHRoaXMuc291cmNlPy50ZXh0ID8/IFwiXCIsIHRoaXMucG9zaXRpb24pKSk7XG5cdFx0dGhpcy5idXR0b24ocm9vdCwgXCIxNeenkiDihrdcIiwgKCkgPT4gdGhpcy5zZWVrU2Vjb25kcygxNSkpO1xuXHRcdGNvbnN0IHJhdGUgPSByb290LmNyZWF0ZUVsKFwic2VsZWN0XCIsIHsgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItcmF0ZVwiLCBhdHRyOiB7IFwiYXJpYS1sYWJlbFwiOiBcIuacl+ivu+WAjemAn1wiIH0gfSk7XG5cdFx0Zm9yIChjb25zdCB2YWx1ZSBvZiBbLjc1LCAxLCAxLjI1LCAxLjUsIDEuNzUsIDJdKSByYXRlLmNyZWF0ZUVsKFwib3B0aW9uXCIsIHsgdGV4dDogYCR7dmFsdWV9w5dgLCB2YWx1ZTogU3RyaW5nKHZhbHVlKSB9KTtcblx0XHRyYXRlLnZhbHVlID0gU3RyaW5nKHRoaXMucmF0ZSk7IHJhdGUub25jaGFuZ2UgPSAoKSA9PiB7IHRoaXMucmF0ZSA9IE51bWJlcihyYXRlLnZhbHVlKTsgaWYgKHRoaXMuc291cmNlKSB0aGlzLnNlZWsodGhpcy5wb3NpdGlvbik7IH07XG5cdFx0Y29uc3Qgdm9pY2UgPSByb290LmNyZWF0ZUVsKFwic2VsZWN0XCIsIHsgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItdm9pY2VcIiwgYXR0cjogeyBcImFyaWEtbGFiZWxcIjogXCLmnJfor7vpn7PoibJcIiB9IH0pO1xuXHRcdHZvaWNlLm9uY2hhbmdlID0gKCkgPT4geyB0aGlzLnZvaWNlTmFtZSA9IHZvaWNlLnZhbHVlOyBpZiAodGhpcy5zb3VyY2UpIHRoaXMuc2Vlayh0aGlzLnBvc2l0aW9uKTsgfTtcblx0XHR0aGlzLmJ1dHRvbihyb290LCBcIuWBnOatolwiLCAoKSA9PiB0aGlzLnN0b3AoKSk7XG5cdFx0Y29uc3QgY29sbGFwc2UgPSB0aGlzLmJ1dHRvbihyb290LCBcIsOXXCIsICgpID0+IHRoaXMuc2V0Q29sbGFwc2VkKHRydWUpKTtcblx0XHRjb2xsYXBzZS5hZGRDbGFzcyhcImRvdWJsZS1jbGljay1yZWFkZXItY29sbGFwc2VcIik7XG5cdFx0Y29uc3QgYmFsbCA9IHJvb3QuY3JlYXRlRWwoXCJidXR0b25cIiwgeyB0ZXh0OiBcIvCflIpcIiwgY2xzOiBcImRvdWJsZS1jbGljay1yZWFkZXItYmFsbFwiLCBhdHRyOiB7IHRpdGxlOiBcIuWxleW8gOacl+ivu+WvvOiIquagj1wiLCBcImFyaWEtbGFiZWxcIjogXCLlsZXlvIDmnJfor7vlr7zoiKrmoI9cIiB9IH0pO1xuXHRcdGJhbGwub25jbGljayA9ICgpID0+IHRoaXMuc2V0Q29sbGFwc2VkKGZhbHNlKTtcblx0XHR0aGlzLmNvbnRyb2xzID0geyByb290LCB2b2ljZSwgcGxheSwgYmFsbCwgY29sbGFwc2UgfTsgdGhpcy5wb3B1bGF0ZVZvaWNlcygpO1xuXHR9XG5cdHByaXZhdGUgYmVnaW5EcmFnZ2luZyhldmVudDogUG9pbnRlckV2ZW50LCByb290OiBIVE1MRWxlbWVudCk6IHZvaWQge1xuXHRcdGlmIChldmVudC5idXR0b24gIT09IDApIHJldHVybjtcblx0XHRjb25zdCByZWN0ID0gcm9vdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblx0XHR0aGlzLmRyYWdnaW5nID0geyBwb2ludGVySWQ6IGV2ZW50LnBvaW50ZXJJZCwgb2Zmc2V0WDogZXZlbnQuY2xpZW50WCAtIHJlY3QubGVmdCwgb2Zmc2V0WTogZXZlbnQuY2xpZW50WSAtIHJlY3QudG9wIH07XG5cdFx0ZXZlbnQucHJldmVudERlZmF1bHQoKTtcblx0fVxuXHRwcml2YXRlIG1vdmVUb29sYmFyKGV2ZW50OiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcblx0XHRpZiAoIXRoaXMuZHJhZ2dpbmcgfHwgZXZlbnQucG9pbnRlcklkICE9PSB0aGlzLmRyYWdnaW5nLnBvaW50ZXJJZCB8fCAhdGhpcy5jb250cm9scykgcmV0dXJuO1xuXHRcdGNvbnN0IHJvb3QgPSB0aGlzLmNvbnRyb2xzLnJvb3Q7XG5cdFx0Y29uc3QgbGVmdCA9IE1hdGgubWF4KDgsIE1hdGgubWluKHdpbmRvdy5pbm5lcldpZHRoIC0gcm9vdC5vZmZzZXRXaWR0aCAtIDgsIGV2ZW50LmNsaWVudFggLSB0aGlzLmRyYWdnaW5nLm9mZnNldFgpKTtcblx0XHRjb25zdCB0b3AgPSBNYXRoLm1heCg4LCBNYXRoLm1pbih3aW5kb3cuaW5uZXJIZWlnaHQgLSByb290Lm9mZnNldEhlaWdodCAtIDgsIGV2ZW50LmNsaWVudFkgLSB0aGlzLmRyYWdnaW5nLm9mZnNldFkpKTtcblx0XHR0aGlzLmFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3QsIHsgbGVmdCwgdG9wIH0pO1xuXHR9XG5cdHByaXZhdGUgZmluaXNoRHJhZ2dpbmcoZXZlbnQ6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuXHRcdGlmICghdGhpcy5kcmFnZ2luZyB8fCBldmVudC5wb2ludGVySWQgIT09IHRoaXMuZHJhZ2dpbmcucG9pbnRlcklkIHx8ICF0aGlzLmNvbnRyb2xzKSByZXR1cm47XG5cdFx0dGhpcy5kcmFnZ2luZyA9IG51bGw7XG5cdFx0Y29uc3QgcmVjdCA9IHRoaXMuY29udHJvbHMucm9vdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblx0XHR0aGlzLnRvb2xiYXJQb3NpdGlvbiA9IHsgbGVmdDogcmVjdC5sZWZ0LCB0b3A6IHJlY3QudG9wIH07XG5cdFx0dm9pZCB0aGlzLnNhdmVEYXRhKHsgdG9vbGJhclBvc2l0aW9uOiB0aGlzLnRvb2xiYXJQb3NpdGlvbiB9KTtcblx0fVxuXHRwcml2YXRlIGFwcGx5VG9vbGJhclBvc2l0aW9uKHJvb3Q6IEhUTUxFbGVtZW50LCBwb3NpdGlvbjogRXhjbHVkZTxUb29sYmFyUG9zaXRpb24sIG51bGw+KTogdm9pZCB7XG5cdFx0cm9vdC5zdHlsZS5sZWZ0ID0gYCR7cG9zaXRpb24ubGVmdH1weGA7IHJvb3Quc3R5bGUudG9wID0gYCR7cG9zaXRpb24udG9wfXB4YDsgcm9vdC5zdHlsZS5ib3R0b20gPSBcImF1dG9cIjsgcm9vdC5zdHlsZS50cmFuc2Zvcm0gPSBcIm5vbmVcIjtcblx0fVxuXHRwcml2YXRlIHNldENvbGxhcHNlZChjb2xsYXBzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcblx0XHRpZiAoIXRoaXMuY29udHJvbHMpIHJldHVybjtcblx0XHR0aGlzLmNvbnRyb2xzLnJvb3QudG9nZ2xlQ2xhc3MoXCJpcy1jb2xsYXBzZWRcIiwgY29sbGFwc2VkKTtcblx0fVxuXHRwcml2YXRlIGJ1dHRvbihyb290OiBIVE1MRWxlbWVudCwgdGV4dDogc3RyaW5nLCBjYWxsYmFjazogKCkgPT4gdm9pZCk6IEhUTUxCdXR0b25FbGVtZW50IHsgY29uc3QgYiA9IHJvb3QuY3JlYXRlRWwoXCJidXR0b25cIiwgeyB0ZXh0LCBjbHM6IFwiZG91YmxlLWNsaWNrLXJlYWRlci1idXR0b25cIiB9KTsgYi5vbmNsaWNrID0gY2FsbGJhY2s7IHJldHVybiBiOyB9XG5cdHByaXZhdGUgcG9wdWxhdGVWb2ljZXMoKTogdm9pZCB7XG5cdFx0Y29uc3Qgc2VsZWN0ID0gdGhpcy5jb250cm9scz8udm9pY2U7IGlmICghc2VsZWN0KSByZXR1cm47IGNvbnN0IHZvaWNlcyA9IHNwZWVjaFN5bnRoZXNpcy5nZXRWb2ljZXMoKTsgc2VsZWN0LmVtcHR5KCk7XG5cdFx0dGhpcy52b2ljZVNpZ25hdHVyZSA9IHZvaWNlcy5tYXAoKHZvaWNlKSA9PiBgJHt2b2ljZS5uYW1lfXwke3ZvaWNlLmxhbmd9YCkuam9pbihcIjtcIik7XG5cdFx0Zm9yIChjb25zdCB2b2ljZSBvZiB2b2ljZXMpIHNlbGVjdC5jcmVhdGVFbChcIm9wdGlvblwiLCB7IHRleHQ6IGAke3ZvaWNlLm5hbWV9ICgke3ZvaWNlLmxhbmd9KWAsIHZhbHVlOiB2b2ljZS5uYW1lIH0pO1xuXHRcdGlmICghdGhpcy52b2ljZU5hbWUgfHwgIXZvaWNlcy5zb21lKCh2KSA9PiB2Lm5hbWUgPT09IHRoaXMudm9pY2VOYW1lKSkgdGhpcy52b2ljZU5hbWUgPSB2b2ljZXMuZmluZCgodikgPT4gdi5sYW5nLnN0YXJ0c1dpdGgoXCJ6aFwiKSk/Lm5hbWUgPz8gdm9pY2VzWzBdPy5uYW1lID8/IFwiXCI7XG5cdFx0c2VsZWN0LnZhbHVlID0gdGhpcy52b2ljZU5hbWU7XG5cdH1cblx0cHJpdmF0ZSBwbGF5TGFiZWwoKTogdm9pZCB7IGlmICh0aGlzLmNvbnRyb2xzKSB0aGlzLmNvbnRyb2xzLnBsYXkudGV4dENvbnRlbnQgPSB0aGlzLnBhdXNlZCA/IFwi57un57utXCIgOiBcIuaaguWBnFwiOyB9XG59XG4iXX0=
