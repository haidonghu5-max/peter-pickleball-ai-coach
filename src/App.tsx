import { FormEvent, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  CheckCircle2,
  Dumbbell,
  Home,
  MessageCircle,
  Minus,
  PawPrint,
  Play,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  Wand2,
} from 'lucide-react';

type ChatMessage = {
  id: number;
  role: 'peter' | 'student';
  text: string;
};

type Team = 'blue' | 'red';

type Student = {
  name: string;
  swings: number;
  yesterdaySwings: number;
  heartRate: number;
  calories: number;
  practiceMinutes: number;
  kitchenFaults: number;
  badge: string;
  color: string;
};

type RuleTopic = {
  id: string;
  title: string;
  keywords: string[];
  sampleQuestion: string;
  answer: string;
  remember: string;
};

type StudentLevel = 'basic' | 'middle' | 'strong';

type AppPage = 'home' | 'pickles';

type PicklesScene = 'first' | 'second';

type DesignerGame = {
  levelLabel: string;
  difficulty: string;
  name: string;
  target: string;
  setup: string;
  rules: string;
  scoring: string;
  encouragement: string;
};

const quickPrompts = ['怎么发球更稳？', '帮我安排热身', '今天练合作接球', '计分规则提醒'];

const students: Student[] = [
  {
    name: '小明',
    swings: 86,
    yesterdaySwings: 66,
    heartRate: 118,
    calories: 142,
    practiceMinutes: 28,
    kitchenFaults: 1,
    badge: '挥拍小达人',
    color: '#18a999',
  },
  {
    name: '小宇',
    swings: 74,
    yesterdaySwings: 70,
    heartRate: 112,
    calories: 128,
    practiceMinutes: 25,
    kitchenFaults: 0,
    badge: '厨房区守规星',
    color: '#2b8cff',
  },
  {
    name: '安安',
    swings: 92,
    yesterdaySwings: 78,
    heartRate: 124,
    calories: 156,
    practiceMinutes: 31,
    kitchenFaults: 2,
    badge: '连续练习星',
    color: '#ff8c42',
  },
  {
    name: '乐乐',
    swings: 68,
    yesterdaySwings: 60,
    heartRate: 109,
    calories: 118,
    practiceMinutes: 22,
    kitchenFaults: 0,
    badge: '安全小队长',
    color: '#6c63ff',
  },
];

const buildStudentFeedback = (student: Student) => {
  const swingDelta = student.swings - student.yesterdaySwings;

  if (swingDelta > 0) {
    return `${student.name}今天挥拍次数比昨天增加了${swingDelta}次，进步很大！`;
  }

  if (student.kitchenFaults === 0) {
    return `${student.name}今天厨房区没有违例，规则意识非常棒！`;
  }

  return `${student.name}今天完成了${student.practiceMinutes}分钟练习，坚持得很认真！`;
};

const levelOptions: Array<{ id: StudentLevel; label: string; hint: string }> = [
  { id: 'basic', label: '基础弱', hint: '先练看球和接球' },
  { id: 'middle', label: '中等', hint: '加入方向和控制' },
  { id: 'strong', label: '能力强', hint: '挑战反应和配合' },
];

