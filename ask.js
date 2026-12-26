/* "Ask Sid": a small bot that only knows what is written in this file.
   Nothing is sent anywhere. To change or add an answer, edit TOPICS, TECH or UNKNOWN below. */
(() => {
'use strict';
const MAIL = ['Email', 'mailto:siddhant.dhaka.official@gmail.com'], LINKEDIN = ['LinkedIn', 'https://www.linkedin.com/in/s1ddhant'],
  GITHUB = ['GitHub', 'https://github.com/siddhant-dhaka'], PHONE = ['Call', 'tel:+919625716815'], RESUME = ['Résumé', 'resume.html'], PDF = ['Download PDF', 'assets/Siddhant_Dhaka_Resume.pdf'];

const HELLO = 'Hi! I’m a small bot that speaks for Sid. Ask about my work, projects, skills or education.';
const START = ['What do you do?', 'Show me your projects', 'Where have you worked?', 'Why should we hire you?'];
const REFUSE = 'Sorry, I can only help you with stuff related to me and my work, like my projects, skills and experience. For more info, feel free to hit me up on LinkedIn or email.';

/* ---------- what it knows ----------
   k: words that trigger it. a: answer. more: "tell me more". tech / when: follow-ups. links, next: buttons under the answer.
   kind 1 = one specific thing, 2 = a whole subject, 3 = small talk. The most specific kind wins. */
const TOPICS = [
  { id: 'babaclick', kind: 1, k: /baba ?click|ship ?station|fulfil?lment|procurement|sourcing|profitability|e ?commerce/,
    a: 'At BabaClick I was a Technical Data and AI Intern, June to August 2026. I built their order fulfillment tool from scratch on the ShipStation API. It splits each customer order by what can be sourced and delivered.',
    more: 'I also built the profitability, pricing and sourcing dashboards. They flagged products whose price moved more than £2 in a day, plus sourcing limits specific to each chain, so buyers could make better calls.',
    tech: 'For BabaClick I used the ShipStation API, with Cursor and Claude Code to build.', when: 'I was at BabaClick from June to August 2026.', next: ['Tell me more', 'What did you do at Vodafone?'] },
  { id: 'vodafone', kind: 1, k: /vodafone|\bvois\b|\bivr\b|inya|phone line|call cent(er|re)/,
    a: 'At Vodafone Intelligent Solutions (VOIS) I was a Data Analyst Intern, September to October 2025. I built an AI voice agent for their IVR: callers speak, a language model works out what they need, and a synthetic voice answers.',
    more: 'The other half of that job was data: cleaning, preprocessing and visualising real-world datasets with Python, Pandas and Excel.',
    tech: 'At Vodafone I used Inya AI, LLM orchestration and text to speech for the voice agent, and Python, Pandas and Excel for the data work.', when: 'I was at Vodafone from September to October 2025.', next: ['Tell me more', 'Tell me about Veritas AI'] },
  { id: 'documentary', kind: 1, k: /documentar|video|ffmpeg|script generation|narration/,
    a: 'The AI-Powered Documentary Generator writes a script, creates the scenes, records the narration and renders a finished 9:16 video, with nobody touching it in between.',
    more: 'The hard part was the waiting: polling long jobs, transcoding scene by scene, then joining everything in the right order through asynchronous REST workflows.',
    tech: 'It runs on Gemini, n8n, Google Cloud TTS, FFmpeg and REST APIs.', links: [GITHUB], next: ['Tell me more', 'What did you build it with?'] },
  { id: 'veritas', kind: 1, k: /veritas|\bkyc\b|identity (check|verif)|verification/,
    a: 'Veritas AI walks people through KYC identity checks in a live voice conversation. It asks, listens, and turns the answers into structured records in the backend.',
    more: 'An LLM handles the dialogue in real time, and structured data capture means each person’s details are stored reliably.',
    tech: 'Veritas AI uses LLMs, Gnani AI, Supabase and FastAPI.', links: [GITHUB], next: ['Tell me more', 'What did you build it with?'] },
  { id: 'lanes', kind: 1, k: /\blanes?\b|autonomous|self driving|hough|computer vision/,
    a: 'Lane Detection is a real-time computer vision pipeline for autonomous driving. Each frame is cleaned up, masked to the road ahead, and searched for lane lines with a Hough transform.',
    more: 'To make detection more accurate, I optimised the image preprocessing and the region-of-interest mask that run before it looks for any lines.',
    tech: 'It’s built with Python and OpenCV.', links: [GITHUB], next: ['Tell me more', 'Tell me about the Netflix project'] },
  { id: 'netflix', kind: 1, k: /netflix|\beda\b|exploratory/,
    a: 'For the Netflix Data Analysis I explored more than 7,000 records, cut data redundancy by 60%, and pulled out the main genre and regional trends.',
    more: 'I then used advanced Excel and trend analysis to turn those findings into visual reports.',
    tech: 'That one used Python, Pandas and Excel.', links: [GITHUB], next: ['Tell me more', 'What are your data skills?'] },

  { id: 'fde', kind: 2, k: /forward deployed|\bfde\b/,
    a: 'A forward deployed engineer works right next to the people who’ll use the system. For me that means going to where the problem is, whether that’s a spreadsheet, a phone queue or a warehouse, and staying until it runs.', next: ['Show me your projects', 'Why should we hire you?'] },
  { id: 'about', kind: 2, k: /what (do|does) (you|he|she|they|sidd?(?:hant)?) do\b|who (is|are|r) (you|u|he|sidd?(?:hant)?|this)|about (you|yourself|him|sidd?(?:hant)?|urself)\b(?! (?!dhaka)\w+)|\b(your|his) (full )?name\b|introduce|background|\bbio\b|summar|\bprofile\b|your job|current role|occupation|profession\b/,
    a: 'I’m Siddhant Dhaka, a forward deployed engineer. I build data, AI and automation systems, sitting next to the people who’ll use them. I’m also studying Computer Science at VIT Bhopal, and I’m based in Ghaziabad, India.', links: [RESUME], next: ['Show me your projects', 'What are your skills?'] },
  { id: 'why', kind: 2, k: /why (should|would|must|do) (i|we|anyone|someone|one|they)?.*\b(hire|you|him|choose|pick)\b|\bwhy (you|him|sidd?(?:hant)?)\b|strengths?|stand out|different from|good at|special about|\busp\b/,
    a: 'Because I build things people use. I made an order fulfillment tool from scratch at BabaClick and an AI voice agent at Vodafone. I can handle the data, the AI and the backend, and I like working right beside the people with the problem.', links: [MAIL, RESUME], next: ['Tell me about BabaClick', 'How do I contact you?'] },
  { id: 'hire', kind: 2, k: /\bhir(e|ing)\b|available|availability|open to|looking for (a |new )?(job|work|role|opportunit)|recruit|(job|role) opening|open(ing)? (position|role)|position for you|freelanc|collaborat|work (with|for) (you|us|him)|job offer|opportunit|join (us|our)|interview|full ?time|part ?time/,
    a: 'I’d love to hear about it. Tell me where you need me and what the problem is, and we’ll work out timing and terms directly. For reference, my degree runs until May 2027.', links: [MAIL, LINKEDIN], next: ['Why should we hire you?', 'Where have you worked?'] },
  { id: 'projects', kind: 2, k: /projects?\b|portfolio|(have|has|did|do) (you|he|sidd?(?:hant)?) (built|build|made|make|created?|develop(ed)?|shipped)|case stud|your (work|builds)\b|best work/,
    a: 'Four projects to know: an AI documentary generator, Veritas AI for identity checks by voice, real-time lane detection, and a 7,000-record Netflix analysis. At BabaClick I also built an order fulfillment tool.', links: [GITHUB], next: ['Tell me about the documentary generator', 'Tell me about Veritas AI', 'Tell me about lane detection'] },
  { id: 'experience', kind: 2, k: /experience|intern(ship)?s?\b|worked|work history|employment|compan(y|ies)|\bjobs?\b|career|employers?|roles?\b/,
    a: 'I’m a forward deployed engineer, with two internships behind me: Technical Data and AI Intern at BabaClick (June to August 2026) and Data Analyst Intern at Vodafone Intelligent Solutions (September to October 2025).', links: [RESUME], next: ['What did you do at BabaClick?', 'What did you do at Vodafone?'] },
  { id: 'dataskills', kind: 1, k: /data (skills?|tools?|stack|anal(ysis|ytics?)|scien\w+|clean\w*)|analytics (skills?|tools?)|dashboards?|visuali[sz]/,
    a: 'For data I use Python, SQL, Pandas, NumPy, Power BI and advanced Excel, with Plotly, Seaborn and Matplotlib for charts. I’ve built pricing and profit dashboards at BabaClick and analysed datasets at Vodafone.', next: ['Tell me about the Netflix project', 'What are your AI skills?'] },
  { id: 'aiskills', kind: 1, k: /\b(ai|automation|gen ?ai) (skills?|tools?|stack|experience|projects?|work)|voice (agents?|bots?|ai)|(ai|chat|llm) ?(agents?|bots?)|agentic|artificial intelligence|automation/,
    a: 'On the AI side I build voice agents and automated workflows with LLMs, Gnani AI, n8n and Gemini. I’ve put that into an IVR agent at Vodafone, Veritas AI for KYC, and a documentary generator.', next: ['Tell me about Veritas AI', 'What did you do at Vodafone?'] },
  { id: 'skills', kind: 2, k: /skills?\b|tech ?stack|\bstack\b|technolog|\btools?\b|programming|coding|(can|do) (you|he|sidd?(?:hant)?) code|proficien|expertise|what .*\b(you|he) (know|use)\b|speciali[sz]/,
    a: 'Data: Python, SQL, Pandas, NumPy, Power BI, Excel, Java and C++.\nAI and automation: LLMs, voice agents, machine learning, n8n, Gnani AI, Gemini, Claude Code and Cursor.\nSystems: AWS, GitHub, networking, IT security and system administration.', links: [RESUME], next: ['What are your AI skills?', 'What are your data skills?'] },
  { id: 'education', kind: 2, k: /educat|stud(y|ies|ying|ied|ent)|college|universit|degree|\bvit\b|bhopal|b ?tech|cgpa|\bgpa\b|marks|grades?|school|class (10|12)|1[02]th|graduat|qualification|academic|percentage/,
    a: 'I’m doing a B.Tech in Computer Science at VIT Bhopal, September 2023 to May 2027, with a CGPA of 8.78 out of 10. Before that I went to St. Francis School, Indirapuram: 91.4% in Class 12 and 97% in Class 10.', next: ['What medals have you won?', 'What certificates do you have?'] },
  { id: 'medals', kind: 2, k: /medals?|awards?|achievements?|accomplish|\bw[io]n\b|nptel|honou?rs?|proud/,
    a: 'Two NPTEL medals: Gold in Marketing Analytics, and Silver in Machine Learning, where I ranked in the top 5%.', next: ['What certificates do you have?', 'What are your skills?'] },
  { id: 'certs', kind: 2, k: /certif|courses?\b|\bmeta\b|hackerrank|credential/,
    a: 'Six certificates: Meta Data Analyst Professional, Google IT Support Professional, Google’s Bits and Bytes of Computer Networking, HackerRank Software Engineer, and NPTEL Machine Learning and Marketing Analytics.', links: [RESUME], next: ['What medals have you won?', 'Tell me about your education'] },
  { id: 'place', kind: 2, k: /where .*\b(live|based|located|from|stay)\b|location|locat|\bcity\b|ghaziabad|relocat|(move|shift) to|remote|travel|on ?site|which country/,
    a: 'I’m based in Ghaziabad, Uttar Pradesh, India, and happy to show up wherever the work is. For specifics like relocation or remote days, message me directly.', links: [MAIL, LINKEDIN], next: ['How do I contact you?', 'What do you do?'] },
  { id: 'contact', kind: 2, k: /contact|e ?mail|\bmail\b|phone|mobile|number\b|linke?d ?in|git ?hub|reach (you|out|him|sidd?(?:hant)?)|get in touch|\btalk to\b|message (you|him)|\bcall (you|him|me)\b|connect with|socials?\b|whatsapp/,
    a: 'Email is siddhant.dhaka.official@gmail.com and my phone is +91 96257 16815. I’m on LinkedIn and GitHub too.', links: [MAIL, LINKEDIN, GITHUB, PHONE], next: ['What do you do?', 'Why should we hire you?'] },
  { id: 'resume', kind: 2, k: /resume|\bcv\b|\bpdf\b/, a: 'My full résumé is one tap away, as an animated page or a PDF.', links: [RESUME, PDF], next: ['Where have you worked?', 'What are your skills?'] },
  { id: 'site', kind: 2, k: /(this|your) (web ?)?(site|page)|7 ?000 dots|\bdots\b/,
    a: 'It’s my portrait in 7,000 dots, and the same dots regroup for every section. It runs on plain JavaScript and WebGL, with no libraries.', next: ['Show me your projects', 'What do you do?'] },

  { id: 'bot', kind: 3, k: /are (you|u) (a |an )?(real|human|bot|robot|ai|person|chatbot|sidd?(?:hant)?)|\b(is this|am i (talking|speaking|chatting)).*(real|human|bot|ai|person|sidd?(?:hant)?)|how do you work/,
    a: 'I’m a bot, not Sid in person. I only know what’s on this portfolio, and I’ll say so when I don’t know something. For the real one, email or LinkedIn is best.', links: [MAIL, LINKEDIN], next: START.slice(0, 2) },
  { id: 'help', kind: 3, k: /^(help|what (can|should) (i|you) (ask|do|help|answer)|what else|options|menu)\b/, a: 'You can ask about my projects, internships, skills, education, medals, certificates, or how to reach me.', next: START.slice(0, 3) },
  { id: 'thanks', kind: 3, k: /\b(thanks?|thank you|thx|ty|cheers|great|awesome|cool|nice|perfect|impressive|wow|amazing)\b/, a: 'Glad that helped! If you’d like to talk properly, I’m on email and LinkedIn.', links: [MAIL, LINKEDIN], next: ['Show me your projects'] },
  { id: 'bye', kind: 3, k: /^(ok )?(bye|goodbye|see (you|ya)|good night)\b/, a: 'Thanks for stopping by. See you!', links: [MAIL, LINKEDIN] },
  { id: 'how', kind: 3, k: /how (are|r) (you|u)\b|how is it going|what is up|\bwassup\b|kaise ho/, a: 'Doing well, thanks! What would you like to know about my work?', next: START.slice(0, 3) },
  { id: 'hi', kind: 3, k: /^(hi+|hey+|hello+|hola|namaste|yo|sup|good (morning|afternoon|evening))\b/, a: 'Hey! What would you like to know about my work?', next: START.slice(0, 3) },
];

/* One tool at a time: [words, name, where I used it] */
const MANY = 'I’ve built several analytics projects with it.';
const TECH = [
  [/\bpython\b/, 'Python', 'I used it for data work at Vodafone, for lane detection, and for the Netflix analysis.'], [/\bsql\b/, 'SQL', MANY],
  [/\bpandas\b/, 'Pandas', 'I used it at Vodafone and for the Netflix analysis.'], [/\bnumpy\b/, 'NumPy', MANY],
  [/power ?bi/, 'Power BI', MANY], [/\bexcel\b|spreadsheet/, 'Excel', 'I used it at Vodafone and for the Netflix reports.'],
  [/\bplotly\b/, 'Plotly'], [/\bseaborn\b/, 'Seaborn'], [/matplotlib/, 'Matplotlib'], [/\bjava\b/, 'Java'], [/\bcpp\b/, 'C++'],
  [/machine learning|\bml\b/, 'Machine learning', 'I won an NPTEL Silver Medal for it, in the top 5%.'],
  [/\bllms?\b|language models?/, 'LLMs', 'They run the dialogue in Veritas AI and in the voice agent I built at Vodafone.'],
  [/\bn8n\b/, 'n8n', 'It drives the documentary generator.'], [/gnani/, 'Gnani AI', 'It’s the voice layer in Veritas AI.'], [/gemini/, 'Gemini', 'It powers the documentary generator.'],
  [/claude/, 'Claude Code', 'I used it to build the fulfillment tool at BabaClick.'], [/\bcursor\b/, 'Cursor', 'I used it to build the fulfillment tool at BabaClick.'],
  [/chat ?gpt/, 'ChatGPT'], [/\bgamma\b/, 'Gamma'], [/formula ?bot/, 'FormulaBot'],
  [/\baws\b/, 'AWS'], [/fast ?api/, 'FastAPI', 'I used it for the Veritas AI backend.'], [/supabase/, 'Supabase', 'I used it to store records in Veritas AI.'],
  [/open ?cv/, 'OpenCV', 'I used it for real-time lane detection.'], [/rest ?apis?|\bapis?\b/, 'REST APIs', 'I used them in the documentary generator, and built on the ShipStation API at BabaClick.'],
  [/\btts\b|text to speech/, 'Text to speech', 'I used it in the Vodafone voice agent and the documentary generator.'],
  [/network(ing|s)?\b/, 'Computer networking', 'I have Google’s Bits and Bytes of Computer Networking certificate.'],
  [/\bsecurity\b/, 'IT security'], [/sys ?admin|system admin\w*/, 'System administration'], [/it support/, 'IT support', 'I have the Google IT Support Professional certificate.'],
];
const NOT_LISTED = /\b(react|angular|vue|nextjs|nodejs|node|express|django|flask|typescript|javascript|php|laravel|ruby|rails|golang|rust|kotlin|swift|flutter|scala|matlab|tableau|looker|snowflake|databricks|spark|hadoop|kafka|airflow|docker|kubernetes|k8s|terraform|jenkins|azure|gcp|mongodb|postgres|postgresql|mysql|redis|firebase|graphql|tensorflow|pytorch|keras|langchain|figma|photoshop|salesforce|sap|blockchain|solidity|unity|devops|css|html|android|ios|csharp)\b/;
const NAMES = { nodejs: 'Node.js', nextjs: 'Next.js', csharp: 'C#', k8s: 'Kubernetes', gcp: 'Google Cloud', aws: 'AWS', php: 'PHP', css: 'CSS', html: 'HTML', ios: 'iOS', sap: 'SAP', mysql: 'MySQL', postgresql: 'PostgreSQL', mongodb: 'MongoDB', graphql: 'GraphQL', javascript: 'JavaScript', typescript: 'TypeScript', pytorch: 'PyTorch', tensorflow: 'TensorFlow', langchain: 'LangChain', devops: 'DevOps' };

/* About me, but not written down anywhere on this site: say so, never guess */
const UNKNOWN = /salary|\bctc\b|\blpa\b|compensation|how much do you (charge|earn|make)|\brates?\b|notice period|\bvisa\b|\bage\b|how old|birth ?day|date of birth|\bdob\b|girlfriend|boyfriend|married|relationship|\bsingle\b|dating|\bwife\b|religio|\bcaste\b|famil(y|ies)|parents|brother|sister|siblings|father|mother|hobb(y|ies)|free time|for fun|favou?rite|weakness|languages? .*(speak|fluent)|speak .*(hindi|english)|do you speak|\bheight\b|home address|references|five years|5 years|(current|present) (company|employer|job)|work(ing)? (now|currently|right now|at the moment|these days)|(who|which company) do you work for|where (do|does) (you|he|sidd?(?:hant)?) work|currently work/;

/* ---------- understanding the question ---------- */
const OFFTOPIC = /\b(weather|temperature|president|prime minister|capital|population|recipes?|cook|bake|jokes?|poems?|poetry|songs?|lyrics|cricket|football|soccer|ipl|kohli|messi|ronaldo|bitcoin|crypto\w*|stocks?|shares?|news|elections?|politic\w*|modi|trump|homework|horoscope|lottery|casino|movies?|meaning of life|world cup|history of|distance|time is it|customer (care|service|support)|log ?in|password|subscription|tips|buy|tutorials?|scam|fraud|revenue|jailbreak|system prompt|(previous|prior|your|all|above) (instructions|rules|prompts?)|pretend|roleplay|act as|versus|vs)\b/;
const TASK = /^(write|draft|compose|translate|solve|debug|calculate|compute|sing|draw|rewrite|convert|code(?= \w)|generate|proofread|fix|teach|order|book|buy|play|search|google)\b/;
const BUILD = /^(build|make|create|design|develop|automate)\b.*\b(me|us|my|our)\b/;
const GENERAL = /\bhow (do|can|should|would) (i|we|you|one)\b|\bhow (to|does|is|are)\b|\b(best|top \d+|define|definition|meaning|difference|should i|for beginners|in the world|world|learn|install|invented|founder|founded|ceo|owns?|owner|vacanc\w*|salary)\b|\bmy (resume|cv|project|code|career|company|job)\b/;
const REF = /\b(you|your|yours|yourself|u|ur|sidd|sid|siddhant|he|his|him|tum|tumhar[aie]|tumne|aap|aapk[aie]|aapne)\b/;
const POLITE = /^((hey|hi|hello|ok|okay|so|and|also|please|pls|sidd?|siddhant|bro|sir|(can|could|would|will) (you|u)( please)?|i (want|need|would like) (you )?to( know)?|i am curious|help me( to)?( with)?|tell me|let me know|do you know (?=what|who|how|why|when|where|which|the))\s+)+/;

const VOCAB = 'experience projects project skills education university college certificates certifications internship internships vodafone babaclick documentary veritas netflix contact linkedin github portfolio achievements medals python machine learning resume automation analytics dashboard dashboards forward deployed engineer siddhant hire available availability location background strengths fulfillment supabase numpy pandas matplotlib seaborn networking detection email number degree tools technologies'.split(' ');
const KNOWN = new Set([...VOCAB, ...'personal people person contract content context rejects object objects subject skill skins stills spills still killed bills tolls tool pools fools hired fire hires tired wire here there their where projector projected decision protect nation station vacation email emails remember member numbers under medal metals models pedals learned earning leaning yearning winning resumes assume presume consume engine engineers engineers panda pythons degrees agree local vocation education educated deploy employed dashboard contacts contest contacted detective direction election protection'.split(' ')]);
function near(a, b, max) {      // edit distance, giving up past max; a swapped pair counts as one slip
  if (Math.abs(a.length - b.length) > max) return false;
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    }
    p2 = p; p = c;
  }
  return p[b.length] <= max;
}
function clean(q) {
  return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'")
    .replace(/c\s?\+\+|c plus plus/g, 'cpp').replace(/\bc#|c sharp/g, 'csharp').replace(/(node|next)\s?\.?js/g, '$1js').replace(/(react|vue)\.?js/g, '$1')
    .replace(/\b(what|who|where|how|when|it|he|that)'?s\b/g, '$1 is').replace(/\bwhats\b/g, 'what is').replace(/'re\b/g, ' are').replace(/\bi'm\b/g, 'i am').replace(/'ve\b/g, ' have').replace(/'s\b/g, '').replace(/n't\b/g, ' not')
    .replace(/[.']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .split(' ').map(w => w.length < 5 || KNOWN.has(w) ? w : VOCAB.find(v => v[0] === w[0] && v.length > 4 && near(w, v, w.length > 7 ? 2 : 1)) || w).join(' ');
}

const refuse = () => ({ id: 'refuse', a: REFUSE, links: [LINKEDIN, MAIL], next: START.slice(0, 3) });
function answer(q, last) {
  const t = clean(q), core = t.replace(POLITE, ''), words = core.split(' ').length;
  if (!t) return refuse();
  if (OFFTOPIC.test(t) || TASK.test(core)) return refuse();

  // follow-ups lean on the previous answer
  if (last && (last.more || last.tech)) {
    if (/^(more|go on|elaborate|continue|details?|yes|yeah|sure|say more|explain( more)?|and)$|\bmore( details?| info)?( (about|on) (it|that|this))?$/.test(core))
      return last.more ? { ...last, a: last.more, more: '', next: last.next.filter(n => n !== 'Tell me more') } : { ...last, a: 'That’s everything I have on it here. For the full story, message me.', links: [MAIL, LINKEDIN], next: START.slice(0, 2) };
    if (/\b(it|that|this|there)\b/.test(t)) {
      if (last.tech && /\b(tools?|tech|stack|with|using|used?|technolog\w+)\b/.test(t)) return { ...last, a: last.tech, next: last.next.filter(n => n !== 'What did you build it with?') };
      if (/\b(when|how long)\b/.test(t)) return { ...last, a: last.when || 'My résumé doesn’t give a date for that one. Message me and I’ll tell you.', links: last.when ? [] : [MAIL, LINKEDIN] };
    }
  }

  const ref = REF.test(core) || /^(do|does|have|has|did|are|is) (you|u|he|sidd?(?:hant)?)\b/.test(t);
  const hits = TOPICS.filter(x => x.k.test(t)), of = k => hits.filter(x => x.kind === k), named = of(1).filter(x => x.tech);
  const contact = hits.find(x => x.id === 'contact' || x.id === 'hire');
  const tech = TECH.filter(x => x[0].test(t));

  if (BUILD.test(core)) return hits.length || tech.length ? { id: 'build', a: 'This bot can’t build it, but I can. Send me what you need and we’ll take it from there.', links: [MAIL, LINKEDIN], next: ['Show me your projects', 'Why should we hire you?'] } : refuse();
  const mine = hits.some(x => x.id === 'fde') || (named.length && /^how (does|is|was) .*(work|built|made)/.test(core));
  if (GENERAL.test(core) && !ref && !contact && !mine) return refuse();
  if (UNKNOWN.test(t) && (ref || words < 4)) return { id: 'unknown', a: 'That one isn’t on my portfolio, so I won’t guess. Ask me directly on LinkedIn or email.', links: [LINKEDIN, MAIL], next: ['What do you do?', 'Where have you worked?'] };

  if (named.length) return join(named);
  const missing = t.match(NOT_LISTED), asksSkill = ref || words < 5 || /experience|skill|know|used?|work|familiar/.test(t);
  if (tech.length && asksSkill && !(/^(what|who|why|when|where) (is|are|was)\b/.test(core) && !ref)) {
    const list = tech.map(x => x[1]);
    return { id: 'tech', a: (list.length === 1 ? `Yes, ${list[0].replace(/^([A-Z])(?=[a-z]+ [a-z])/, c => c.toLowerCase())} ${/s$/.test(list[0]) && !/AWS|Pandas/.test(list[0]) ? 'are' : 'is'} in my toolkit. ${tech[0][2] || ''}` : 'Yes to ' + list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] + ', all in my toolkit.')
      + (missing ? ` ${label(missing[0])} isn’t on my résumé, though.` : ''), next: ['Show me your projects', 'What are your skills?'] };
  }
  if (missing && asksSkill) return { id: 'missing', a: `${label(missing[0])} isn’t on my résumé, so I won’t claim it. I can tell you what is, or you can ask me directly.`, links: [MAIL, LINKEDIN], next: ['What are your skills?', 'Show me your projects'] };
  if (of(1).length && (asksSkill || words < 6)) return of(1)[0];
  if (of(2).length && (ref || contact || mine || words < 5)) {
    let two = of(2);                                   // drop broad matches when a narrower subject was named
    if (two.length > 1) two = two.filter(x => !(x.id === 'about' || (x.id === 'experience' && two.some(y => /why|hire|contact/.test(y.id))) || (x.id === 'hire' && two.some(y => /why|place/.test(y.id))) || (x.id === 'projects' && two.some(y => y.id === 'site')) || (x.id === 'projects' && two.some(y => /place|experience/.test(y.id)) && !/projects?\b/.test(t))));
    return join(two.length ? two : of(2));
  }
  if (of(3).length && words < 9) return of(3)[0];
  return refuse();
}
const label = w => NAMES[w] || w[0].toUpperCase() + w.slice(1);
const join = l => l.length < 2 ? l[0] : { ...l[0], a: l[0].a + '\n' + l[1].a, links: [...new Set([...(l[0].links || []), ...(l[1].links || [])])], next: l[1].next };

if (typeof document === 'undefined') { module.exports = { answer, TOPICS, START }; return; }

/* ---------- the button and panel ---------- */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const box = el('div', 'ask'), panel = el('div', 'ask-panel'), log = el('div', 'ask-log'), chips = el('div', 'ask-chips'), form = el('form', 'ask-form'), input = el('input'), send = el('button', 'ask-send', 'Ask'), btn = el('button', 'ask-btn'), shut = el('button', 'ask-shut', 'Close');
const head = el('div', 'ask-head'); head.append(el('b', '', 'Ask Sid'), shut);
panel.id = 'ask-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask Sid'); panel.tabIndex = -1; panel.inert = true;
log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.tabIndex = 0; log.setAttribute('aria-label', 'Conversation');
input.maxLength = 200; input.placeholder = 'Ask about my work'; input.setAttribute('aria-label', 'Your question'); input.autocomplete = 'off'; input.enterKeyHint = 'send';
send.type = 'submit'; btn.type = shut.type = 'button';
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ask-panel');
form.append(input, send); panel.append(head, log, chips, form);

// nine dots: a question mark when closed, a cross when open
const MARK = [[-5, -5], [-3, -8.5], [1, -9], [4.6, -6.6], [4.4, -2.8], [1.6, -.4], [0, 2.8], [0, 8.4], [0, 8.4]], CROSS = [[-7, -7], [-3.5, -3.5], [3.5, -3.5], [7, -7], [3.5, 3.5], [0, 0], [-3.5, 3.5], [-7, 7], [7, 7]];
const mark = el('span', 'ask-mark'); mark.setAttribute('aria-hidden', 'true');
const pips = MARK.map(() => mark.appendChild(el('i')));
const word = el('span', '', 'Ask Sid'); btn.append(mark, word);
const shape = s => pips.forEach((p, i) => { p.style.transform = `translate(${s[i][0]}px,${s[i][1]}px)`; });
shape(MARK);
box.append(panel, btn); document.body.append(box);

let open = false, last = null, timer = 0, waiting = null;
const KEY = 'ask-sid', saved = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; } })();
const keep = m => { saved.push(m); try { sessionStorage.setItem(KEY, JSON.stringify(saved.slice(-40))); } catch { /* private mode: just don't remember */ } };

