// Star Shelf taxonomy: 10 shelves that work for any developer's stars.
// Used by the dashboard (browser) and scripts/build-catalog.mjs (GitHub Action).
(function (g) {
g.CATS = [
  ["sk", "Agent Skills & Prompts", "Setting up Claude Code, Codex or any agent: skills, CLAUDE.md files, system prompts, prompt packs."],
  ["ag", "AI Agents & Automation", "Building or running agents: agent frameworks, MCP, browser and computer use, workflow automation."],
  ["llm", "AI Models & Infra", "Running or wiring models: local LLMs, gateways and free APIs, fine-tuning, context tools."],
  ["media", "AI Media", "Making content: video editing and clipping, motion graphics in code, voice and speech, image, 3D and music generation."],
  ["ui", "UI & Design", "Building interfaces: React components, animation, icons, maps, 3D on the web, design tools and design skills."],
  ["code", "Coding Tools & Starters", "Starting or writing a project: coding agents, AI app builders, boilerplates, frameworks, repo helpers."],
  ["dev", "Dev Tools & Security", "Shipping and protecting a project: testing, security audits, analytics, feature flags, CMS, APIs and SDKs."],
  ["data", "Data, Scraping & Research", "Gathering information: scrapers, crawlers, deep research agents, PDF, OCR and Markdown parsing, datasets."],
  ["apps", "Open-Source Apps", "Ready-made apps to use or rebuild: ERP, CRM, invoicing, chat, meetings, delivery, gym, file sharing."],
  ["learn", "Learning & Inspiration", "Learning or browsing: courses, system design, awesome lists, trading experiments, curiosities."]
];

// Hand-sorted shelves for Meykiio's stars. Other users rely on RULES below.
g.MAP = {
  sk: `GoogleChrome/modern-web-guidance-src mjmirza/app-store-compliance anthropics/skills f/prompts.chat mattpocock/skills
    addyosmani/agent-skills hardikpandya/stop-slop anthropics/knowledge-work-plugins Imbad0202/academic-research-skills
    multica-ai/andrej-karpathy-skills coreyhaines31/marketingskills composio-community/awesome-codex-skills
    VoltAgent/awesome-agent-skills msitarzewski/agency-agents muratcankoylan/Agent-Skills-for-Context-Engineering
    obra/superpowers huggingface/skills snarktank/ai-dev-tasks asgeirtj/system_prompts_leaks
    x1xhlol/system-prompts-and-models-of-ai-tools contains-studio/agents jujumilk3/leaked-system-prompts
    richards199999/Thinking-Claude Jakeschincariol/instagram-agent-skill`,
  ag: `ag-ui-protocol/ag-ui n8n-io/nod simplexai-labs/linger superdesigndev/treg milind-soni/OpenMausBot
    vercel-labs/agent-desktop CopilotKit/openfuse CopilotKit/OpenDots langchain-ai/deepagents THU-MAIC/OpenMAIC
    Tencent/BrowserSkill career-ops-hq/career-ops citrolabs/ego-lite paperclipai/paperclip different-ai/openwork
    ruvnet/ruflo withastro/flue HKUDS/CLI-Anything Anil-matcha/suparagent NousResearch/hermes-agent multica-ai/multica
    openai/openai-agents-python WeaveMindAI/weft 666ghj/MiroFish WW-AI-Lab/openclaw-office bytedance/deer-flow
    alibaba/page-agent onyx-dot-app/onyx bytebot-ai/bytebot emcie-co/parlant agent0ai/agent-zero Fosowl/agenticSeek
    mindsdb/mindshub lobehub/lobehub simular-ai/Agent-S CopilotKit/CopilotKit bytedance/UI-TARS kortix-ai/CompanyOS
    FoundationAgents/OpenManus browser-use/browser-use FoundationAgents/MetaGPT gitroomhq/postiz-app
    activepieces/activepieces FlowiseAI/Flowise bytedance/flowgram.ai simstudioai/sim n8n-io/n8n langflow-ai/langflow
    TEN-framework/ten-framework Intervo/Intervo`,
  llm: `deepinsight/insightface AlexsJones/llmfit jingyaogong/minimind tashfeenahmed/freellmapi cheaper-inference/OmniRoute
    ollama/ollama google-ai-edge/gallery hiyouga/LlamaFactory xming521/WeClone headroomlabs-ai/headroom`,
  media: `kajisho5/ffmpeg-skill zhouxiaoka/autoclip Leonxlnx/cinetic motion-canvas/motion-canvas iart-ai/motion-skills
    kurbaitaev/ghost-editor AgriciDaniel/claude-shorts wquguru/cicada lemomo-ai/lemo-opuscar Vincentwei1021/anything2explainer
    alchaincyf/huashu-motion staryone/motlab kamilstanuch/Autocrop-vertical mutonby/openshorts
    Anil-matcha/AI-Youtube-Shorts-Generator nexu-io/openmotion Yuan-ManX/open-motion openai/whisper JuneYaooo/rea-video
    KittenML/KittenTTS debpalash/VoiceStudio CristianOlivera1/openvid OpenMontageInc/OpenMontage deepbeepmeep/WanGP
    microsoft/TRELLIS.2 deepfakes/faceswap heygen-com/hyperframes MisoLabsAI/MisoTTS SamurAIGPT/Vibe-Workflow
    supertone-oss-archive/supertonic moonshine-ai/moonshine fspecii/ace-step-ui jamiepine/voicebox OpenBMB/VoxCPM
    Anil-matcha/Open-Generative-AI NVIDIA/personaplex siddharthvaddem/openscreen fishaudio/fish-speech cjpais/Handy
    QuentinFuxa/WhisperLiveKit CorentinJ/Real-Time-Voice-Cloning resemble-ai/chatterbox 11cafe/jaaz denizsafak/abogen
    MeiGen-AI/MultiTalk hacksider/Deep-Live-Cam harry0703/MoneyPrinterTurbo CapSoftware/Cap`,
  ui: `recharts/recharts clauderic/dnd-kit emilkowalski/sonner dip/cmdk floating-ui/floating-ui magicuidesign/magicui
    nextlevelbuilder/ui-ux-pro-max-skill megh-bari/pattern-craft Nutlope/hallmark wheresryan22/anatomy meta/astryx
    kaankiziltug/logo-design-skill 0kzh/glisse Jakubantalik/thinking-orbs pmndrs/use-gesture elevenlabs/ui
    vercel-labs/json-render catdad/canvas-confetti steveruizok/perfect-freehand lochie/torph maplibre/maplibre-gl-js
    guillermolg00/morphicons basementstudio/scrollytelling justinhartman/ui-ux-design-library terkelg/awesome-creative-coding
    mrdoob/three.js mattdesl/canvas-sketch nateherkai/scroll-craft Alain00/blobatar nexu-io/open-design tt-a1i/archify
    penpot/penpot marceloprates/prettymaps google-labs-code/design.md Leonxlnx/taste-skill bergside/design-md-chrome
    VoltAgent/awesome-design-md PixiEditor/PixiEditor onlook-dev/onlook tailwindlabs/tailwindcss plasmicapp/plasmic
    webstudio-is/webstudio`,
  code: `fulldecent/swift-module-template ixartz/Next-js-Boilerplate vercel/next-forge ixartz/SaaS-Boilerplate
    unstablebuild/rune ethanniser/NextFaster kunchenguid/gnhf Egonex-AI/Understand-Anything abi/screenshot-to-code
    github/spec-kit ToolJet/ToolJet JCodesMore/ai-website-cloner-template Alishahryar1/free-claude-code RooCodeInc/Roo-Code
    tihiera/raincast vercel/kirimase yamadashy/repomix turbostarter/extro EinGuterWaran/awesome-opensource-boilerplates
    wasp-lang/open-saas inmve/free-ai-coding convex/chef humanlayer/humanlayer CodebuffAI/freebuff firecrawl/open-lovable
    openai/codex dyad-sh/dyad HKUDS/DeepCode Kilo-Org/kilocode google-gemini/gemini-cli anthropics/claude-code
    voideditor/void DioxusLabs/dioxus fuma-nama/fumadocs OpenHands/OpenHands AntonOsika/gpt-engineer stackblitz-labs/bolt.diy`,
  dev: `ChromeDevTools/chrome-devtools-mcp alibaba/open-code-review OWASP/wstg DZBuild-com/dzship vercel/turborepo
    Az0x7/vulnerability-Checklist elementalsouls/Claude-BugHunter test-bit-sys/dz-sandbox Unleash/unleash
    cloudflare/security-audit-skill microsoft/maker.js tkawen/shipping-dz morluto/rea e2e-inc/e2e repowise-dev/repowise
    usestrix/strix SnailSploit/Claude-Red vxcontrol/pentagi aquasecurity/trivy zaproxy/zaproxy cypress-io/cypress grafana/k6
    PostHog/posthog Z4nzu/hackingtool mukul975/Anthropic-Cybersecurity-Skills tw93/Pake DigitalPlatDev/FreeDomain
    KeygraphHQ/shannon sooryathejas/METATRON textbee/textbee HunxByts/GhostTrack strapi/strapi sherlock-project/sherlock
    public-apis/public-apis`,
  data: `apify/apify-mcp-server run-llama/liteparse edwardtay/awesome-scrapers jordan-gibbs/hyperresearch firecrawl/firecrawl
    D4Vinci/Scrapling yasserstudio/geoalgeria test-bit-sys/algeria-geo OpenRefine/OpenRefine Panniantong/Agent-Reach
    dgtlmoon/changedetection.io mvanhorn/last30days-skill SakanaAI/AI-Scientist microsoft/markitdown iamgio/quarkdown
    Alibaba-NLP/DeepResearch SkyworkAI/DeepResearchAgent ItzCrazyKns/Vane jdepoix/youtube-transcript-api MODSetter/SurfSense
    khoj-ai/khoj tesseract-ocr/tesseract`,
  apps: `potlakai/nus-desktop HeyPuter/everything test-bit-sys/algerie-open-source krishhgg/Insomnia ever-co/ever-gauzy
    melgarafael/DeskcommCRM howardchung/watchparty Shakir5665/gym-management-system mayerbalintdev/GYM-One
    TheChance101/beep-beep rush33/food-delivery NearbyShops/Nearby-Shops-Android-app emmanuelchucks/react-native-uber-clone
    offfahad/uber-clone pretix/pretix invoiceninja/invoiceninja localsend/localsend chatwoot/chatwoot
    Dinesh-Sowndar/flutter_billing_app pascalorg/editor telegramdesktop/tdesktop frappe/erpnext twentyhq/twenty frappe/hrms
    maybe-finance/maybe HeyPuter/puter pear-devs/pear-desktop Stirling-Tools/Stirling-PDF fastrepl/anarlog
    Zackriya-Solutions/meetily`,
  learn: `android/architecture-samples atechdotdev/prompt-to-product EvanLi/Github-Ranking donnemartin/system-design-primer
    Jakeschincariol/day-trader-skill nateherkai/roast-room hyprwm/Hyprland binhnguyennus/awesome-scalability
    xai-org/x-algorithm bilawalsidhu/gods-eye-view alsk1992/CloddsBot nautechsystems/nautilus_trader
    microsoft/Web-Dev-For-Beginners ripienaar/free-for-dev codecrafters-io/build-your-own-x HKUDS/Vibe-Trading
    selance/madeinalgeria geo-tp/ESP32-Bit-Pirate microsoft/AI-For-Beginners ByteByteGoHq/system-design-101
    owainlewis/awesome-artificial-intelligence rohitg00/ai-engineering-from-scratch st-tech/ppf-contact-solver
    Shubhamsaboo/awesome-llm-apps koala73/worldmonitor TauricResearch/TradingAgents ruvnet/RuView LadybirdBrowser/ladybird
    EnzeD/vibe-coding filipecalegario/awesome-vibe-coding automata/aicodeguide microsoft/generative-ai-for-beginners
    microsoft/ai-agents-for-beginners MunGell/awesome-for-beginners awesome-selfhosted/awesome-selfhosted sindresorhus/awesome
    DataExpert-io/data-engineer-handbook shadps4-emu/shadPS4 anthropics/courses Anduin2017/HowToCook ed-donner/llm_engineering
    patchy631/ai-engineering-hub practical-tutorials/project-based-learning vinta/awesome-python`
};

// Project tags the owner starts with (shown under Projects in the sidebar).
g.OWNER_TAGS = {
  Digitized: `DZBuild-com/dzship test-bit-sys/algerie-open-source test-bit-sys/dz-sandbox yasserstudio/geoalgeria
    test-bit-sys/algeria-geo tkawen/shipping-dz selance/madeinalgeria`
};

// Auto-sorter for anyone's stars: weighted patterns over name, description and topics.
// Tested against the 341 hand-sorted repos: about 75% land on the same shelf.
g.W = {
  sk: [[/\bskills?\b/,2],[/\bprompts?\b/,3],[/system prompts?/,4],[/claude\.?md|agents\.md|karpathy/,4],[/\bpersonas?\b|agency/,2],[/plugins? for|knowledge work/,2]],
  ag: [[/\bagents?\b|agentic/,1],[/\bmcp\b/,1],[/browser use|computer use|gui (interaction|agent)|desktop agent|personal agent|coworkers?/,4],[/workflow automation|\bautomation\b|n8n|zapier|workflows?\b/,3],[/multi-agent|swarm|orchestrat|agent framework|agent harness|harness/,3],[/chatbot|assistant|ai chat|voice ai|voice platform|conversational/,2]],
  llm: [[/\bllms?\b|language models?/,2],[/local llm|ollama|gguf|on-device|runs? on (your )?(hardware|cpu)|models? (that )?run/,4],[/fine-?tun|lora|train (your own )?\w* ?llm|from scratch/,4],[/gateway|free (llm|model|api)|providers?|endpoints?|openrouter/,3],[/compress|context engineering|tokens?\b/,2],[/face analysis|digital twin|ai clone/,4]],
  media: [[/\bvideos?\b|ffmpeg|clip(s|ping)?\b|shorts|reels|tiktok|youtube shorts/,4],[/motion (graphics|design)|launch films?|\bfilms?\b|animation|remotion|explainer/,4],[/\btts\b|text.to.speech|speech|voice clon|\bvoices?\b|audio|music|suno|subtitles|captions|audiobook/,4],[/screen ?record|loom|demos?\b|mockups?/,3],[/image (and|&) video|image gen|3d gen|structured latents|deepfake|face ?swap|talking/,4],[/canva|creative assistant/,3]],
  ui: [[/\bui\b|\bux\b|components?|design system|tailwind|css|react component/,3],[/\bdesign\b|logo|branding|figma|taste|anti-slop|slop/,3],[/animations?|confetti|gestures?|drag and drop|toast|command menu|loaders?|icons?|glass|patterns? and gradients/,3],[/maps?\b|3d|three|webgl|canvas|freehand|generative art|creative coding|diagrams?/,2],[/website builder|visual (builder|build)|webflow|2d (editor|needs)/,4],[/charts?|scrollytelling|scroll-driven/,3]],
  code: [[/coding agents?|agentic coding|code editor|\bide\b|terminal|claude code|codex|gemini cli|opencode|cursor|harnesses/,3],[/app builder|app generation|build full-stack|describe an app|prompt, run|website as|clone (and recreate )?any website|screenshot (to|and convert)|vibe/,4],[/boilerplate|starter|template|next\.?js|turborepo|monorepo|framework|docs framework|swift module|extension starter/,4],[/repository into|codebase|knowledge graph|spec|ai coding limit/,3]],
  dev: [[/securit|pentest|penetration|red.?team|offensive|vulnerab|bug.?hunt|bug bounty|hacking|appsec|owasp|osint|track location/,5],[/testing|test(ing)? framework|load test|e2e|cypress/,4],[/code review|code health|code quality|reverse engineer|devtools|debugging/,4],[/analytics|feature (flags|management)|cms|headless|domain|dns|sdk|free api|public apis|sms gateway|desktop app with one command|cnc|vector line/,3],[/build system|build tool/,3]],
  data: [[/scrap|crawl|extract data|web data/,5],[/research|scientific discovery|answering engine|search engine|ai search/,4],[/pdf|ocr|markdown|document parser|parse|convert(ing)? files/,3],[/transcript|change detection|monitoring|notebooklm|second brain|your docs|wilayas|communes|geographic data|messy data/,4]],
  apps: [[/alternative to|open[- ]source alternative|self-host|hostable|cloud os|internet computer/,3],[/\bcrm\b|\berp\b|invoic|billing|accounting|hr and payroll|helpdesk|live-chat|support desk|ticket shop|personal finance|business management|sales os/,5],[/gym|delivery app|food delivery|ride-sharing|uber clone|local shopping|semester|watch .* together|airdrop|file-sharing|messag(ing|e) app|telegram|music player|keeps your macbook|pdf application|edit pdfs|meeting|notepad|note taker|3d architecture/,5],[/rebuilding .* software/,4]],
  learn: [[/awesome|curated list|list of|a collection of|links to everything/,3],[/lessons|courses?|tutorials?|for beginners|learn\b|learning|roadmap|guide\b|interview|teach/,4],[/trading|stocks?|polymarket|markets?\b|backtesting|fintech/,4],[/emulator|wayland|compositor|browser engine|independent web browser|cook|satellite|geopolitic|wifi signals|esp32|physics|playstation|ranking|cad\b|vital sign/,4],[/system design|scalab/,4]]
};
g.classify = function (r) {
  const text=(r.name.replace(/[\/_-]/g," ")+" "+(r.description||"")+" "+(r.topics||[]).join(" ").replace(/-/g," ")).toLowerCase();
  const sc={};let best="learn",top=0;
  for(const [id,rs] of Object.entries(g.W)){let s=0;for(const [re,w] of rs){if(re.test(text))s+=w}sc[id]=s;}
  // skills are a format, not a domain: a domain shelf wins ties with sk
  if(sc.sk && Math.max(sc.media,sc.ui,sc.dev,sc.data,sc.learn,sc.code) >= sc.sk+1) sc.sk=0;
  // "agent" is everywhere: only win when nothing more specific scores close
  for(const id of ["sk","media","ui","dev","data","apps","learn","code","llm","ag"]){if(sc[id]>top){top=sc[id];best=id}}
  return best;
};

// GitHub list slug for each shelf (github.com/stars/<owner>/lists/<slug>), owner only.
g.LIST_SLUG = { sk: "agent-skills-prompts", ag: "ai-agents-automation", llm: "ai-models-infra", media: "ai-media", ui: "ui-design", code: "coding-tools-starters", dev: "dev-tools-security", data: "data-scraping-research", apps: "open-source-apps", learn: "learning-inspiration" };
})(typeof window !== "undefined" ? window : globalThis);