const designerGames: Record<StudentLevel, DesignerGame> = {
  basic: {
    levelLabel: '基础弱',
    difficulty: '低难度',
    name: '抛接球小游戏',
    target: '练习看球、移动到位和安全接球，让学生先建立球感。',
    setup: '两人一组，相距 2 到 3 米。每组一颗球，地上放两个彩色圆点作为站位。',
    rules: '一名同学轻轻把球抛给伙伴，伙伴用双手接住后再抛回去。连续成功 5 次后，可以后退一小步。',
    scoring: '连续接住 1 次得 1 分，掉球后重新从 0 开始。每组挑战 10 分。',
    encouragement: '太棒啦！眼睛先找到球，脚步跟上去，Peter 看见你越来越稳了！',
  },
  middle: {
    levelLabel: '中等',
    difficulty: '标准难度',
    name: '厨房区丁克对打',
    target: '练习轻轻过网、控制落点和理解厨房区规则。',
    setup: '两人隔网站在厨房区线后，网前放 3 个目标圈，左右各留出安全距离。',
    rules: '双方用轻拍把球送过网，球尽量落进目标圈。每次击球前先站稳，拍面像小门一样对准目标。',
    scoring: '球过网得 1 分，落进目标圈再加 1 分。连续来回 4 拍，全组加 2 分。',
    encouragement: '好控制！不是用大力气赢，是用聪明的小拍面把球送到好位置。',
  },
  strong: {
    levelLabel: '能力强',
    difficulty: '挑战难度',
    name: '厨房区截击挑战',
    target: '练习快速反应、网前截击和团队配合，同时注意不踩厨房线。',
    setup: '三人一组，一人喂球，两人在厨房区线后轮流截击。用标志盘标出不能踩的厨房线。',
    rules: '喂球同学轻送高一点的球，挑战同学在厨房区线后完成截击。截击后马上退回准备位，下一位接上。',
    scoring: '成功截击过网得 1 分，没有踩线再加 1 分。连续 3 次成功，全组获得 Peter 星星奖励。',
    encouragement: '反应真快！记住脚在线后，拍在身前，聪明又安全的截击最厉害！',
  },
};

const ruleKnowledgeBase: RuleTopic[] = [
  {
    id: 'serve',
    title: '发球规则',
    keywords: ['发球', '怎么发', '开球', '对角', '底线'],
    sampleQuestion: '发球要注意什么？',
    answer:
      '发球时站在底线后面，从下往上轻轻把球发出去。球要过网，并落到对面斜对角的发球区。发球前先看目标，再稳稳挥拍。',
    remember: '小口诀：站后面、往上送、打对角。',
  },
  {
    id: 'kitchen',
    title: '厨房区规则',
    keywords: ['厨房', '非截击区', '网前', '截击区', '小厨房'],
    sampleQuestion: '厨房区里可以打球吗？',
    answer:
      '厨房区就是网前那块区域。你可以进去接已经落地的球，但不能站在厨房区里把空中的球直接拍回去。球没落地时，厨房里不要抢拍。',
    remember: '小口诀：落地能进，空中不抢。',
  },
  {
    id: 'double-bounce',
    title: '双弹规则',
    keywords: ['双弹', '两弹', '双反弹', '弹一下', '落地一次'],
    sampleQuestion: '什么是双弹规则？',
    answer:
      '每一分开始后，发球过去要先在接球方场地弹一下；接球方打回来后，也要先在发球方场地弹一下。两边各弹一次以后，就可以打空中的球了。',
    remember: '小口诀：你弹一下，我弹一下，再开始抢快球。',
  },
  {
    id: 'score-11',
    title: '11分制',
    keywords: ['11分', '十一分', '比分', '计分', '几分赢', '赢球'],
    sampleQuestion: '11分制怎么算赢？',
    answer:
      '常见比赛是先到 11 分，并且领先对手 2 分的一队获胜。比如 11 比 9 可以赢，11 比 10 还要继续打，直到领先 2 分。',
    remember: '小口诀：先到 11，还要多 2。',
  },
  {
    id: 'line-fault',
    title: '踩线违例',
    keywords: ['踩线', '压线', '踩到底线', '脚踩线', '越线'],
    sampleQuestion: '发球时踩线怎么办？',
    answer:
      '发球的时候，脚不能踩到底线，也不能提前踩进场地里。等球发出去以后，再移动进场。比赛时踩线发球通常会被判违例。',
    remember: '小口诀：脚在线后，球先出去。',
  },
  {
    id: 'safety',
    title: '课堂安全提醒',
    keywords: ['安全', '危险', '捡球', '挥拍', '同学', '课堂'],
    sampleQuestion: '上课打匹克球怎么更安全？',
    answer:
      '挥拍前先看看旁边有没有同学。捡球时先说“我来捡”，不要突然冲到别人挥拍的地方。球滚到别的场地，要等别人停下来再去拿。',
    remember: '小口诀：先看人，再挥拍；先示意，再捡球。',
  },
];

