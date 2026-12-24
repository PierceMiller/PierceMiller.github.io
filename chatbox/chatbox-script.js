// Pierce Miller website message panel.
// Visitors leave their name, WhatsApp number and a message; it is stored in
// Supabase and emailed to Pierce with a tap-to-reply WhatsApp link.
// No API keys in the browser — the only key here is Supabase's publishable one.
const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");
const chatbox = document.querySelector(".chatbox");

const SUPABASE_URL = "https://qowxsqejqszyrabivgxn.supabase.co";
// Publishable (public) key — safe in the browser; RLS allows insert only.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_db2WRsSfwQPsBjYJyA2GIw_A51Gs8J5";
const NOTIFY_EMAIL_ENDPOINT = "https://formsubmit.co/ajax/piercemiller23@gmail.com";

const leaveMessageForm = document.querySelector(".leave-message-form");
const leaveMessageStatus = document.querySelector(".leave-message-status");

const createChatLi = (message) => {
  const chatLi = document.createElement("li");
  chatLi.classList.add("chat", "incoming");
  chatLi.innerHTML = `<img src="https://www.rothbury.co.nz/brokerphoto/_brokerGenericDisplay/Pierce-Miller.jpg?v=1747278268" alt="Pierce" class="ai-image"><p></p>`;
  chatLi.querySelector("p").textContent = message;
  return chatLi;
};

// Normalise a phone number for wa.me: digits only, NZ leading 0 -> 64.
const normaliseWhatsApp = (value) => {
  let digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("0064")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "64" + digits.slice(1);
  return digits;
};

if (leaveMessageForm) {
  leaveMessageForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = leaveMessageForm.querySelector(".leave-message-submit");
    const name = leaveMessageForm.querySelector('[name="name"]').value.trim();
    const whatsappRaw = leaveMessageForm.querySelector('[name="whatsapp"]').value.trim();
    const message = leaveMessageForm.querySelector('[name="message"]').value.trim();
    const whatsapp = normaliseWhatsApp(whatsappRaw);

    const setStatus = (text, isError) => {
      leaveMessageStatus.textContent = text;
      leaveMessageStatus.classList.toggle("error", Boolean(isError));
    };

    if (!name || !message) {
      setStatus("Please add your name and a message.", true);
      return;
    }
    if (whatsapp.length < 9 || whatsapp.length > 15) {
      setStatus("Please enter a valid WhatsApp number, e.g. 021 123 4567.", true);
      return;
    }

    submitBtn.disabled = true;
    setStatus("Sending...", false);

    const replyLink = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi ${name}, Pierce here — thanks for your message on my website.`)}`;

    // 1) Store the message in Supabase (insert-only via RLS).
    let stored = false;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/chat_messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name,
          whatsapp,
          message,
          page_url: window.location.href,
        }),
      });
      stored = res.ok;
    } catch {
      stored = false;
    }

    // 2) Email Pierce a notification with a tap-to-reply WhatsApp link.
    let notified = false;
    try {
      const res = await fetch(NOTIFY_EMAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Website message from ${name}`,
          _template: "table",
          name,
          whatsapp,
          message,
          reply_on_whatsapp: replyLink,
          page_url: window.location.href,
        }),
      });
      notified = res.ok;
    } catch {
      notified = false;
    }

    submitBtn.disabled = false;
    if (stored || notified) {
      leaveMessageForm.reset();
      setStatus("Thanks, ill make sure to message you as soon as possible!", false);
      chatbox.appendChild(createChatLi("Thanks, ill make sure to message you as soon as possible!"));
      chatbox.scrollTo(0, chatbox.scrollHeight);
    } else {
      setStatus("Sorry, that didn't send. Please try again.", true);
    }
  });
}

closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
