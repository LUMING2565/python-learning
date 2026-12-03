(() => {
    "use strict";

    const get = (id) => document.getElementById(id);
    const studio = window.PythonStudio;
    const dialog = get("file-dialog");
    const status = get("file-status");
    const fallbackInput = get("import-python-file");
    const saveButton = get("write-python-file");
    const readButton = get("read-python-file");
    const records = new Map();
    let context = "";
    let defaultName = "practice.py";

    function update(message) {
        const record = records.get(context);
        get("code-filename").textContent = record?.name || defaultName;
        saveButton.disabled = !record?.handle;
        readButton.disabled = !record?.handle;
        status.textContent = message || (record?.handle
            ? "已关联 " + record.name + "。可保存回这个文件，或读取 VS Code 中的新版本。"
            : record
                ? "已导入 " + record.name + "。可以用「下载 .py」带回本地编辑器。"
                : "当前练习未关联文件。");
    }

    async function accept(file, handle, key) {
        if (!/\.py$/i.test(file.name)) throw new Error("请选择扩展名为 .py 的文件。");
        if (file.size > 300000) throw new Error("练习台一次最多导入 300 KB 的 Python 脚本。");
        const original = await file.text();
        if (key !== context) return;
        records.set(key, { handle, original, name: file.name });
        studio.setCode(original);
        update();
    }

    async function linkFile() {
        if (typeof window.showOpenFilePicker !== "function" || window.top !== window) {
            fallbackInput.click();
            return;
        }
        const key = context;
        try {
            const [handle] = await window.showOpenFilePicker({
                multiple: false,
                types: [{ description: "Python 脚本", accept: { "text/x-python": [".py"] } }]
            });
            await accept(await handle.getFile(), handle, key);
        } catch (error) {
            if (error.name === "AbortError") return;
            if (error.name === "SecurityError" || error.name === "NotAllowedError") {
                update("浏览器限制了文件关联，可先导入和下载 .py。");
                fallbackInput.click();
            } else update(error.message);
        }
    }

    async function saveLinkedFile() {
        const key = context;
        const record = records.get(key);
        if (!record?.handle) return;
        const source = studio.readCode();
        try {
            if (record.handle.requestPermission) {
                const permission = await record.handle.requestPermission({ mode: "readwrite" });
                if (permission !== "granted") {
                    update("浏览器未授权写回。可以用「下载 .py」保存副本。");
                    return;
                }
            }
            const currentVersion = await (await record.handle.getFile()).text();
            if (currentVersion !== record.original) {
                update("本地文件已有新内容。可先下载网页草稿，再重新读入并合并。");
                return;
            }
            const writable = await record.handle.createWritable();
            try {
                await writable.write(source);
                await writable.close();
            } catch (error) {
                await writable.abort().catch(() => {});
                throw error;
            }
            record.original = source;
            if (key === context) update("已保存到 " + record.name + "。在 VS Code 可打开或重新加载这个文件。");
        } catch (error) {
            if (key === context) update("无法保存回文件：" + error.message);
        }
    }

    async function readLinkedFile() {
        const key = context;
        const record = records.get(key);
        if (!record?.handle) return;
        try {
            const file = await record.handle.getFile();
            const next = await file.text();
            if (key !== context) return;
            if (next === record.original) {
                update("本地文件没有新版本。");
                return;
            }
            await accept(file, record.handle, key);
            update("已读入本地文件。可用 Ctrl+Z 撤销本次替换。");
        } catch (error) {
            update("无法重新读入：" + error.message);
        }
    }

    function download() {
        const payload = new Blob([studio.readCode()], { type: "text/x-python;charset=utf-8" });
        const objectUrl = URL.createObjectURL(payload);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = records.get(context)?.name || defaultName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
        update("已发起 .py 下载。在本地编辑器打开下载的文件即可。");
    }

    function openVSCode() {
        const pathField = get("vs-code-path");
        const path = pathField.value.trim().replace(/^"(.*)"$/, "$1").replace(/\\/g, "/");
        const matches = /^([a-zA-Z]):\/((?:[^<>:"|?*\/\u0000-\u001f]+\/)*[^<>:"|?*\/\u0000-\u001f]+\.py)$/i.exec(path);
        if (!matches || matches[2].split("/").some((part) => part === "." || part === "..")) {
            update("请粘贴以盘符开头的 .py 文件完整路径。");
            pathField.focus();
            return;
        }
        const encodedPath = matches[2].split("/").map(encodeURIComponent).join("/");
        const link = document.createElement("a");
        link.href = "vscode://file/" + matches[1] + ":/" + encodedPath;
        link.click();
        update("已请求打开 VS Code。如浏览器弹出提示，请确认打开。");
    }

    get("open-file-tools").addEventListener("click", () => {
        update();
        dialog.showModal();
    });
    get("close-file-tools").addEventListener("click", () => dialog.close());
    get("link-python-file").addEventListener("click", linkFile);
    saveButton.addEventListener("click", saveLinkedFile);
    readButton.addEventListener("click", readLinkedFile);
    get("download-python-file").addEventListener("click", download);
    get("open-vscode").addEventListener("click", openVSCode);
    fallbackInput.addEventListener("change", async () => {
        const [file] = fallbackInput.files;
        fallbackInput.value = "";
        if (!file) return;
        try {
            await accept(file, undefined, context);
        } catch (error) {
            update(error.message);
        }
    });

    window.PythonLocalFiles = {
        setContext(key, filename) {
            if (context !== key) get("vs-code-path").value = "";
            context = key;
            defaultName = filename;
            update();
        }
    };
})();
