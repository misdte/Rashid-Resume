/* Resume assistant chat.
 * Uses the AI helper (Cloudflare Worker) when CHAT_API_URL is set and reachable.
 * Otherwise it answers from the built-in keyword list below, so the chat always works.
 */
(function () {
  "use strict";

  // After you create the Cloudflare Worker, paste its address here, for example:
  // var CHAT_API_URL = "https://rashid-chat.misdte.workers.dev";
  var CHAT_API_URL = "https://rashid-chat.raomuhammadrashid2.workers.dev/";

  var EMAIL = "raomuhammadrashid2@gmail.com";

  // ---------- Built-in answers (no AI needed) ----------
  // Order matters: when two topics match equally, the earlier one wins.
  var KB = [
    {
      keys: ["ai", "agentic", "artificial", "udemy", "learning", "course", "diploma", "llm", "automation"],
      answer: "Rashid is currently pursuing a Diploma in Agentic AI on Udemy (in progress). He is learning to build AI agents that plan, use tools and automate multi-step tasks, and plans to apply them to IT support, network monitoring and security operations. This chat assistant is one of his projects."
    },
    {
      keys: ["certif", "certificate", "ccna", "sira", "qualified", "qualification", "license", "licence", "first aid"],
      answer: "His certifications:\n- Cisco CCNA (valid until 03 May 2029)\n- SIRA Security Supervisor, Dubai Police Academy\n- SIRA CCTV Operator, Dubai Police Academy\n- SIRA Security Guard, Dubai Police Academy\n- Fiber Splicing, Pakistan Telecom Foundation\n- Basic First Aid\n- Emergency Preparedness"
    },
    {
      keys: ["dubai", "uae", "abroad", "gulf", "emirates", "overseas", "international", "foreign", "middle east"],
      answer: "Yes. Rashid worked in Dubai, UAE for about 9 years (2012 to 2021):\n- Security Supervisor, Emrill Services, Oceana Residences, Palm Jumeirah (2012 to 2016)\n- CCTV Control Room Operator, Transguard Group, Metropolitan Hotel (2017 to 2019)\n- CCTV Control Room Operator, G4S, Taj Hotel Downtown (2019 to 2021)\nHe holds SIRA certifications from the Dubai Police Academy."
    },
    {
      keys: ["cctv", "camera", "cameras", "surveillance", "control room", "vms", "monitoring", "alarm"],
      answer: "Rashid has 4+ years as a CCTV Control Room Operator in Dubai (Transguard and G4S). He ran 24/7 CCTV monitoring, alarm systems and communication equipment, reported incidents in real time and kept event logs. He now oversees CCTV and access control systems at DHA City Karachi, and is a SIRA-certified CCTV Operator."
    },
    {
      keys: ["security", "guard", "patrol", "incident", "emergency", "safety", "fire", "threat"],
      answer: "Rashid spent 4 years as a Security Supervisor at Emrill Services in Dubai. He led security officers across shifts, ran patrols, investigated incidents and handled emergencies. He is SIRA-certified as Security Supervisor, CCTV Operator and Security Guard, with training in fire safety, evacuation, bomb threat response and access control."
    },
    {
      keys: ["network", "networking", "lan", "wan", "cisco", "fiber", "fibre", "server", "windows", "hardware", "technical", "skill", "skills", "it", "troubleshoot", "office"],
      answer: "Technical skills:\n- Networking: LAN/WAN configuration, Cisco CCNA, fiber splicing, hardware troubleshooting\n- Systems: Microsoft system administration, Windows Server, end-user devices\n- Security tech: CCTV video management systems, access control, alarm systems\n- Software: MS Office Suite (certified), typing 50 WPM\n- Learning: AI agents, prompt engineering, task automation"
    },
    {
      keys: ["current", "currently", "now", "present", "job", "role", "position", "dha", "working"],
      answer: "Rashid is the IT Tech Supervisor at DHA City Karachi (since November 2024). He supervises networking, hardware and software systems, manages LAN/WAN networks and servers, leads a team of IT technicians, oversees CCTV and access control, and coordinates with vendors."
    },
    {
      keys: ["experience", "years", "career", "history", "worked", "background", "previous", "employer", "companies", "summary", "who is rashid", "about rashid", "about him", "tell me about him"],
      answer: "Rashid has 12+ years of experience across IT infrastructure, CCTV surveillance and security operations:\n- IT Tech Supervisor, DHA City Karachi (2024 to now)\n- CCTV Control Room Operator, G4S, Dubai (2019 to 2021)\n- CCTV Control Room Operator, Transguard, Dubai (2017 to 2019)\n- Security Supervisor, Emrill Services, Dubai (2012 to 2016)"
    },
    {
      keys: ["education", "school", "college", "degree", "hsc", "ssc", "matric", "intermediate", "study", "studied"],
      answer: "Education:\n- Diploma in Agentic AI, Udemy (in progress)\n- Higher Secondary Certificate, Gulshan Degree College, Karachi (2005 to 2006)\n- Secondary School Certificate, Airport Security Force Public School, Karachi (2003 to 2004)"
    },
    {
      keys: ["language", "languages", "english", "urdu", "pashto", "speak"],
      answer: "Rashid speaks English, Urdu and Pashto."
    },
    {
      keys: ["lead", "leader", "leadership", "team", "manage", "management", "supervise", "supervisor", "strength", "strengths", "soft"],
      answer: "Rashid has led teams for most of his career: security officers across shifts in Dubai, and now a team of IT technicians at DHA City Karachi. His key strengths are leadership, team management, decision-making, communication, multitasking and commercial awareness."
    },
    {
      keys: ["contact", "email", "mail", "phone", "call", "whatsapp", "reach", "hire", "number", "interview", "cv", "resume", "pdf"],
      answer: "You can reach Rashid at:\n- Email: " + EMAIL + "\n- Phone / WhatsApp: +92 336 1250942\n- Phone: +92 310 2830147\nThe PDF resume is available from the PDF button at the top of this page."
    },
    {
      keys: ["where", "location", "live", "lives", "based", "karachi", "pakistan", "relocate", "relocation", "nationality", "country"],
      answer: "Rashid is based in Karachi, Pakistan, and is Pakistani. He is open to opportunities in Pakistan and the UAE. For relocation details, please contact him at " + EMAIL + "."
    },
    {
      keys: ["github", "project", "projects", "portfolio", "code", "website"],
      answer: "His GitHub is github.com/misdte. New Agentic AI course projects will appear there."
    },
    {
      keys: ["hi", "hello", "hey", "salam", "assalam", "assalamualaikum", "aoa", "thanks", "thank"],
      answer: "Hello! I can answer questions about Rashid's experience, skills, certifications, education or his Agentic AI course. What would you like to know?"
    }
  ];

  var FALLBACK =
    "I can only answer questions about Rashid's resume. Try asking about his experience, Dubai work, CCTV, networking, certifications or the Agentic AI course. For anything else, email " + EMAIL + ".";

  function tokenize(text) {
    return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  }

  function localAnswer(question) {
    var text = " " + question.toLowerCase() + " ";
    var tokens = tokenize(question);
    var best = null;
    var bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.keys.forEach(function (key) {
        if (key.indexOf(" ") !== -1) {
          if (text.indexOf(key) !== -1) score += 1;
        } else if (key.length <= 3) {
          if (tokens.indexOf(key) !== -1) score += 1; // short keys must match a whole word
        } else if (tokens.some(function (t) { return t.indexOf(key) === 0; })) {
          score += 1; // longer keys may match the start of a word ("certif" -> "certified")
        }
      });
      if (score > bestScore) { best = item; bestScore = score; }
    });
    return best ? best.answer : FALLBACK;
  }

  // Exposed for testing.
  window.__resumeChatLocalAnswer = localAnswer;

  // ---------- AI helper call ----------
  function aiAnswer(message, history) {
    if (!CHAT_API_URL || !window.fetch) return Promise.reject(new Error("no api"));
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    return fetch(CHAT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, history: history }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error("status " + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("empty");
      return data.reply.trim();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  // ---------- UI ----------
  function init() {
    var root = document.getElementById("chat");
    if (!root) return;
    var toggle = document.getElementById("chatToggle");
    var panel = document.getElementById("chatPanel");
    var closeBtn = document.getElementById("chatClose");
    var log = document.getElementById("chatLog");
    var form = document.getElementById("chatForm");
    var input = document.getElementById("chatInput");
    var suggest = document.getElementById("chatSuggest");
    var history = []; // [{role: "user"|"model", text}]
    var busy = false;
    var greeted = false;

    function addMsg(text, who) {
      var div = document.createElement("div");
      div.className = "msg " + who;
      div.textContent = text; // textContent keeps AI output from injecting HTML
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
      return div;
    }

    function open() {
      panel.hidden = false;
      root.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close resume assistant chat");
      if (!greeted) {
        addMsg("Hi! I'm Rashid's resume assistant. Ask me anything about his experience, skills or certifications.", "bot");
        greeted = true;
      }
      setTimeout(function () { input.focus(); }, 50);
    }

    function close() {
      panel.hidden = true;
      root.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open resume assistant chat");
      toggle.focus();
    }

    function ask(question) {
      question = question.trim().slice(0, 300);
      if (!question || busy) return;
      busy = true;
      addMsg(question, "user");
      input.value = "";
      var typing = addMsg("", "bot typing");
      typing.innerHTML = "<i></i><i></i><i></i>";
      typing.setAttribute("aria-label", "Assistant is typing");

      var past = history.slice(-6);
      aiAnswer(question, past)
        .catch(function () {
          // AI not configured or unavailable: answer from the built-in list.
          return new Promise(function (res) { setTimeout(function () { res(localAnswer(question)); }, 450); });
        })
        .then(function (reply) {
          typing.remove();
          addMsg(reply, "bot");
          history.push({ role: "user", text: question }, { role: "model", text: reply });
          busy = false;
        });
    }

    toggle.addEventListener("click", function () { panel.hidden ? open() : close(); });
    closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) close();
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    suggest.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) ask(b.textContent);
    });

    // Link straight to an open chat: .../resume/#chat
    if (location.hash === "#chat") open();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