const ruleFallbackAnswer =
  '这个问题我还在学习中。你可以问我：发球规则、厨房区规则、双弹规则、11分制、踩线违例，或者课堂安全提醒。';

const SCORE_LIMIT = 11;
const teamLabels: Record<Team, string> = {
  blue: '蓝队',
  red: '红队',
};

const getScoreLine = (nextScore: Record<Team, number>) =>
  `蓝队${nextScore.blue}分，红队${nextScore.red}分`;

const getWinningTeam = (nextScore: Record<Team, number>): Team | null => {
  if (nextScore.blue >= SCORE_LIMIT) return 'blue';
  if (nextScore.red >= SCORE_LIMIT) return 'red';
  return null;
};

const speakPeter = (text: string) => {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = 0.95;
  utterance.pitch = 1.12;
  window.speechSynthesis.speak(utterance);
};

type PicklesAnimationPageProps = {
  onBack: () => void;
  scene: PicklesScene;
  setScene: (scene: PicklesScene) => void;
};

function PicklesAnimationPage({ onBack, scene, setScene }: PicklesAnimationPageProps) {
  const isFirstScene = scene === 'first';
  const narration = isFirstScene
    ? '球还没落地，不能冲进厨房区哦！'
    : '球落地后，就可以进入厨房区啦！';

  return (
    <main className="app-shell pickles-shell">
      <nav className="app-nav" aria-label="页面导航">
        <button type="button" onClick={onBack}>
          <Home size={17} />
          返回首页
        </button>
        <button className="active" type="button">
          <PawPrint size={17} />
          Pickles 动画课
        </button>
      </nav>

      <section className="pickles-hero">
        <div>
          <p className="eyebrow">厨房区规则动画</p>
          <h1>Pickles 小狗学会等球落地</h1>
          <p className="hero-text">两幕小故事，让同学一眼看懂：球没落地不能冲进厨房区，球落地后就可以进入。</p>
        </div>
        <div className="pickles-peter-tip" aria-live="polite">
          <span className="mini-peter-ball" aria-hidden="true" />
          <div>
            <p>Peter 旁白</p>
            <strong>{narration}</strong>
          </div>
        </div>
      </section>

      <section className={`animation-stage scene-${scene}`} aria-label="Pickles 厨房区规则动画">
        <div className="scene-controls" role="group" aria-label="选择故事幕">
          <button className={isFirstScene ? 'active' : ''} type="button" onClick={() => setScene('first')}>
            <Play size={16} />
            第一幕：别急着冲
          </button>
          <button className={!isFirstScene ? 'active' : ''} type="button" onClick={() => setScene('second')}>
            <Play size={16} />
            第二幕：等球落地
          </button>
        </div>

        <div className="court-card">
          <div className="court-label start-label">Pickles 起点</div>
          <div className="court-label kitchen-label">厨房区</div>
          <div className="kitchen-zone" />
          <div className="kitchen-red-line">
            <span>厨房区红线</span>
          </div>
          <div className="net-line" />

          <div className="pickleball-motion" aria-label="匹克球">
            <span className="pickleball-hole one" />
            <span className="pickleball-hole two" />
            <span className="pickleball-hole three" />
          </div>

          <div className="bounce-mark" aria-hidden="true">
            落地
          </div>

          <div className="red-stop-sign" aria-hidden="true">
            停
          </div>

          <div className="pickles-dog" aria-label="小狗 Pickles">
            <span className="dog-tail" />
            <span className="dog-body" />
            <span className="dog-head">
              <span className="dog-ear" />
              <span className="dog-eye" />
              <span className="dog-nose" />
            </span>
            <span className="dog-leg front" />
            <span className="dog-leg back" />
            <span className="dog-name">Pickles</span>
          </div>
        </div>

        <div className="story-card">
          <div>
            <span>{isFirstScene ? '第一幕' : '第二幕'}</span>
            <h2>{isFirstScene ? 'Pickles 想冲进厨房区截击' : 'Pickles 等球落地再进入厨房区'}</h2>
          </div>
          <p>
            {isFirstScene
              ? '匹克球还在空中，Pickles 刚想冲线，红线马上亮起来提醒它停下。'
              : '这一次，匹克球先弹到地面，Pickles 再跑进厨房区，红线没有阻止它。'}
          </p>
          <strong>{narration}</strong>
        </div>
      </section>
    </main>
  );
}

