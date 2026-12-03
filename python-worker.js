const asset = (path) => new URL(path, import.meta.url).href;
const runtimeUrl = "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/";
const packageBaseUrl = runtimeUrl;
let runtime;
let formatter;

async function getRuntime() {
    if (!runtime) {
        runtime = import(runtimeUrl + "pyodide.mjs").then(({ loadPyodide }) =>
            loadPyodide({ indexURL: runtimeUrl, packageBaseUrl })
        ).catch((error) => {
            runtime = undefined;
            throw error;
        });
    }
    return runtime;
}

async function prepareFormatter(py) {
    if (!formatter) {
        formatter = (async () => {
            const wheels = [
                "autopep8-2.3.2-py2.py3-none-any.whl",
                "pycodestyle-2.14.0-py2.py3-none-any.whl"
            ];
            const paths = await Promise.all(wheels.map(async (name) => {
                const response = await fetch(asset("vendor/formatter/" + name));
                if (!response.ok) throw new Error("无法加载格式化库 " + name);
                const path = "/tmp/" + name;
                py.FS.writeFile(path, new Uint8Array(await response.arrayBuffer()));
                return path;
            }));
            const value = py.toPy(paths);
            py.globals.set("_studio_wheels", value);
            try {
                py.runPython([
                    "import sys",
                    "sys.path[:0] = _studio_wheels",
                    "import ast as _studio_ast",
                    "import autopep8 as _studio_autopep8",
                    "def _studio_format(source):",
                    "    _studio_ast.parse(source, filename='practice.py')",
                    "    return _studio_autopep8.fix_code(source)"
                ].join("\n"));
            } finally {
                py.globals.delete("_studio_wheels");
                value.destroy();
            }
        })().catch((error) => {
            formatter = undefined;
            throw error;
        });
    }
    await formatter;
}

function preparePlots(py, emit) {
    py.globals.set("_studio_plot", emit);
    py.runPython([
        "import base64 as _studio_b64, io as _studio_io",
        "import matplotlib",
        "matplotlib.use('Agg')",
        "import matplotlib.pyplot as _studio_plt",
        "def _studio_show(*args, **kwargs):",
        "    for number in _studio_plt.get_fignums():",
        "        image = _studio_io.BytesIO()",
        "        _studio_plt.figure(number).savefig(image, format='png', dpi=120, bbox_inches='tight')",
        "        _studio_plot(_studio_b64.b64encode(image.getvalue()).decode('ascii'))",
        "    _studio_plt.close('all')",
        "_studio_plt.show = _studio_show"
    ].join("\n"));
}

self.onmessage = async ({ data }) => {
    const { id, action, source, stdin } = data;
    const send = (type, value = "") => self.postMessage({ id, type, value });
    let pending = "";
    let sent = 0;
    let lastFlush = performance.now();
    function flush() {
        if (pending) send("stdout", pending);
        pending = "";
        lastFlush = performance.now();
    }
    function writeLine(line) {
        const limit = 47000;
        if (sent >= limit) return;
        const next = (line + "\n").slice(0, limit - sent);
        pending += next;
        sent += next.length;
        if (pending.length >= 1024 || performance.now() - lastFlush > 70) flush();
        if (sent === limit) {
            pending += "\n…输出已截断";
            flush();
        }
    }
    try {
        send("stage", "正在加载 Python");
        const py = await getRuntime().catch((error) => {
            send("bootstrap-error", "无法加载网页 Python。请检查网络后重试。" + (error.message ? "\n" + error.message : ""));
        });
        if (!py) return;
        if (action === "format") {
            send("stage", "正在加载格式化库");
            await prepareFormatter(py);
            const format = py.globals.get("_studio_format");
            try {
                send("ready");
                send("formatted", format(source));
            } finally {
                format.destroy();
            }
            return;
        }

        const inputLines = stdin ? stdin.replace(/\r\n/g, "\n").split("\n") : [];
        py.setStdin({ stdin: () => inputLines.shift() });
        py.setStdout({ batched: writeLine });
        py.setStderr({ batched: writeLine });
        send("stage", "正在检查导入的库");
        await py.loadPackagesFromImports(source);
        if (/(?:^|\n)\s*(?:from|import)\s+matplotlib\b/.test(source)) {
            preparePlots(py, (image) => send("plot", image));
        }
        const workspace = py.runPython("dict(__name__='__main__')");
        try {
            send("ready");
            const result = await py.runPythonAsync(source, { globals: workspace, filename: "practice.py" });
            if (result && typeof result.destroy === "function") result.destroy();
            flush();
            send("done");
        } finally {
            workspace.destroy();
        }
    } catch (error) {
        flush();
        send("error", error instanceof Error ? error.message : String(error));
    }
};