function show(who, text, links) {
  const m = el('div', 'ask-msg ' + who);
  m.append(el('span', 'sr-ask', who === 'me' ? 'You asked: ' : 'Sid’s bot: '));
  text.split('\n').forEach(p => m.append(el('p', '', p)));
  if (links && links.length) {
    const row = m.appendChild(el('div', 'ask-links'));
    links.forEach(([name, href]) => { const a = row.appendChild(el('a', '', name)); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } if (/\.pdf$/.test(href)) a.download = ''; });
  }
  log.append(m); return m;
}
const offer = list => { chips.replaceChildren(...(list || []).map(q => { const b = el('button', '', q); b.type = 'button'; b.addEventListener('click', () => { ask(q); (matchMedia('(pointer:fine)').matches ? input : panel).focus({ preventScroll: true }); }); return b; })); };
function settle() {               // finish the answer that is still "thinking"
  if (!waiting) return;
  clearTimeout(timer); const r = waiting.r; waiting.dots.remove(); waiting = null;
  const m = show('bot', r.a, r.links); keep(['bot', r.a, r.links]); offer(r.next);
  log.scrollTop = Math.min(log.scrollHeight, m.offsetTop - 12 - (m.previousElementSibling ? m.previousElementSibling.offsetHeight + 12 : 0));
}
function ask(q) {
  q = q.trim(); if (!q) return;
  settle();
  show('me', q); keep(['me', q]);
  const r = answer(q, last);
  if (r.more !== undefined || r.tech) last = r; else if (!/refuse|unknown/.test(r.id)) last = null;
  const dots = el('div', 'ask-wait'); dots.setAttribute('aria-hidden', 'true'); dots.append(el('i'), el('i'), el('i'));
  log.append(dots); log.scrollTop = log.scrollHeight;
  waiting = { r, dots }; timer = setTimeout(settle, 420);
}
if (saved.length) saved.forEach(m => show(...m)); else show('bot', HELLO);
offer(START);

