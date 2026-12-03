const pages = { today: "今日学习", roadmap: "课程路线", records: "学习档案", projects: "实战项目" };
const stages = [
    { name: "Python 基础", label: "阶段一", week: "第 1–2 周", start: 1, lessons: ["变量和数据类型","字符串","列表和字典","条件判断","循环","函数","文件读写","异常处理"], test: "用新标注表独立读数据、计数并输出不合格样本。" },
    { name: "数据处理与分析", label: "阶段二", week: "第 3–4 周", start: 9, lessons: ["NumPy","Pandas","数据筛选","数据分组","数据合并","Matplotlib","SQL 基础"], test: "清洗、合并标注数据，再按批次汇总并可视化。" },
    { name: "AI 模型评测实战", label: "阶段三", week: "第 5–7 或 5–8 周", start: 16, lessons: ["API 调用","JSON / JSONL","CER / WER","Accuracy / F1","Prompt 工程","批量评测","音频处理","自动化脚本"], test: "用新样本核对指标，定位失败并用同一配置复现结果。" },
    { name: "独立项目开发", label: "阶段四", week: "最后 2 周", lessons: [], test: "在 EvalStudio 和 VoiceDataOps 中追踪核心流程，并用新输入验证一次功能修改。" }
];
const projects = [
    ["阶段三","语音数据批量信息提取","汇总音频时长、采样率与基础声学信息。"],
    ["阶段三","ASR CER/WER 自动计算","输出字符错误率、词错误率和样本级记录。"],
    ["阶段二","TTS 评测数据分析","比较分组评分，查看质量分布。"],
    ["阶段三","LLM Benchmark 批量评测","批量调用模型并保存结果和失败信息。"],
    ["阶段三","LLM-as-a-Judge 自动评分","按评分标准生成可追溯的评分记录。"],
    ["阶段四","AI 数据质量管理","核查规则和字段，生成复核清单。"]
];
const labels = ["基础题一", "基础题二", "业务题"];
const courseRows = stages.flatMap(stage => stage.lessons.map((title, index) => ({
    title, stage, id: String(stage.start + index).padStart(2, "0")
})));
const courses = new Map(courseRows.map(course => [course.id, course]));
const get = (id) => document.getElementById(id);
const studio = window.PythonStudio;
const localFiles = window.PythonLocalFiles;
const draftCache = new Map();
let activeLesson;
let activeQuestion;

function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
}

function currentLesson() {
    return window.learningLessons[activeLesson];
}

function readDrafts(lessonId) {
    if (!draftCache.has(lessonId)) {
        let saved;
        try {
            saved = JSON.parse(localStorage.getItem("python-learning-lesson-" + lessonId + "-drafts-v1") || "null");
        } catch {}
        const initial = window.learningLessons[lessonId].demo;
        draftCache.set(lessonId, Array.from({ length: 4 }, (_, index) => ({
            code: typeof saved?.[index]?.code === "string" ? saved[index].code : index === 3 ? initial : "",
            notes: typeof saved?.[index]?.notes === "string" ? saved[index].notes : ""
        })));
    }
    return draftCache.get(lessonId);
}

function questionFor(lesson, index) {
    if (index === 3) return {
        title: "运行本课示例",
        text: "点「运行」查看示例输出。可以改动一个输入，再观察结果如何变化。",
        label: "",
        hints: []
    };
    if (lesson.questions) return lesson.questions[index];
    return {
        title: labels[index],
        text: lesson.tasks[index],
        hints: [
            "先写下题目给出的输入和希望看到的输出。",
            "在本课示例中找出可以重用的一步，再用自己的数据写代码。",
            "运行后核对输出，记录你如何判断结果符合题意。"
        ],
        label: "运行输出与解题说明"
    };
}

function updateDraftCount() {
    const completed = readDrafts(activeLesson).slice(0, 3).filter(item => item.code.trim() || item.notes.trim()).length;
    get("draft-count").textContent = completed + " / 3 题有草稿";
    get("lesson-answer-status").textContent = completed ? "有草稿" : "待提交";
}

