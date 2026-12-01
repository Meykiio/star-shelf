// Single source of truth for Star Shelf: used by the dashboard (browser) and scripts/build-catalog.mjs (GitHub Action).
// 8 shelves, each with a "use when" rule written for AI agents.
(function (g) {
g.CATS = [
  ["sk", "Skills & Prompts", "Setting up Claude Code or any agent: skills, CLAUDE.md files, prompt packs, agent personas."],
  ["ag", "Agents & Automation", "Building agents: frameworks, MCP servers, browser and computer use, workflow automation."],
  ["ui", "UI & Design", "Building any interface: React components, animation libs, design tools, design skills, creative coding."],
  ["bd", "Build Stack & QA", "Starting or shipping a project: starters, coding agents, dev tools, analytics, testing, security audits."],
  ["ce", "Content Engine", "Making content: video editing and clipping, motion graphics in code, TTS and voice, AI image/video/music models."],
  ["dz", "Digitized DZ", "Algerian projects: Algerian shipping, geo and payment repos, plus open-source business apps to rebuild for Algeria."],
  ["rd", "Research & Data", "Gathering information: scrapers, crawlers, deep research agents, PDF/OCR/Markdown parsing, data cleaning."],
  ["le", "Learn & Explore", "Learning or inspiration: courses, system design, awesome lists, trading experiments, side curiosities."]
];

g.MAP = {
  sk: `GoogleChrome/modern-web-guidance-src mjmirza/app-store-compliance anthropics/skills f/prompts.chat
    mattpocock/skills addyosmani/agent-skills tt-a1i/archify hardikpandya/stop-slop
    anthropics/knowledge-work-plugins Imbad0202/academic-research-skills multica-ai/andrej-karpathy-skills
    coreyhaines31/marketingskills composio-community/awesome-codex-skills VoltAgent/awesome-agent-skills
    msitarzewski/agency-agents muratcankoylan/Agent-Skills-for-Context-Engineering obra/superpowers
    huggingface/skills snarktank/ai-dev-tasks asgeirtj/system_prompts_leaks
    x1xhlol/system-prompts-and-models-of-ai-tools contains-studio/agents jujumilk3/leaked-system-prompts
    richards199999/Thinking-Claude`,
  ag: `ChromeDevTools/chrome-devtools-mcp ag-ui-protocol/ag-ui n8n-io/nod simplexai-labs/linger potlakai/nus-desktop
    superdesigndev/treg milind-soni/OpenMausBot vercel-labs/agent-desktop CopilotKit/openfuse CopilotKit/OpenDots
    langchain-ai/deepagents THU-MAIC/OpenMAIC Tencent/BrowserSkill career-ops-hq/career-ops citrolabs/ego-lite
    paperclipai/paperclip different-ai/openwork ruvnet/ruflo withastro/flue HKUDS/CLI-Anything
    SakanaAI/AI-Scientist Anil-matcha/suparagent NousResearch/hermes-agent multica-ai/multica
    openai/openai-agents-python WeaveMindAI/weft 666ghj/MiroFish WW-AI-Lab/openclaw-office bytedance/deer-flow
    alibaba/page-agent onyx-dot-app/onyx bytebot-ai/bytebot emcie-co/parlant agent0ai/agent-zero Fosowl/agenticSeek
    mindsdb/mindshub lobehub/lobehub simular-ai/Agent-S CopilotKit/CopilotKit bytedance/UI-TARS kortix-ai/CompanyOS
    FoundationAgents/OpenManus browser-use/browser-use FoundationAgents/MetaGPT nateherkai/roast-room
    gitroomhq/postiz-app activepieces/activepieces FlowiseAI/Flowise bytedance/flowgram.ai simstudioai/sim
    n8n-io/n8n langflow-ai/langflow`,
  ui: `recharts/recharts clauderic/dnd-kit emilkowalski/sonner dip/cmdk floating-ui/floating-ui magicuidesign/magicui
    megh-bari/pattern-craft 0kzh/glisse Jakubantalik/thinking-orbs pmndrs/use-gesture elevenlabs/ui
    vercel-labs/json-render catdad/canvas-confetti steveruizok/perfect-freehand lochie/torph
    maplibre/maplibre-gl-js guillermolg00/morphicons mrdoob/three.js Alain00/blobatar tailwindlabs/tailwindcss
    nextlevelbuilder/ui-ux-pro-max-skill Nutlope/hallmark wheresryan22/anatomy meta/astryx
    kaankiziltug/logo-design-skill justinhartman/ui-ux-design-library terkelg/awesome-creative-coding
    mattdesl/canvas-sketch nateherkai/scroll-craft nexu-io/open-design penpot/penpot marceloprates/prettymaps
    google-labs-code/design.md Leonxlnx/taste-skill bergside/design-md-chrome VoltAgent/awesome-design-md
    PixiEditor/PixiEditor onlook-dev/onlook plasmicapp/plasmic webstudio-is/webstudio`,
  bd: `unstablebuild/rune kunchenguid/gnhf abi/screenshot-to-code github/spec-kit ToolJet/ToolJet
    JCodesMore/ai-website-cloner-template headroomlabs-ai/headroom Alishahryar1/free-claude-code
    RooCodeInc/Roo-Code tihiera/raincast inmve/free-ai-coding convex/chef humanlayer/humanlayer CodebuffAI/freebuff
    firecrawl/open-lovable openai/codex dyad-sh/dyad HKUDS/DeepCode Kilo-Org/kilocode google-gemini/gemini-cli
    anthropics/claude-code voideditor/void OpenHands/OpenHands AntonOsika/gpt-engineer stackblitz-labs/bolt.diy
    fulldecent/swift-module-template ixartz/Next-js-Boilerplate vercel/next-forge ixartz/SaaS-Boilerplate
    ethanniser/NextFaster vercel/kirimase turbostarter/extro EinGuterWaran/awesome-opensource-boilerplates
    wasp-lang/open-saas vercel/turborepo Unleash/unleash repowise-dev/repowise Egonex-AI/Understand-Anything
    PostHog/posthog tw93/Pake DigitalPlatDev/FreeDomain textbee/textbee yamadashy/repomix strapi/strapi
    public-apis/public-apis DioxusLabs/dioxus fuma-nama/fumadocs localsend/localsend alibaba/open-code-review
    OWASP/wstg Az0x7/vulnerability-Checklist elementalsouls/Claude-BugHunter cloudflare/security-audit-skill
    morluto/rea e2e-inc/e2e usestrix/strix SnailSploit/Claude-Red vxcontrol/pentagi aquasecurity/trivy
    zaproxy/zaproxy cypress-io/cypress grafana/k6 Z4nzu/hackingtool geo-tp/ESP32-Bit-Pirate
    mukul975/Anthropic-Cybersecurity-Skills KeygraphHQ/shannon sooryathejas/METATRON HunxByts/GhostTrack
    sherlock-project/sherlock`,
  ce: `kajisho5/ffmpeg-skill zhouxiaoka/autoclip kurbaitaev/ghost-editor AgriciDaniel/claude-shorts
    Vincentwei1021/anything2explainer kamilstanuch/Autocrop-vertical mutonby/openshorts
    Anil-matcha/AI-Youtube-Shorts-Generator JuneYaooo/rea-video CristianOlivera1/openvid OpenMontageInc/OpenMontage
    heygen-com/hyperframes siddharthvaddem/openscreen harry0703/MoneyPrinterTurbo CapSoftware/Cap Leonxlnx/cinetic
    motion-canvas/motion-canvas iart-ai/motion-skills lemomo-ai/lemo-opuscar alchaincyf/huashu-motion
    staryone/motlab nexu-io/openmotion Yuan-ManX/open-motion basementstudio/scrollytelling wquguru/cicada
    openai/whisper KittenML/KittenTTS debpalash/VoiceStudio MisoLabsAI/MisoTTS supertone-oss-archive/supertonic
    moonshine-ai/moonshine jamiepine/voicebox OpenBMB/VoxCPM NVIDIA/personaplex fishaudio/fish-speech cjpais/Handy
    QuentinFuxa/WhisperLiveKit CorentinJ/Real-Time-Voice-Cloning TEN-framework/ten-framework resemble-ai/chatterbox
    denizsafak/abogen Intervo/Intervo fastrepl/anarlog Zackriya-Solutions/meetily deepinsight/insightface
    AlexsJones/llmfit jingyaogong/minimind tashfeenahmed/freellmapi cheaper-inference/OmniRoute deepbeepmeep/WanGP
    microsoft/TRELLIS.2 deepfakes/faceswap SamurAIGPT/Vibe-Workflow fspecii/ace-step-ui
    Anil-matcha/Open-Generative-AI ollama/ollama google-ai-edge/gallery 11cafe/jaaz MeiGen-AI/MultiTalk
    hiyouga/LlamaFactory xming521/WeClone hacksider/Deep-Live-Cam`,
  dz: `DZBuild-com/dzship test-bit-sys/algerie-open-source test-bit-sys/dz-sandbox yasserstudio/geoalgeria
    test-bit-sys/algeria-geo tkawen/shipping-dz selance/madeinalgeria HeyPuter/everything ever-co/ever-gauzy
    melgarafael/DeskcommCRM Shakir5665/gym-management-system mayerbalintdev/GYM-One TheChance101/beep-beep
    rush33/food-delivery NearbyShops/Nearby-Shops-Android-app emmanuelchucks/react-native-uber-clone
    offfahad/uber-clone pretix/pretix invoiceninja/invoiceninja chatwoot/chatwoot
    Dinesh-Sowndar/flutter_billing_app frappe/erpnext twentyhq/twenty frappe/hrms maybe-finance/maybe`,
  rd: `apify/apify-mcp-server firecrawl/firecrawl edwardtay/awesome-scrapers jordan-gibbs/hyperresearch
    D4Vinci/Scrapling Panniantong/Agent-Reach dgtlmoon/changedetection.io mvanhorn/last30days-skill
    Alibaba-NLP/DeepResearch SkyworkAI/DeepResearchAgent ItzCrazyKns/Vane jdepoix/youtube-transcript-api
    MODSetter/SurfSense khoj-ai/khoj run-llama/liteparse OpenRefine/OpenRefine microsoft/markitdown
    iamgio/quarkdown Stirling-Tools/Stirling-PDF tesseract-ocr/tesseract`,
  le: `android/architecture-samples EvanLi/Github-Ranking donnemartin/system-design-primer
    binhnguyennus/awesome-scalability microsoft/Web-Dev-For-Beginners ripienaar/free-for-dev
    codecrafters-io/build-your-own-x microsoft/AI-For-Beginners ByteByteGoHq/system-design-101
    owainlewis/awesome-artificial-intelligence rohitg00/ai-engineering-from-scratch Shubhamsaboo/awesome-llm-apps
    EnzeD/vibe-coding filipecalegario/awesome-vibe-coding automata/aicodeguide
    microsoft/generative-ai-for-beginners microsoft/ai-agents-for-beginners MunGell/awesome-for-beginners
    awesome-selfhosted/awesome-selfhosted sindresorhus/awesome DataExpert-io/data-engineer-handbook
    anthropics/courses ed-donner/llm_engineering patchy631/ai-engineering-hub
    practical-tutorials/project-based-learning vinta/awesome-python Jakeschincariol/day-trader-skill
    alsk1992/CloddsBot nautechsystems/nautilus_trader HKUDS/Vibe-Trading TauricResearch/TradingAgents
    atechdotdev/prompt-to-product hyprwm/Hyprland microsoft/maker.js krishhgg/Insomnia xai-org/x-algorithm
    bilawalsidhu/gods-eye-view howardchung/watchparty st-tech/ppf-contact-solver koala73/worldmonitor
    pascalorg/editor telegramdesktop/tdesktop ruvnet/RuView LadybirdBrowser/ladybird HeyPuter/puter
    shadps4-emu/shadPS4 Anduin2017/HowToCook pear-devs/pear-desktop`
};

// Fallback for stars added later. First match wins.
g.RULES = [
  ["dz", /algeri|\bdz\b|wilaya|yalidine|baridimob|chargily|erp|crm|invoice|pos\b|inventory|booking|delivery|gym|billing/i],
  ["sk", /skill|prompt|claude\.md|agents\.md/i],
  ["ce", /video|clip|shorts|reel|ffmpeg|tiktok|motion|animation|remotion|speech|tts|voice|whisper|audio|music|image gen|diffusion/i],
  ["rd", /scrap|crawl|research|search engine|pdf|ocr|markdown|document|csv/i],
  ["bd", /secur|pentest|vulnerab|test(ing)?\b|boilerplate|starter|template|coding agent|code editor|app builder|copilot|codegen|deploy|cli\b/i],
  ["ag", /agent|mcp|assistant|computer use|browser use|workflow|automation|n8n/i],
  ["ui", /component|react|tailwind|shadcn|ui\b|icons?|design|figma|canvas|illustrat|logo|font|3d/i],
  ["le", /./]
];

// GitHub list slug for each shelf (github.com/stars/Meykiio/lists/<slug>)
g.LIST_SLUG = { sk: "agent-skills-prompts", ag: "ai-agents", ui: "ui-design", bd: "ai-coding-app-builders",
  ce: "video-clipping", dz: "business-apps-open-source", rd: "scraping-research", le: "learning-lists" };
})(typeof window !== "undefined" ? window : globalThis);