function App() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [picklesScene, setPicklesScene] = useState<PicklesScene>('first');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: 'peter', text: '我是 Peter，一颗会观察课堂的匹克球。今天想练发球、接球，还是来个小游戏？' },
    { id: 2, role: 'student', text: 'Peter，我发球总是太高。' },
    { id: 3, role: 'peter', text: '试试“低抛、轻送、拍面朝目标”。先命中近处圆圈，再慢慢加距离。' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [ruleMessages, setRuleMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'peter',
      text: '欢迎来到规则问答！你可以问我“什么是双弹规则？”或者点下面的规则卡片。',
    },
  ]);
  const [ruleInput, setRuleInput] = useState('');
  const [activeRuleId, setActiveRuleId] = useState(ruleKnowledgeBase[0].id);
  const [score, setScore] = useState<Record<Team, number>>({ blue: 5, red: 3 });
  const [scoreAnnouncement, setScoreAnnouncement] = useState('蓝队5分，红队3分');
  const [studentLevel, setStudentLevel] = useState<StudentLevel>('basic');
  const [classReport, setClassReport] = useState(() => buildStudentFeedback(students[0]));
  const selectedDesignerGame = designerGames[studentLevel];
  const winner = getWinningTeam(score);

  const classSummary = useMemo(() => {
    const totalSwings = students.reduce((sum, student) => sum + student.swings, 0);
    const totalCalories = students.reduce((sum, student) => sum + student.calories, 0);
    const averageHeartRate = Math.round(students.reduce((sum, student) => sum + student.heartRate, 0) / students.length);
    const totalPracticeMinutes = students.reduce((sum, student) => sum + student.practiceMinutes, 0);

    return { averageHeartRate, totalCalories, totalPracticeMinutes, totalSwings };
  }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const nextId = messages.length + 1;
    setMessages((current) => [
      ...current,
      { id: nextId, role: 'student', text: trimmed },
      {
        id: nextId + 1,
        role: 'peter',
        text: '收到！我会把动作拆成“小目标”：先看球，再移动，最后轻轻把拍面送向目标。',
      },
    ]);
    setChatInput('');
  };

  const handleChatSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(chatInput);
  };

  const findRuleTopic = (question: string) => {
    const normalizedQuestion = question.toLowerCase();

    return ruleKnowledgeBase
      .map((topic) => ({
        topic,
        score: topic.keywords.filter((keyword) => normalizedQuestion.includes(keyword.toLowerCase())).length,
      }))
      .sort((a, b) => b.score - a.score)[0];
  };

  const askRuleQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const match = findRuleTopic(trimmed);
    const matchedTopic = match.score > 0 ? match.topic : undefined;
    const answer = matchedTopic
      ? `${matchedTopic.answer}\n${matchedTopic.remember}`
      : ruleFallbackAnswer;

    if (matchedTopic) {
      setActiveRuleId(matchedTopic.id);
    }

    setRuleMessages((current) => [
      ...current,
      { id: current.length + 1, role: 'student', text: trimmed },
      { id: current.length + 2, role: 'peter', text: answer },
    ]);
    setRuleInput('');
  };

  const handleRuleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askRuleQuestion(ruleInput);
  };

  const updateScore = (team: Team, value: number) => {
    if (winner && value > 0) return;

    const nextScore = {
      ...score,
      [team]: Math.min(SCORE_LIMIT, Math.max(0, score[team] + value)),
    };

    if (nextScore[team] === score[team]) return;

    const winningTeam = getWinningTeam(nextScore);
    const nextAnnouncement = winningTeam
      ? `比赛结束！${teamLabels[winningTeam]}获胜！`
      : getScoreLine(nextScore);

    setScore(nextScore);
    setScoreAnnouncement(nextAnnouncement);
    speakPeter(nextAnnouncement);
  };

  const resetScore = () => {
    const resetAnnouncement = '比分清零。蓝队0分，红队0分';

    setScore({ blue: 0, red: 0 });
    setScoreAnnouncement(resetAnnouncement);
    speakPeter(resetAnnouncement);
  };

  const generateClassReport = () => {
    const mostImprovedStudent = [...students].sort(
      (a, b) => b.swings - b.yesterdaySwings - (a.swings - a.yesterdaySwings),
    )[0];

    setClassReport(buildStudentFeedback(mostImprovedStudent));
  };

  if (activePage === 'pickles') {
    return (
      <PicklesAnimationPage
        onBack={() => setActivePage('home')}
        scene={picklesScene}
        setScene={setPicklesScene}
      />
    );
  }

  return (
    <main className="app-shell">
      <nav className="app-nav" aria-label="页面导航">
        <button className="active" type="button">
          <Home size={17} />
          Peter 首页
        </button>
        <button type="button" onClick={() => setActivePage('pickles')}>
          <PawPrint size={17} />
          Pickles 动画课
        </button>
      </nav>

      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">小学匹克球 AI 助教</p>
          <h1>Peter 陪你上体育课</h1>
          <p className="hero-text">会聊天、会计分、会生成小游戏，还能把学生运动数据变成一眼看懂的课堂反馈。</p>
          <div className="hero-actions">
            <button className="primary-action" type="button">
              <Sparkles size={18} />
              开始课堂
            </button>
            <button className="ghost-action" type="button">
              <CheckCircle2 size={18} />
              查看今日目标
            </button>
          </div>
        </div>

        <div className="peter-card" aria-label="Peter 虚拟头像区">
          <div className="status-pill">
            <Bot size={16} />
            Peter 在线
          </div>
          <div className="peter-avatar" aria-hidden="true">
            <span className="hole hole-one" />
            <span className="hole hole-two" />
            <span className="hole hole-three" />
            <span className="hole hole-four" />
            <span className="hole hole-five" />
            <span className="eye eye-left" />
            <span className="eye eye-right" />
            <span className="smile" />
          </div>
          <div className="speech-bubble">
            同学们，拍面像小门一样对准目标，球就更听话啦！
          </div>
        </div>
      </section>

      <section className="rules-zone" aria-label="匹克球规则问答">
        <div className="rules-intro">
          <div className="panel-heading">
            <span className="icon-badge coral">
              <BookOpen size={20} />
            </span>
            <div>
              <p>匹克球规则问答</p>
              <h2>Peter 用四年级能听懂的话讲规则</h2>
            </div>
          </div>
          <div className="rule-topic-grid" aria-label="规则知识库快捷入口">
            {ruleKnowledgeBase.map((topic) => (
              <button
                className={activeRuleId === topic.id ? 'active' : ''}
                key={topic.id}
                type="button"
                onClick={() => askRuleQuestion(topic.sampleQuestion)}
              >
                <span>{topic.title}</span>
                <small>{topic.sampleQuestion}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="rules-chat-card">
          <div className="rules-helper">
            <ShieldCheck size={18} />
            本地模拟知识库
          </div>
          <div className="rules-chat-feed">
            {ruleMessages.map((message) => (
              <div className={`message ${message.role}`} key={message.id}>
                <span>{message.role === 'peter' ? 'Peter' : '学生'}</span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>
          <form className="chat-form rule-form" onSubmit={handleRuleSubmit}>
            <input
              aria-label="输入匹克球规则问题"
              placeholder="比如：厨房区里能不能打空中球？"
              value={ruleInput}
              onChange={(event) => setRuleInput(event.target.value)}
            />
            <button aria-label="发送规则问题" type="submit">
              <Send size={18} />
            </button>
          </form>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="panel chat-panel" aria-label="聊天区">
          <div className="panel-heading">
            <span className="icon-badge mint">
              <MessageCircle size={20} />
            </span>
            <div>
              <p>Peter 聊天区</p>
              <h2>课堂提问和即时提示</h2>
            </div>
          </div>

          <div className="chat-feed">
            {messages.map((message) => (
              <div className={`message ${message.role}`} key={message.id}>
                <span>{message.role === 'peter' ? 'Peter' : '学生'}</span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>

          <div className="quick-row" aria-label="快捷问题">
            {quickPrompts.map((prompt) => (
              <button key={prompt} type="button" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleChatSubmit}>
            <input
              aria-label="输入想问 Peter 的问题"
              placeholder="问 Peter 一个课堂问题..."
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
            />
            <button aria-label="发送消息" type="submit">
              <Send size={18} />
            </button>
          </form>
        </article>

        <article className={`panel score-panel match-score-panel ${winner ? 'has-winner' : ''}`} aria-label="匹克球比赛计分器">
          <div className="panel-heading">
            <span className="icon-badge orange">
              <Trophy size={20} />
            </span>
            <div>
              <p>匹克球比赛计分器</p>
              <h2>蓝队 vs 红队 11 分制</h2>
            </div>
          </div>

          <div className="peter-score-callout" aria-live="polite">
            <span className="mini-peter-ball" aria-hidden="true" />
            <div>
              <p>Peter 自动报分</p>
              <strong>
                <Volume2 size={18} />
                {scoreAnnouncement}
              </strong>
            </div>
          </div>

          <div className="score-limit-pill">先到 11 分获胜</div>

          <div className="score-board">
            <div className={`team-card blue-team ${winner === 'blue' ? 'winner' : ''}`}>
              <span>蓝队</span>
              <strong>{score.blue}</strong>
              <small>目标 {SCORE_LIMIT} 分</small>
              <div className="score-controls">
                <button aria-label="蓝队减分" type="button" onClick={() => updateScore('blue', -1)}>
                  <Minus size={16} />
                </button>
                <button aria-label="蓝队加分" type="button" onClick={() => updateScore('blue', 1)} disabled={Boolean(winner)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className={`team-card red-team ${winner === 'red' ? 'winner' : ''}`}>
              <span>红队</span>
              <strong>{score.red}</strong>
              <small>目标 {SCORE_LIMIT} 分</small>
              <div className="score-controls">
                <button aria-label="红队减分" type="button" onClick={() => updateScore('red', -1)}>
                  <Minus size={16} />
                </button>
                <button aria-label="红队加分" type="button" onClick={() => updateScore('red', 1)} disabled={Boolean(winner)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="score-tools">
            <div className="score-progress" aria-label="11分制进度">
              <span style={{ width: `${(score.blue / SCORE_LIMIT) * 100}%` }} />
              <span style={{ width: `${(score.red / SCORE_LIMIT) * 100}%` }} />
            </div>
            <button className="reset-button" type="button" onClick={resetScore}>
              <RefreshCw size={17} />
              清零
            </button>
          </div>

          {winner && (
            <div className="winner-banner" role="status" aria-live="assertive">
              <div className="confetti" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <strong>比赛结束！</strong>
              <span>{teamLabels[winner]}达到 11 分，获得胜利！</span>
            </div>
          )}
        </article>

        <article className="panel game-panel designer-panel" aria-label="Peter 小游戏设计师">
          <div className="panel-heading">
            <span className="icon-badge violet">
              <Wand2 size={20} />
            </span>
            <div>
              <p>Peter 小游戏设计师</p>
              <h2>按学生水平自动生成小游戏</h2>
            </div>
          </div>

          <div className="level-selector" role="group" aria-label="选择学生水平">
            {levelOptions.map((option) => (
              <button
                className={studentLevel === option.id ? 'active' : ''}
                key={option.id}
                type="button"
                onClick={() => setStudentLevel(option.id)}
              >
                <strong>{option.label}</strong>
                <span>{option.hint}</span>
              </button>
            ))}
          </div>

          <div className="designer-card">
            <div className="designer-card-top">
              <div>
                <p>Peter 生成</p>
                <h3>{selectedDesignerGame.name}</h3>
              </div>
              <span>{selectedDesignerGame.levelLabel} · {selectedDesignerGame.difficulty}</span>
            </div>

            <div className="designer-field highlight">
              <Dumbbell size={18} />
              <div>
                <strong>训练目标</strong>
                <p>{selectedDesignerGame.target}</p>
              </div>
            </div>

            <div className="designer-field">
              <strong>场地布置</strong>
              <p>{selectedDesignerGame.setup}</p>
            </div>
            <div className="designer-field">
              <strong>游戏规则</strong>
              <p>{selectedDesignerGame.rules}</p>
            </div>
            <div className="designer-field">
              <strong>得分方式</strong>
              <p>{selectedDesignerGame.scoring}</p>
            </div>

            <div className="peter-cheer">
              <Star size={18} />
              <span>{selectedDesignerGame.encouragement}</span>
            </div>
          </div>
        </article>

        <article className="panel data-panel" aria-label="学生运动数据面板">
          <div className="panel-heading">
            <span className="icon-badge blue">
              <Activity size={20} />
            </span>
            <div>
              <p>学生运动数据面板</p>
              <h2>今日课堂运动表现</h2>
            </div>
          </div>

          <div className="summary-row">
            <div>
              <span>全班挥拍</span>
              <strong>{classSummary.totalSwings}</strong>
            </div>
            <div>
              <span>平均心率</span>
              <strong>{classSummary.averageHeartRate}</strong>
            </div>
            <div>
              <span>总卡路里</span>
              <strong>{classSummary.totalCalories}</strong>
            </div>
          </div>

          <div className="report-card" aria-live="polite">
            <span className="mini-peter-ball" aria-hidden="true" />
            <div>
              <p>Peter 课堂反馈</p>
              <strong>{classReport}</strong>
            </div>
            <button type="button" onClick={generateClassReport}>
              <Sparkles size={17} />
              生成课堂报告
            </button>
          </div>

          <div className="student-list">
            {students.map((student) => (
              <div className="student-data-card" key={student.name}>
                <div className="student-card-head">
                  <div className="student-name">
                    <span style={{ backgroundColor: student.color }}>{student.name.slice(0, 1)}</span>
                    <div>
                      <strong>{student.name}</strong>
                      <small>今日徽章：{student.badge}</small>
                    </div>
                  </div>
                  <span className="badge-chip">
                    <Star size={14} />
                    {student.badge}
                  </span>
                </div>

                <div className="metric-grid">
                  <div>
                    <span>挥拍次数</span>
                    <strong>{student.swings} 次</strong>
                  </div>
                  <div>
                    <span>心率</span>
                    <strong>{student.heartRate} bpm</strong>
                  </div>
                  <div>
                    <span>卡路里</span>
                    <strong>{student.calories} kcal</strong>
                  </div>
                  <div>
                    <span>练习时长</span>
                    <strong>{student.practiceMinutes} 分</strong>
                  </div>
                  <div>
                    <span>厨房区违例</span>
                    <strong>{student.kitchenFaults} 次</strong>
                  </div>
                </div>

                <div className="swing-progress" aria-label={`${student.name} 挥拍完成度`}>
                  <span style={{ width: `${Math.min(100, student.swings)}%`, backgroundColor: student.color }} />
                </div>

                <div className="student-feedback-line">
                  {buildStudentFeedback(student)}
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

export default App;
