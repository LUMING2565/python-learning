(() => {
    "use strict";

    const get = (id) => document.getElementById(id);
    const code = get("code");
    const resultPanel = get("output-panel");
    const resultText = get("python-output");
    const graphs = get("python-graphs");
    const status = get("python-status");
    const runButton = get("run-python");
    const formatButton = get("format-python");
    const stopButton = get("stop-python");

    let mirror;
    let quiet = false;
    let context = "";
    let worker;
    let operation;
    let counter = 0;
    const results = new Map();

    function createResult() {
        return { text: "", images: [], state: "", label: "等待运行" };
    }

    function currentResult() {
        if (!results.has(context)) results.set(context, createResult());
        return results.get(context);
    }

    function readCode() {
        return mirror ? mirror.getValue() : code.value;
    }

    function setCode(value, { silent = false } = {}) {
        if (mirror) {
            quiet = silent;
            try {
                if (mirror.getValue() !== value) {
                    if (silent) mirror.setValue(value);
                    else mirror.replaceRange(value, { line: 0, ch: 0 }, {
                        line: mirror.lastLine(), ch: mirror.getLine(mirror.lastLine()).length
                    });
                }
                if (silent) mirror.clearHistory();
            } finally {
                quiet = false;
            }
            mirror.save();
        } else {
            code.value = value;
            if (!silent) code.dispatchEvent(new Event("input", { bubbles: true }));
        }
    }

    function renderResult() {
        const result = currentResult();
        resultPanel.dataset.state = result.state;
        status.textContent = result.label;
        resultText.textContent = result.text || (result.state === "done" ? "程序执行完成，没有文字输出。" : "运行后在这里查看输出或错误。");
        const images = result.images.map((image, index) => {
            const node = new Image();
            node.alt = "Python 生成的图表 " + (index + 1);
            node.src = "data:image/png;base64," + image;
            return node;
        });
        graphs.replaceChildren(...images);
    }

    function updateControls() {
        runButton.disabled = Boolean(operation);
        formatButton.disabled = Boolean(operation);
        stopButton.hidden = !operation;
    }

    function finish() {
        if (operation) clearTimeout(operation.timer);
        operation = undefined;
        updateControls();
        renderResult();
    }

    function resetWorker() {
        if (worker) worker.terminate();
        worker = undefined;
    }

    function stop(label = "已停止") {
        if (!operation) return;
        resetWorker();
        const record = currentResult();
        record.state = "error";
        record.label = label;
        finish();
    }

    function scheduleTimeout(ms, label) {
        clearTimeout(operation.timer);
        operation.timer = setTimeout(() => stop(label), ms);
    }

    function append(text) {
        const result = currentResult();
        const limit = 48000;
        if (result.text.length >= limit) return;
        result.text += text.slice(0, limit - result.text.length);
        if (result.text.length >= limit) result.text += "\n…输出已截断";
    }

    function onMessage({ data }) {
        if (!operation || data.id !== operation.id) return;
        const result = currentResult();
        switch (data.type) {
            case "stage":
                result.label = data.value;
                status.textContent = result.label;
                break;
            case "ready":
                result.label = operation.action === "format" ? "正在格式化" : "正在运行";
                status.textContent = result.label;
                scheduleTimeout(15000, "已停止，运行超过 15 秒");
                break;
            case "stdout":
            case "stderr":
                append(data.value);
                resultText.textContent = result.text;
                break;
            case "plot":
                if (result.images.length < 4 && data.value.length < 2800000 && /^[\w+/=]+$/.test(data.value)) {
                    result.images.push(data.value);
                    renderResult();
                }
                break;
            case "formatted":
                if (readCode() === operation.source) {
                    setCode(data.value);
                    result.label = "已格式化";
                    result.text = "已按 Python 代码风格整理，可用 Ctrl+Z 撤销。";
                } else {
                    result.label = "代码已变化";
                    result.text = "格式化时编辑器内容发生了变化。点击格式化可处理当前版本。";
                }
                result.state = "done";
                finish();
                break;
            case "done":
                result.label = "运行成功";
                result.state = "done";
                finish();
                break;
            case "bootstrap-error":
                resetWorker();
                append(data.value);
                result.state = "error";
                result.label = "运行器加载失败";
                finish();
                break;
            case "error": {
                const formatted = operation.action === "format";
                append((result.text ? "\n" : "") + data.value);
                result.state = "error";
                result.label = formatted ? "格式化失败" : "运行失败";
                finish();
                break;
            }
        }
    }

    function getWorker() {
        if (!worker) {
            worker = new Worker(new URL("python-worker.js", document.baseURI), { type: "module" });
            worker.addEventListener("message", onMessage);
            worker.addEventListener("error", (event) => {
                const result = currentResult();
                resetWorker();
                if (!operation) return;
                append(event.message || "Python 运行器加载失败。你可以重新运行或下载 .py 文件后在本地运行。");
                result.state = "error";
                result.label = "运行器加载失败";
                finish();
            });
        }
        return worker;
    }

    function start(action) {
        if (operation) return;
        const source = readCode();
        resultPanel.open = true;
        results.set(context, createResult());
        const result = currentResult();
        if (!source.trim()) {
            result.state = "error";
            result.label = "请先写代码";
            result.text = "写几行 Python，或者从本课知识区载入示例。";
            renderResult();
            return;
        }
        result.label = "正在准备";
        result.text = "";
        operation = { id: ++counter, action, source };
        result.source = source;
        updateControls();
        renderResult();
        try {
            scheduleTimeout(105000, "已停止，加载超时");
            getWorker().postMessage({ id: operation.id, action, source, stdin: get("python-stdin").value });
        } catch (error) {
            append(error.message);
            result.state = "error";
            result.label = "运行器加载失败";
            finish();
        }
    }

    if (window.CodeMirror) {
        mirror = window.CodeMirror.fromTextArea(code, {
            mode: { name: "python", version: 3 },
            theme: "studio",
            lineNumbers: true,
            indentUnit: 4,
            tabSize: 4,
            inputStyle: "textarea",
            lineWrapping: false,
            extraKeys: {
                "Ctrl-Enter": () => start("run"),
                "Cmd-Enter": () => start("run"),
                "Esc": () => runButton.focus()
            }
        });
        mirror.getInputField().setAttribute("aria-label", "Python 代码，按 Esc 可移出编辑器");
        mirror.on("change", () => {
            mirror.save();
            if (!quiet) code.dispatchEvent(new Event("input", { bubbles: true }));
        });
    }
    code.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            start("run");
        }
    });
    runButton.addEventListener("click", () => start("run"));
    formatButton.addEventListener("click", () => start("format"));
    stopButton.addEventListener("click", () => stop());
    get("reset-python").addEventListener("click", () => {
        if (operation) stop();
        setCode("");
        results.set(context, createResult());
        if (mirror) {
            const reset = currentResult();
            reset.label = "已重置";
            reset.text = "编辑器已清空，可用 Ctrl+Z 撤销。";
        }
        renderResult();
    });

    window.PythonStudio = {
        readCode,
        setCode,
        getOutput(key, source) {
            const record = results.get(key);
            return record?.source === source && (record.label === "运行成功" || record.label === "运行失败") ? record.text.trim() : "";
        },
        setContext(key, filename) {
            if (key === context) return;
            if (operation) stop();
            context = key;
            get("python-stdin").value = "";
            get("code-filename").textContent = filename;
            renderResult();
        },
        refresh() {
            if (mirror) requestAnimationFrame(() => mirror.refresh());
        }
    };
})();