function showQuestion(index) {
    const question = questionFor(currentLesson(), index);
    const isExample = index === 3;
    const draft = readDrafts(activeLesson)[index];
    const context = activeLesson + ":" + index;
    const filename = "lesson-" + activeLesson + (isExample ? "-example" : "-exercise-" + (index + 1)) + ".py";
    activeQuestion = index;
    studio.setContext(context, filename);
    localFiles.setContext(context, filename);
    studio.setCode(draft.code, { silent: true });
    get("question-title").textContent = question.title;
    get("question-text").textContent = question.text;
    get("hint").open = false;
    get("hint").hidden = isExample;
    get("hint-steps").replaceChildren(...question.hints.map(hint => element("li", hint)));
    get("observations-label").textContent = question.label;
    get("observations-label").hidden = isExample;
    get("observations").hidden = isExample;
    get("observations").placeholder = isExample ? "" : "贴上输出，写下你的判断或思路。";
    get("observations").value = draft.notes;
    get("copy-fallback").hidden = true;
    get("editor-status").textContent = "草稿保存在当前浏览器";
    for (const [buttonIndex, button] of [...get("question-choice").children].entries()) {
        button.setAttribute("aria-pressed", String(index === buttonIndex));
    }
    studio.refresh();
}

function activateLesson(id) {
    if (!courses.has(id) || activeLesson === id) return;
    const course = courses.get(id);
    activeLesson = id;
    const lesson = currentLesson();
    const classState = get("lesson-class-status");
    get("lesson-select").value = id;
    get("today-title").textContent = course.title;
    get("active-path").textContent = course.stage.label + " / " + course.stage.name + " / 第 " + id + " 课";
    get("active-summary").textContent = lesson.summary || lesson.concept;
    get("practice-title").textContent = "第 " + id + " 课练习";
    classState.textContent = id === "01" ? "已讲解" : "可自学";
    classState.className = "pill " + (id === "01" ? "green" : "purple");
    get("lesson-concept").textContent = lesson.concept;
    get("lesson-use").textContent = lesson.use;
    get("lesson-demo").textContent = lesson.demo;
    get("lesson-explain").replaceChildren(...lesson.explain.map(line => element("li", line)));
    get("lesson-notes").open = id !== "01";
    get("lesson-notes").querySelector(".demo-block").open = false;
    try { localStorage.setItem("python-learning-active-lesson-v1", id); } catch {}
    showQuestion(0);
    updateDraftCount();
}

function showPage() {
    const destination = location.hash.slice(1);
    const selectedLesson = /^lesson-(\d{2})$/.exec(destination);
    if (selectedLesson) activateLesson(selectedLesson[1]);
    const current = Object.hasOwn(pages, destination) ? destination : "today";
    for (const page of Object.keys(pages)) get(page).hidden = page !== current;
    for (const item of document.querySelectorAll("[data-page]")) {
        if (item.dataset.page === current) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
    }
    get("page-label").textContent = current === "today" && selectedLesson ? "自由学习" : pages[current];
    if (current === "today") studio.refresh();
    if (destination === "practice") {
        requestAnimationFrame(() => {
            get("practice").scrollIntoView({ block: "start" });
            get("practice").focus({ preventScroll: true });
        });
    } else if (destination === "main") get("main").focus();
    else window.scrollTo(0, 0);
}

function renderCourses() {
    for (const [stageIndex, stage] of stages.entries()) {
        const detail = element("details");
        detail.className = "panel stage";
        detail.open = stageIndex === 0;
        const title = element("summary");
        const label = element("span");
        label.append(element("strong", stage.name), element("small", stage.week));
        title.append(label);
        detail.append(title);
        const rows = courseRows.filter(course => course.stage === stage);
        if (rows.length) {
            const group = element("optgroup");
            group.label = stage.name;
            const list = element("ol");
            list.className = "course-list";
            for (const course of rows) {
                const option = element("option", course.id + " · " + course.title);
                option.value = course.id;
                group.append(option);
                const row = element("li");
                const link = element("a", course.title);
                link.href = "#lesson-" + course.id;
                link.className = "text-link";
                if (course.id === "01") {
                    const badge = element("span", "已讲解");
                    badge.className = "pill green";
                    row.append(element("code", course.id), link, badge);
                } else row.append(element("code", course.id), link);
                list.append(row);
            }
            get("lesson-select").append(group);
            detail.append(list);
        } else {
            const link = element("a", "打开实战项目");
            link.href = "#projects";
            link.className = "text-link";
            const note = element("p");
            note.className = "stage-note";
            note.append(link);
            detail.append(note);
        }
        const checkpoint = element("p", "阶段测试 · " + stage.test);
        checkpoint.className = "stage-note";
        detail.append(checkpoint);
        get("course-stages").append(detail);
    }
}