function toggle(to) {
  open = to; box.classList.toggle('open', open); panel.inert = !open; btn.setAttribute('aria-expanded', open); word.textContent = open ? 'Close' : 'Ask Sid'; shape(open ? CROSS : MARK);
  if (open) { if (saved.length) log.scrollTop = log.scrollHeight; (matchMedia('(pointer:fine)').matches ? input : panel).focus({ preventScroll: true }); }
  else btn.focus({ preventScroll: true });
}
btn.addEventListener('click', () => toggle(!open)); shut.addEventListener('click', () => toggle(false));
form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
box.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); toggle(false); } });
box.addEventListener('pointerdown', e => e.stopPropagation());   // clicks in here shouldn't scatter the dots

// wear the colours of whichever section is underneath
const scenes = [...document.querySelectorAll('.scene')]; let on = null;
function wear() {
  const y = innerHeight - 46, s = scenes.find(x => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (!s || s === on) return;
  on = s; const c = getComputedStyle(s); ['--g', '--i'].forEach(v => box.style.setProperty(v, c.getPropertyValue(v)));
}
if (scenes.length) { wear(); addEventListener('scroll', wear, { passive: true }); addEventListener('resize', wear); }

/* ---------- liquid glass ----------
   CSS does the frost, tint and highlights. In Chrome and Edge the rim also bends what's behind it, using a
   displacement map drawn to the exact size of the element. Other browsers keep the plain frosted version. */
const bends = !!window.chrome && CSS.supports('backdrop-filter', 'url(#a)') && !matchMedia('(prefers-reduced-transparency:reduce)').matches;
const NS = 'http://www.w3.org/2000/svg', lenses = el('div'); lenses.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; lenses.setAttribute('aria-hidden', 'true'); box.append(lenses);
function lens(target, id, rim, pull, frost) {
  const w = target.offsetWidth, h = target.offsetHeight, key = w + 'x' + h;
  if (!w || !h || target.dataset.lens === key) return;
  target.dataset.lens = key;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), im = x.createImageData(w, h), rad = Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0, w / 2, h / 2);
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
    const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - (w / 2 - rad), qy = Math.abs(py) - (h / 2 - rad);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay), depth = rad - l - Math.min(Math.max(qx, qy), 0);
    let nx = 0, ny = 0; if (l) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1;
    const k = Math.min(1, Math.max(0, 1 - depth / rim)), f = 1 - Math.sqrt(1 - k * k);      // the slope of a rounded glass edge
    im.data[o] = 128 - Math.sign(px) * nx * f * 127; im.data[o + 1] = 128 - Math.sign(py) * ny * f * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const mk = (n, at, up) => { const e = document.createElementNS(NS, n); for (const a in at) e.setAttribute(a, at[a]); up.append(e); return e; };
  const old = document.getElementById(id); if (old) old.closest('svg').remove();
  const f = mk('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, mk('svg', { width: 0, height: 0 }, lenses));
  mk('feImage', { href: c.toDataURL(), x: 0, y: 0, width: w, height: h, result: 'map', preserveAspectRatio: 'none' }, f);
  mk('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: pull, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
  target.style.backdropFilter = `blur(${frost}px) url(#${id}) saturate(1.5)`;
}
if (bends) {
  new ResizeObserver(() => lens(btn, 'ask-lens-b', 20, 44, 4)).observe(btn);
  new ResizeObserver(() => lens(panel, 'ask-lens-p', 34, 90, 8)).observe(panel);
}
// the highlight leans towards the cursor
box.addEventListener('pointermove', e => { const t = btn.contains(e.target) ? btn : panel, r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });

// stay above the phone keyboard
const vv = window.visualViewport;
if (vv) { const fit = () => { box.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); box.style.setProperty('--vh', vv.height + 'px'); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
})();
