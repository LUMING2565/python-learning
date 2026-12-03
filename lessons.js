window.learningLessons = {
  "10": {
    "concept": "DataFrame（数据框）是 Pandas 的表格对象，按行保存记录、按列保存字段。read_csv() 从 CSV 返回数据框。",
    "use": "可把标注 CSV 读成表检查字段，也可用同类数据框处理 TTS 评分报表。",
    "demo": "from io import StringIO\nimport pandas as pd\nsource = StringIO('id,status\\n0007,合格\\n0008,不合格\\n')\ntable = pd.read_csv(source, dtype={'id': 'string'})\nprint(table.to_string(index=False))",
    "explain": [
      "导入内存文本流工具。",
      "导入 Pandas，别名为 pd。",
      "在内存中创建一份带列名的 CSV 文本。",
      "读取表格，为编号列指定字符串类型。",
      "转为无行索引的显示文本并打印。"
    ],
    "tasks": [
      "给示例增加一条记录。",
      "打印 table.shape 并说明两个数字分别代表什么。",
      "构造一份含编号、时长与复核状态的标注表，检查编号前导零是否保留。"
    ]
  },
  "11": {
    "concept": "Boolean mask（布尔掩码）为每行记录提供保留或排除的判断，可交给 loc 筛选。",
    "use": "可以按质检状态找回 ASR 不合格样本，也可以按最低时长过滤 TTS 录音。",
    "demo": "import pandas as pd\ntable = pd.DataFrame({'id': ['A01', 'A02'], 'status': ['合格', '不合格']})\nneeds_review = table['status'] == '不合格'\nprint(table.loc[needs_review, ['id', 'status']])",
    "explain": [
      "导入 Pandas。",
      "创建包含编号和状态的表。",
      "逐行比较状态，返回布尔序列。",
      "通过 loc 取出选中的行与列并显示。"
    ],
    "tasks": [
      "把筛选条件改为查看合格样本。",
      "增加一条满足条件的记录，再检查输出行数。",
      "补充时长列，找出既需复核又短于 1 秒的样本。"
    ]
  },
  "12": {
    "concept": "Group by（分组）按字段把记录放入各组。Aggregation（聚合）把每组缩成一行统计结果。",
    "use": "可按批次统计标注量，也可按说话人计算平均时长。",
    "demo": "import pandas as pd\ntable = pd.DataFrame({'batch': ['A', 'A', 'B'], 'duration': [1.2, 1.8, 2.0]})\nby_batch = table.groupby('batch')['duration'].agg(['count', 'mean'])\nprint(by_batch)",
    "explain": [
      "导入 Pandas。",
      "创建两个批次的三条录音。",
      "按 batch 分组，再对时长列统计有效值数量和均值。",
      "显示各组结果。"
    ],
    "tasks": [
      "加入一条 B 批次记录，再核对 B 的均值。",
      "将 count 换成 min，比较输出变化。",
      "构造两个批次的质检表，分别统计每批总量与不合格量。"
    ]
  },
  "13": {
    "concept": "Merge（合并）按共同字段对齐两张表。Left join（左连接）保留左表各行，并补上右表匹配信息。",
    "use": "可按编号合并 ASR 标注与复核结果，也可把同批 TTS 评分对齐音频元数据。",
    "demo": "import pandas as pd\nsamples = pd.DataFrame({'id': ['A01', 'A02'], 'duration': [1.1, 1.4]})\nreviews = pd.DataFrame({'id': ['A02'], 'status': ['合格']})\ncombined = samples.merge(reviews, on='id', how='left', validate='one_to_one')\nprint(combined)",
    "explain": [
      "导入 Pandas。",
      "创建录音元数据表。",
      "创建只有一条结果的复核表。",
      "按 id 左连接，并验证两表编号各自唯一。",
      "显示结果，检查未匹配字段。"
    ],
    "tasks": [
      "增加 A01 的复核记录，看看缺失项是否消失。",
      "改用 inner 合并并比较行数。",
      "合并一份标注样本表和一份复核表，找出仍没有复核结果的编号。"
    ]
  },
  "14": {
    "concept": "Matplotlib 用来绘图。Bar chart（柱状图）用柱子高度比较不同类别的数值。",
    "use": "可比较两个批次的待复核数量，也可用柱状图展示不同音色的平均主观评分。",
    "demo": "import matplotlib.pyplot as plt\nbatches = ['Batch A', 'Batch B']\nreview_counts = [3, 7]\nplt.bar(batches, review_counts)\nplt.ylabel('Items to review')\nplt.show()",
    "explain": [
      "导入绘图模块并命名为 plt。",
      "保存横轴的批次名。",
      "保存对应的复核计数。",
      "绘制柱状图。",
      "设置纵轴名称。",
      "显示当前图形。"
    ],
    "tasks": [
      "添加第三个批次并核对柱子数。",
      "改变批次顺序并检查数据是否仍然对应。",
      "用两批 TTS 质检统计绘制不合格数量图，说明不同批次样本数对解读的影响。"
    ]
  },
  "15": {
    "concept": "SQL（结构化查询语言）常用来筛选与汇总表格。用 SELECT 选字段，WHERE 指定要保留的记录。",
    "use": "可以查询待复核的 ASR 样本，也可以按批次汇总 TTS 评分。示例使用 SQLite 内存数据库。",
    "demo": "import sqlite3\nwith sqlite3.connect(':memory:') as database:\n    database.execute('CREATE TABLE samples (id TEXT, status TEXT)')\n    database.executemany('INSERT INTO samples VALUES (?, ?)', [('A01', '合格'), ('A02', '不合格')])\n    result = database.execute('SELECT id FROM samples WHERE status = ?', ('不合格',))\n    print(result.fetchall())",
    "explain": [
      "导入 SQLite 模块。",
      "连接内存数据库，database 用于执行 SQL。",
      "创建两列示例表。",
      "为两行插入数据，问号位置用指定值填入。",
      "查询状态为不合格的样本编号。",
      "取出并显示查询得到的记录。"
    ],
    "tasks": [
      "改查合格样本的编号。",
      "修改 SELECT 同时返回编号与状态。",
      "给 ASR 质检表增加批次列，查询指定批次的不合格样本。"
    ]
  },
  "16": {
    "concept": "API（应用程序编程接口）规定客户端如何请求、服务如何响应。检查请求和响应字段能帮助定位批量调用失败。",
    "use": "ASR 可以接收音频编号并返回转写。TTS 可以接收文本和音色参数。示例用本地函数模拟 ASR 请求。",
    "demo": "def mock_asr(request):\n    return {'status': 200, 'data': {'audio_id': request['audio_id'], 'text': '请确认地址'}}\nrequest = {'audio_id': 'A001', 'language': 'zh'}\nresponse = mock_asr(request)\nprint(response['status'], response['data']['text'])",
    "explain": [
      "定义模拟服务，request 接收请求字典。",
      "返回带状态和转写的响应。",
      "为调用准备编号和语言。",
      "调用服务，得到响应字典。",
      "读取状态与转写并显示。"
    ],
    "tasks": [
      "修改请求编号，显示响应里的音频编号。",
      "给模拟响应增加耗时字段。",
      "为空编号设计失败响应，再展示如何读取失败原因。"
    ]
  },
  "17": {
    "concept": "JSON 用文本表示结构化数据。JSONL（JSON Lines）的每行独立表示一个 JSON 值。",
    "use": "可将每条模型评测结果保存成一行 JSONL。只有一组汇总指标时可保存为单个 JSON 对象。",
    "demo": "import json\nrecords = [{'id': 'A01', 'text': '请确认'}, {'id': 'A02', 'text': '已确认'}]\njsonl = '\\n'.join(json.dumps(record, ensure_ascii=False) for record in records)\nfor line in jsonl.splitlines():\n    record = json.loads(line)\n    print(record['id'], record['text'])",
    "explain": [
      "导入 json 标准库。",
      "准备两条带编号的记录。",
      "把每条记录编码成 JSON，用换行连接，保留中文。",
      "按行拆分并遍历。",
      "把本行 JSON 读回字典。",
      "显示这一行的编号与文本。"
    ],
    "tasks": [
      "增加一条样本并核对逐行输出。",
      "将整个列表直接编码成 JSON，并与逐行结构比较。",
      "将三条不同模型的评分写成 JSONL，使每条记录可回查样本编号。"
    ]
  },
  "18": {
    "concept": "CER（字符错误率）和 WER（词错误率）都是编辑距离除以参考序列长度，分别按字符和词计算。编辑距离是一段内容变成另一段所需的最少插入、删除、替换次数。",
    "use": "中文可先按字符比较。英文可先按空格拆词，比较 i agree 与 i really agree 时，预测多了一个词。",
    "demo": "def error_rate(reference, hypothesis):\n    if not reference:\n        raise ValueError('参考序列必须非空')\n    previous = list(range(len(hypothesis) + 1))\n    for i, ref_item in enumerate(reference, 1):\n        current = [i]\n        for j, hyp_item in enumerate(hypothesis, 1):\n            change = int(ref_item != hyp_item)\n            current.append(min(current[-1] + 1, previous[j] + 1, previous[j - 1] + change))\n        previous = current\n    return previous[-1] / len(reference)\nprint('CER', error_rate('去上海', '去上嗨'))\nprint('WER', error_rate('see you soon'.split(), 'see you later'.split()))",
    "explain": [
      "定义函数，参数是参考序列与预测序列。",
      "检查参考是否为空。",
      "没有分母时提示输入问题。",
      "初始化空参考变成预测各前缀的插入次数。",
      "逐个处理参考元素，i 从 1 起。",
      "参考前缀变成空预测需要删掉 i 个元素。",
      "逐个处理预测元素，j 从 1 起。",
      "相同元素保留的代价为 0，替换的代价为 1。",
      "寻找插入、删除、替换或保留中的最低代价。",
      "保存当前距离行，用于下一轮计算。",
      "完整序列的编辑距离除以参考序列长度。",
      "传入字符串，比较字符。",
      "split() 返回词列表，再比较单词。"
    ],
    "tasks": [
      "构造一次中文删除，手算 CER 后运行验证。",
      "构造一次英文插入，解释 WER 的分母。",
      "对一小批 ASR 样本先用原文算 CER，再统一清理标点后比较。"
    ]
  },
  "19": {
    "concept": "Accuracy（准确率）是预测正确的占比。F1 用精确率和召回率的调和平均衡量你指定的正类。",
    "use": "语音质检可把「需复核」当正类，VAD 语音活动检测也可把「有人声」当正类。",
    "demo": "truth = [1, 0, 1, 0, 0]\nprediction = [1, 1, 0, 0, 0]\npairs = list(zip(truth, prediction))\naccuracy = sum(actual == predicted for actual, predicted in pairs) / len(pairs)\ntp = pairs.count((1, 1))\nfp = pairs.count((0, 1))\nfn = pairs.count((1, 0))\ndenominator = 2 * tp + fp + fn\nf1 = 2 * tp / denominator if denominator else 0.0\nprint('Accuracy', accuracy, 'F1', f1)",
    "explain": [
      "参考标签中 1 表示正类。",
      "模型预测标签。",
      "zip() 将等长标签按位置配对，list() 保存这些对。",
      "样本对的正确数量除以总量。",
      "计算真阳性，预测为正且确实为正。",
      "计算假阳性，将负类误判为正。",
      "计算假阴性，将正类漏判为负。",
      "计算正类 F1 的分母。",
      "用正类计数算 F1，示例约定零分母时返回 0.0。",
      "显示两个指标。"
    ],
    "tasks": [
      "修正一条错误预测并验证准确率变化。",
      "指出一条误报、一条漏报各对应哪条数据。",
      "设计正类稀少的复核数据，比较全判负与有检出的两种模型。"
    ]
  },
  "20": {
    "concept": "Prompt（提示词）是模型接收的任务说明与输入。评分时要明确规则、样本边界和输出字段。",
    "use": "可评估 ASR 转写是否漏掉地名，也可要求模型将 TTS 听感反馈归类。",
    "demo": "rubric = '若转写保留参考文本的关键信息，给 1 分，否则给 0 分。'\nreference = '请在上海站下车。'\nhypothesis = '请在车站下车。'\nprompt = f'{rubric}\\n参考：{reference}\\n转写：{hypothesis}\\n请输出 score 和 reason。'\nprint(prompt)",
    "explain": [
      "写清两档评分规则。",
      "存放参考文本。",
      "存放模型预测。",
      "将规则和两条文本组装并指定输出字段。",
      "打印即将交给模型的提示词。"
    ],
    "tasks": [
      "替换成另一对文本并检查生成内容。",
      "添加 evidence 字段，说明它与 reason 的分工。",
      "设计 TTS 三档评分提示词，说明档位边界、输出字段与一个边界例子。"
    ]
  },
  "21": {
    "concept": "Batch evaluation（批量评测）用同一流程处理多条样本。每项结果保留编号和状态，便于比较与回查。",
    "use": "ASR 模型对比用样本编号对齐输出。TTS 测试还能保留失败文本与错误原因。",
    "demo": "samples = [{'id': 'A01', 'text': '请确认'}, {'id': 'A02', 'text': ''}]\nresults = []\nfor sample in samples:\n    text = sample['text'].strip()\n    if text:\n        result = {'id': sample['id'], 'status': 'ok', 'length': len(text)}\n    else:\n        result = {'id': sample['id'], 'status': 'error', 'reason': '输入为空'}\n    results.append(result)\nprint(results)",
    "explain": [
      "准备两条样本，第二条文本为空。",
      "创建结果列表。",
      "依次处理每条样本。",
      "清理文本两端空白。",
      "检查清理后是否有内容。",
      "有内容时用字符数模拟评测结果。",
      "处理缺失文本的情况。",
      "保存失败编号和原因。",
      "将本条结果追加到列表。",
      "显示批次完整输出。"
    ],
    "tasks": [
      "增加一条纯空格样本，预测后再运行。",
      "给每条结果加上模型名。",
      "模拟四条 ASR 推理并包含一次失败，展示成功数、失败数和完整回查记录。"
    ]
  },
  "22": {
    "concept": "Sample rate（采样率）是每秒每个声道的采样次数。WAV 的时长可用帧数除以采样率计算。",
    "use": "可检查 ASR 录音是否满足格式规格，也可在实验语音学中先区分正常时长与异常录音。",
    "demo": "import io\nimport wave\nbuffer = io.BytesIO()\nwith wave.open(buffer, 'wb') as audio:\n    audio.setparams((1, 2, 8000, 0, 'NONE', 'not compressed'))\n    audio.writeframes(bytes(800))\nbuffer.seek(0)\nwith wave.open(buffer, 'rb') as audio:\n    rate = audio.getframerate()\n    frames = audio.getnframes()\n    print(rate, frames, frames / rate)",
    "explain": [
      "导入内存数据流工具。",
      "导入 PCM WAV 读写模块。",
      "建一个可当作临时文件使用的内存字节流。",
      "以写入模式打开 WAV。",
      "设为单声道、每采样 2 字节、8000 Hz 和无压缩。",
      "写入 800 个零字节模拟静音。",
      "回到文件开头，准备再次读取。",
      "打开已生成的 WAV。",
      "取出采样率。",
      "取出帧数。",
      "显示采样率、帧数和时长。"
    ],
    "tasks": [
      "将采样率改为 16000，观察时长。",
      "将静音改成 0.1 秒并验证时长。",
      "设计一批 WAV 的元数据检查表，为一条录音提取需要的字段。"
    ]
  },
  "23": {
    "concept": "Automation script（自动化脚本）按明确的输入、规则和输出重复完成同一项工作。",
    "use": "可以每天生成 ASR 复核清单，也可以每周按同一口径汇总 TTS 质检结果。",
    "demo": "def build_report(records):\n    needs_review = [row['id'] for row in records if row['status'] != '合格']\n    return {'total': len(records), 'needs_review': needs_review}\nrecords = [{'id': 'A01', 'status': '合格'}, {'id': 'A02', 'status': '不合格'}]\nreport = build_report(records)\nprint(report)",
    "explain": [
      "定义函数，参数 records 接收一批记录。",
      "收集状态不是合格的编号。",
      "返回含总量和待复核编号的字典。",
      "准备两个测试样本。",
      "调用函数并保存报告。",
      "显示结果以便核对。"
    ],
    "tasks": [
      "增加一条不合格记录并核对输出。",
      "添加合格数量字段，用空列表检查结果。",
      "改成读取 ASR 标注 CSV 的脚本，用同一份数据连跑两次核对结果。"
    ]
  },
  "01": {
    "concept": "Variable（变量）是引用值的名字。Assignment（赋值）把名字与值关联。str 是字符串，int 是整数，float 是浮点数，bool 是布尔值。",
    "use": "用字符串保留录音编号的前导零。采样率和时长会参与统计，复核状态用来表示是否完成。",
    "demo": "sample_id = \"0007\"\nsample_rate_hz = 16000\nduration_seconds = 1.25\npassed_qc = True\nprint(sample_id, sample_rate_hz, duration_seconds, passed_qc)\nprint(type(sample_id), type(sample_rate_hz), type(duration_seconds), type(passed_qc))",
    "explain": [
      "编号用引号保存原样。",
      "用整数保存以 Hz 为单位的采样率。",
      "时长带小数，单位是秒。",
      "True 表示通过质检，QC 是质量控制。",
      "print() 接收四个值并显示，返回 None。",
      "type() 每次返回一个值的类型，外层 print() 显示四个类型。"
    ],
    "tasks": [],
    "summary": "给语音样本的信息起名，按字段的用途选择类型，再用 Python 核对。",
    "questions": [
      {
        "title": "给值起名",
        "text": "一批录音有 36 条，平均时长是 2.75 秒。自己起两个变量名保存这两个值。先预测它们的类型，再用 Python 打印值和类型，核对实际输出。",
        "hints": [
          "给两个值各取一个能说明用途的名字。",
          "想一想每个值是否带小数，先写下预测。",
          "用 print() 显示值，用 type() 核对类型。"
        ],
        "label": "类型预测与实际输出"
      },
      {
        "title": "比较类型",
        "text": "同样是采样率 24000，一个变量用带引号的写法赋值，另一个用不带引号的写法。分别打印两个值和它们的类型。你观察到了什么？从保存脚本到看到这次的新输出，你做了哪个动作？",
        "hints": [
          "用两个变量区分写法。",
          "分别比较显示值与类型。",
          "想一想编辑器和解释器各做了什么。"
        ],
        "label": "实际输出与观察"
      },
      {
        "title": "记录一条 ASR 复核样本",
        "text": "样本编号固定为五位，原始编号是 00128。音频时长是 0.84 秒，转写文本是「请确认地址」，人工复核尚未完成。给四项信息各起一个变量名，打印值和类型，并解释为什么这样保存编号和复核状态。",
        "hints": [
          "想一想哪些信息要保留原样。",
          "判断复核字段要表达怎样的状态。",
          "运行后核对编号是否仍有五位。"
        ],
        "label": "实际输出与类型选择理由"
      }
    ]
  },
  "02": {
    "concept": "String（字符串）保存转写、编号等文本。字符串方法会返回处理后的字符串，可以给结果起新名字。",
    "use": "ASR 质检可用 strip() 清理转写首尾空白。TTS 稿件可用 replace() 统一全角空格。",
    "demo": "raw_text = '  请确认地址  '\nclean_text = raw_text.strip()\nprint(repr(raw_text), repr(clean_text))",
    "explain": [
      "raw_text 保存原始转写。",
      "strip() 删除首尾空白，返回新字符串。",
      "repr() 返回带引号的可读表示，print() 显示处理前后的值。"
    ],
    "tasks": [
      "清理一段带首尾空格的文本，打印原文和结果。",
      "将「今天｜明天」里的分隔符替换为逗号。",
      "清理一条首尾有空格、句中混有全角空格的 ASR 转写，并保留原文。"
    ]
  },
  "03": {
    "concept": "List（列表）按顺序保存值，第一个位置是 0。Dictionary（字典）按键找到值。",
    "use": "可以用列表装多条 ASR 记录，每条用字典保存编号与状态。TTS 发音词典也可把术语映射到读法。",
    "demo": "samples = [{'id': 'ASR-01', 'status': '合格'}, {'id': 'ASR-02', 'status': '不合格'}]\nfirst = samples[0]\nprint(first['id'], first['status'])",
    "explain": [
      "创建列表，两个元素都是字典。",
      "下标 0 取第一条记录。",
      "按键取出编号与质检状态，并显示。"
    ],
    "tasks": [
      "创建包含三个编号的列表，取第二个。",
      "用字典保存采样率和编号，再按键显示采样率。",
      "组织两条 TTS 质检记录，每条有编号、文本和状态，显示第二条的编号与状态。"
    ]
  },
  "04": {
    "concept": "Conditional（条件判断）让程序选择要执行的代码。if 后的条件为真时执行其下的缩进代码。else 对应其他情况。",
    "use": "可以按时长决定 ASR 样本是否复核，也可以按转写文本是否为空判断是否需要补录。",
    "demo": "duration_seconds = 0.8\nif duration_seconds < 1.0:\n    print('待复核')\nelse:\n    print('时长通过')",
    "explain": [
      "记录时长，单位是秒。",
      "比较时长是否小于 1 秒。",
      "条件为真，显示待复核。",
      "进入条件为假的分支。",
      "显示时长通过。"
    ],
    "tasks": [
      "判断样本数是否达到 10 条。",
      "用刚好等于阈值的输入，检查条件走哪一支。",
      "标注规则要求 1 到 15 秒且包含边界，用 0.8、1、15、16 秒核对判定。"
    ]
  },
  "05": {
    "concept": "Loop（循环）让一组操作重复执行。for 依次取一组数据中的元素，while 每轮先检查条件。",
    "use": "ASR 质检用 for 逐条扫样本。处理有限次数的重试时，可用 while 检查剩余次数。",
    "demo": "sample_ids = ['ASR-01', 'ASR-02']\nfor sample_id in sample_ids:\n    print(sample_id)\nchecks_left = 2\nwhile checks_left > 0:\n    print('剩余检查次数', checks_left)\n    checks_left = checks_left - 1",
    "explain": [
      "保存两个编号。",
      "每轮取一个编号赋给 sample_id。",
      "显示当前编号。",
      "设定待检查次数。",
      "每轮检查剩余次数是否大于零。",
      "显示当前剩余次数。",
      "扣掉一次。减到零后循环退出。"
    ],
    "tasks": [
      "用 for 打印三个录音编号。",
      "用 while 从 3 倒数到 1，检查退出时的计数。",
      "逐条扫描质检状态，数出不合格样本并在最后显示总数。"
    ]
  },
  "06": {
    "concept": "Function（函数）为一组操作起名字。Parameter（参数）代表输入，return 将结果交回调用处。",
    "use": "多条 ASR 转写可以共用同一个字符计数规则。TTS 时长也能用同一个函数统一从毫秒转成秒。",
    "demo": "def count_chars(text):\n    return len(text.strip())\nfirst_count = count_chars('  请确认地址  ')\nprint(first_count, count_chars('你好'))",
    "explain": [
      "定义函数，参数 text 接收一条转写。",
      "strip() 清理两端空白，len() 返回长度，return 交回长度。",
      "调用函数并保存返回值。",
      "再次调用同一函数，再显示两个计数。"
    ],
    "tasks": [
      "写一个接收秒数并返回毫秒数的函数。",
      "调用同一函数两次，把返回值相加。",
      "写一个录音最短时长检查函数，核对低于、等于、高于阈值的返回值。"
    ]
  },
  "07": {
    "concept": "File I/O（文件输入与输出）让程序从文件读数据、向文件写结果。Encoding（编码）指定文本的存储方式。",
    "use": "ASR 可以读取转写文件，TTS 可以输出质检摘要。这个示例在临时目录写入并读回 UTF-8 文本。",
    "demo": "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nwith TemporaryDirectory() as demo_folder:\n    file_path = Path(demo_folder) / 'asr_demo.txt'\n    file_path.write_text('请确认地址', encoding='utf-8')\n    print(file_path.read_text(encoding='utf-8'))",
    "explain": [
      "导入表示文件路径的 Path。",
      "导入临时目录工具。",
      "创建临时目录，离开代码块时清理。",
      "拼接目录与文件名。",
      "按 UTF-8 写入转写，返回写入字符数。",
      "按 UTF-8 读回字符串并显示。"
    ],
    "tasks": [
      "写入一条新转写，读回核对。",
      "写入两行文本，读回后检查换行。",
      "写入两条合成 ASR 记录，读回并核对编号与复核状态。"
    ]
  },
  "08": {
    "concept": "Exception（异常）报告程序运行时遇到的问题。try 包裹可能失败的操作，except 指明要处理的异常。",
    "use": "导入 ASR 标注时，采样率可能混入「16k」。读取 TTS 表时也可能遇到文件路径写错。针对不同异常能提供不同提示。",
    "demo": "raw_rate = '16k'\ntry:\n    sample_rate = int(raw_rate)\n    print(sample_rate)\nexcept ValueError:\n    print('采样率应填写整数，原值为', raw_rate)",
    "explain": [
      "保存读取到的原始字段。",
      "开始可能失败的代码块。",
      "尝试转换为整数。",
      "转换成功才显示采样率。",
      "处理转换遇到的 ValueError。",
      "输出便于回查的提示。"
    ],
    "tasks": [
      "分别试一条可转换和一条不可转换的样本数量。",
      "读取一个不存在的文件并捕获对应异常。",
      "转换 ASR 记录的采样率，失败时输出样本编号和原字段，再验证一条正常输入。"
    ]
  },
  "09": {
    "concept": "NumPy 的 ndarray（多维数组）方便对同一组数值执行运算。",
    "use": "可把一批录音时长转成毫秒，也可统计一批 TTS 评分的平均值。",
    "demo": "import numpy as np\nseconds = np.array([0.9, 1.2, 2.4])\nmilliseconds = seconds * 1000\nprint(milliseconds)\nprint(seconds.mean())",
    "explain": [
      "导入 NumPy，常用别名 np。",
      "array() 返回包含三个时长的数组。",
      "把数组每个元素乘以 1000。",
      "显示毫秒数。",
      "mean() 返回平均时长。"
    ],
    "tasks": [
      "增加一个录音时长并打印平均值。",
      "尝试用 max() 找出最大时长。",
      "用一批实验语音数据做秒与毫秒转换，核对最短、最长和平均时长。"
    ]
  }
};