function renderProjects() {
    for (const [stage, title, description] of projects) {
        const card = element("article");
        card.className = "panel";
        const stageLabel = element("p", stage);
        stageLabel.className = "eyebrow";
        card.append(stageLabel, element("h3", title), element("p", description));
        get("project-list").append(card);
    }
}

function saveDraft() {
    const items = readDrafts(activeLesson);
    items[activeQuestion] = { code: studio.readCode(), notes: get("observations").value };
    updateDraftCount();
    try {
        localStorage.setItem("python-learning-lesson-" + activeLesson + "-drafts-v1", JSON.stringify(items));
        get("editor-status").textContent = "草稿已保存在当前浏览器";
    } catch {
        get("editor-status").textContent = "当前浏览器无法保存草稿";
    }
}

async function copyAnswers() {
    const lessonId = activeLesson;
    const items = readDrafts(lessonId).slice(0, 3);
    const course = courses.get(lessonId);
    const lines = ["第 " + lessonId + " 课 · " + course.title];
    for (const [index, item] of items.entries()) {
        if (!item.code.trim() && !item.notes.trim()) continue;
        const question = questionFor(currentLesson(), index);
        lines.push("", (index + 1) + ". " + labels[index] + (question.title === labels[index] ? "" : " · " + question.title));
        if (item.code.trim()) lines.push("~~~python", item.code.trimEnd(), "~~~");
        const runOutput = studio.getOutput(lessonId + ":" + index, item.code);
        if (runOutput) lines.push("浏览器执行输出：", "~~~text", runOutput, "~~~");
        if (item.notes.trim()) lines.push(question.label + "：", item.notes.trim());
    }
    if (lines.length === 1) {
        get("editor-status").textContent = "先填写练习代码或观察，再复制作答";
        return;
    }
    const formatted = lines.join("\n");
    try {
        await navigator.clipboard.writeText(formatted);
        if (lessonId !== activeLesson) return;
        get("copy-fallback").hidden = true;
        get("editor-status").textContent = "已复制，可以贴回聊天";
    } catch {
        if (lessonId !== activeLesson) return;
        const copyBox = get("copy-text");
        copyBox.value = formatted;
        get("copy-fallback").hidden = false;
        copyBox.focus();
        copyBox.select();
        get("editor-status").textContent = "请手动复制选中的内容";
    }
}

for (const [index, label] of [...labels, "示例"].entries()) {
    const button = element("button", label);
    button.type = "button";
    button.addEventListener("click", () => showQuestion(index));
    get("question-choice").append(button);
}
get("code").addEventListener("input", saveDraft);
get("observations").addEventListener("input", saveDraft);
get("copy-answer").addEventListener("click", copyAnswers);
get("lesson-select").addEventListener("change", (event) => {
    location.hash = "lesson-" + event.target.value;
});
get("load-example").addEventListener("click", () => {
    showQuestion(3);
    if (location.hash !== "#practice") location.hash = "practice";
    else showPage();
});
window.addEventListener("hashchange", showPage);
renderCourses();
renderProjects();
let remembered;
try { remembered = localStorage.getItem("python-learning-active-lesson-v1"); } catch {}
const initialSelection = /^#lesson-(\d{2})$/.exec(location.hash)?.[1];
activateLesson(courses.has(initialSelection) ? initialSelection : courses.has(remembered) ? remembered : "01");
showPage();
