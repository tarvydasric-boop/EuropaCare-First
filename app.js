const $ = (q)=>document.querySelector(q);
const $$ = (q)=>Array.from(document.querySelectorAll(q));

const STORAGE = {
  get(k, d=null){ try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
};

let LANG = STORAGE.get("lang","EN");
let COUNTRY = STORAGE.get("country","LT");
let DOB = STORAGE.get("dob",""); // YYYY-MM-DD
let successCount = STORAGE.get("successCount",0);
let badgeSet = new Set(STORAGE.get("badges",[]));

function setLang(lang){
  LANG = lang;
  STORAGE.set("lang", LANG);
  const t = T[LANG] || T.EN;
  $("#brandName").textContent = t.appName;
  $("#brandTag").textContent = t.tagline;
  $("#disclaimerShort").textContent = t.disclaimer_short;
  $("#motto").textContent = t.motto;

  // nav labels
  $("#btnHome").textContent = t.nav_home;
  $("#btnHelp").textContent = t.nav_help;
  $("#btnReport").textContent = t.nav_report;
  $("#btnAI").textContent = t.nav_ai;
  $("#btnGame").textContent = t.nav_game;
  $("#btnSuccess").textContent = t.nav_success;
  $("#btnAbout").textContent = t.nav_about;

  // headings
  $("#homeTitle").textContent = t.appName;
  $("#homeTagline").textContent = t.tagline;
  $("#homeDisclaimer").textContent = t.disclaimer_full;

  $("#helpTitle").textContent = t.nav_help;
  $("#reportTitle").textContent = t.report_title;
  $("#aiTitle").textContent = t.nav_ai;
  $("#gameTitle").textContent = t.nav_game;
  $("#successTitle").textContent = t.progress_title;
  $("#aboutTitle").textContent = t.about_title;

  $("#aiButton").textContent = t.ai_button;
  $("#aiHint").textContent = t.ai_hint;
  $("#uploadTitle").textContent = t.upload_title;
  $("#uploadHint").textContent = t.upload_hint;

  $("#petitionTitle").textContent = t.petition_title;
  $("#petitionSend").textContent = t.petition_send;

  $("#successQuestion").textContent = t.success_question;
  $("#yesBtn").textContent = t.yes;
  $("#noBtn").textContent = t.no;
  $("#feedbackPrompt").textContent = t.feedback_prompt;
  $("#sendFeedback").textContent = t.send_feedback;

  $("#rewardTitle").textContent = t.reward_title;
  $("#rewardText").textContent = t.reward_text;

  $("#aboutText").textContent = t.about_text;
  $("#noteLegal").textContent = t.note_legal;

  $("#langLabel").textContent = t.select_language;

  renderCarePlan();
  renderProgress();
}

function setActive(tab){
  $$(".tab").forEach(x=>x.classList.add("hidden"));
  $(`#tab_${tab}`).classList.remove("hidden");
  $$("nav button").forEach(b=>b.classList.remove("active"));
  $(`#btn${tab}`).classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
}

function escapeMail(s){
  return encodeURIComponent((s||"").replace(/\r/g,"").trim());
}

function calcBirthdayReward(){
  // If user entered DOB, and month == current month -> "Premium month" flag
  if(!DOB) return false;
  const m = (new Date(DOB)).getMonth();
  const nowm = (new Date()).getMonth();
  return m === nowm;
}

function addBadge(code){
  badgeSet.add(code);
  STORAGE.set("badges", Array.from(badgeSet));
}

function renderProgress(){
  $("#kpiSuccess").textContent = String(successCount);
  const badges = Array.from(badgeSet);
  $("#badges").innerHTML = badges.length
    ? badges.map(b=>`<span class="badge">${b}</span>`).join("")
    : `<span class="small">—</span>`;
  $("#birthdayReward").textContent = calcBirthdayReward() ? "🎁 1 month Premium active (birthday month)" : "—";
}

function renderCarePlan(){
  const country = ($("#countrySelect").value || COUNTRY);
  COUNTRY = country;
  STORAGE.set("country", COUNTRY);

  const plan = CARE[COUNTRY] || CARE["LT"];
  const list = (arr)=>arr.map(x=>`<li>${x}</li>`).join("");
  $("#careEntry").textContent = plan.entryPoint;
  $("#careChecklist").innerHTML = list(plan.beforeVisitChecklist);
  $("#careSay").innerHTML = list(plan.whatToSay);
  $("#careBlockers").innerHTML = list(plan.commonBlockers);
  $("#careNotes").textContent = plan.notes;
}

function buildReportEmail(){
  const t = T[LANG] || T.EN;
  const name = $("#rName").value.trim();
  const email = $("#rEmail").value.trim();
  const topic = $("#rTopic").value.trim() || "Medical access / patient rights";
  const urgency = $("#rUrgency").value;
  const details = $("#rDetails").value.trim();
  const country = $("#countrySelect").value;

  const recips = [];
  (INSTITUTIONS[country]?.national||[]).forEach(x=>recips.push(x.email));
  (INSTITUTIONS.EU?.general||[]).forEach(x=>recips.push(x.email));
  // fallback
  const to = recips.filter(Boolean).join(",");

  const subject = `${t.appName}: ${topic} (${country})`;
  const body = `
${t.appName} — report draft

Name: ${name || "[your name]"}
Email: ${email || "[your email]"}
Country: ${country}
Urgency: ${urgency}

Topic: ${topic}

Facts (keep truthful):
${details || "[Describe what happened, dates, who, what was refused, what harm occurred]"}

Request:
- Written explanation of decisions/refusal
- Clear next steps and timeline
- Copies of records/results
- Review for patient-rights compliance

Note: ${t.disclaimer_short}

${t.motto}
`.trim();

  return `mailto:${escapeMail(to)}?subject=${escapeMail(subject)}&body=${escapeMail(body)}`;
}

function hookEvents(){
  $("#languageSelect").value = LANG;
  $("#countrySelect").value = COUNTRY;

  $("#languageSelect").addEventListener("change", e=>setLang(e.target.value));
  $("#countrySelect").addEventListener("change", renderCarePlan);

  $("#btnHome").addEventListener("click", ()=>setActive("Home"));
  $("#btnHelp").addEventListener("click", ()=>setActive("Help"));
  $("#btnReport").addEventListener("click", ()=>setActive("Report"));
  $("#btnAI").addEventListener("click", ()=>setActive("AI"));
  $("#btnGame").addEventListener("click", ()=>setActive("Game"));
  $("#btnSuccess").addEventListener("click", ()=>setActive("Success"));
  $("#btnAbout").addEventListener("click", ()=>setActive("About"));

  // AI Doctor (local, non-medical: gives safe, supportive structure)
  $("#aiButton").addEventListener("click", ()=>{
    const t = T[LANG] || T.EN;
    const q = $("#aiQuery").value.trim();
    if(!q){
      alert(t.ai_hint);
      return;
    }
    const response = generateSupportiveAnswer(q);
    $("#aiAnswer").textContent = response;
    addBadge("AI‑Guided");
    renderProgress();
  });

  // "Upload" is simulated (no server here): accepts text + image selection for later integration
  $("#dob").addEventListener("change", e=>{
    DOB = e.target.value;
    STORAGE.set("dob", DOB);
    renderProgress();
  });

  $("#petitionSend").addEventListener("click", ()=>{
    window.location.href = buildReportEmail();
    addBadge("Reported");
    // increment success attempt, not success outcome
    const attempts = STORAGE.get("reportAttempts",0) + 1;
    STORAGE.set("reportAttempts", attempts);
  });

  // success tracking
  $("#yesBtn").addEventListener("click", ()=>{
    successCount += 1;
    STORAGE.set("successCount", successCount);
    addBadge(successCount>=1 ? "First Win" : "Win");
    if(successCount>=3) addBadge("Momentum");
    if(successCount>=7) addBadge("Veteran");
    renderProgress();
    $("#feedbackArea").classList.add("hidden");
  });
  $("#noBtn").addEventListener("click", ()=>{
    $("#feedbackArea").classList.remove("hidden");
  });

  $("#sendFeedback").addEventListener("click", ()=>{
    const text = $("#feedbackText").value.trim();
    if(!text){
      alert("Please type a short note.");
      return;
    }
    const subject = `${(T[LANG]||T.EN).appName} feedback`;
    const body = `Feedback:\n${text}\n\nCountry: ${COUNTRY}\nSuccessCount: ${successCount}\n\n${(T[LANG]||T.EN).motto}`;
    // Replace with your real email:
    const creatorEmail = "tarvydasric@gmail.com";
    window.location.href = `mailto:${encodeURIComponent(creatorEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    addBadge("Helper");
    renderProgress();
  });

  // Easter egg -> snake game
  let taps = 0;
  $("#boredBtn").addEventListener("click", ()=>{
    taps++;
    $("#boredHint").textContent = `Tap count: ${taps}/5`;
    if(taps>=5){
      taps = 0;
      window.location.href = "snake.html";
    }
  });

  // Exit message
  window.addEventListener("beforeunload", (e)=>{
    // Browsers may ignore custom message; show a final toast-like alert on user action instead.
  });
  $("#exitBtn").addEventListener("click", ()=>{
    alert((T[LANG]||T.EN).exit_message);
  });
}

function generateSupportiveAnswer(q){
  const t = T[LANG] || T.EN;
  // Safety-oriented, non-diagnostic: structure + questions + urgency flags
  const lines = [];
  lines.push(t.disclaimer_full);
  lines.push("");
  lines.push("What I can do: help you prepare a clear story, questions, and next steps.");
  lines.push("");
  lines.push("1) Summarize your case in 5 lines:");
  lines.push("- Main problem:");
  lines.push("- When it started:");
  lines.push("- What makes it worse/better:");
  lines.push("- What has already been tried:");
  lines.push("- What you want from the visit (referral/tests/treatment plan):");
  lines.push("");
  lines.push("2) Suggested questions for your clinician:");
  lines.push("- What is the most likely cause? What are the dangerous causes we must rule out?");
  lines.push("- What test/referral would change the plan?");
  lines.push("- What should I do if symptoms worsen? (safety‑net)");
  lines.push("");
  lines.push("3) If you are being refused:");
  lines.push("- Ask for the refusal and rationale to be written in your record.");
  lines.push("- Ask for alternatives and timelines.");
  lines.push("");
  lines.push("Your message:");
  lines.push(q);
  return lines.join("\n");
}

document.addEventListener("DOMContentLoaded", ()=>{
  hookEvents();
  setLang(LANG);
  setActive("Home");
});
