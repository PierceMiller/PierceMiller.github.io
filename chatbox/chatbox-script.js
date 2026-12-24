const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector(".chat-input span");

let userMessage = null; // Variable to store user's message
const inputInitHeight = chatInput.scrollHeight;

// API configuration
const API_KEY = "AIzaSyBoYOfFTvpQmnOed5mB_6yJaM2wqkLc9tY"; // Your API key here
const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const createChatLi = (message, className) => {
  // Create a chat <li> element with passed message and className
  const chatLi = document.createElement("li");
  chatLi.classList.add("chat", `${className}`);
  let chatContent = className === "outgoing" ? `<p></p>` : `<img src="https://www.rothbury.co.nz/brokerphoto/_brokerGenericDisplay/Pierce-Miller.jpg?v=1747278268" alt="Pierce" class="ai-image"><p></p>`;
  chatLi.innerHTML = chatContent;
  chatLi.querySelector("p").textContent = message;
  return chatLi; // return chat <li> element
}

const generateResponse = async (chatElement) => {
  const messageElement = chatElement.querySelector("p");

  // Define the properties and message for the API request
  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      contents: [{ 
        role: "user", 
        parts: [{ text: userMessage }] 
      }] 
    }),
  }

  // Send POST request to API, get response and set the reponse as paragraph text
  try {
    const response = await fetch(API_URL, requestOptions);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);
    
    // Get the API response text and update the message element
    messageElement.textContent = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, '$1');
  } catch (error) {
    // Handle error
    messageElement.classList.add("error");
    messageElement.textContent = error.message;
  } finally {
    chatbox.scrollTo(0, chatbox.scrollHeight);
  }
}

const handleChat = () => {
  userMessage = chatInput.value.trim(); // Get user entered message and remove extra whitespace
  if (!userMessage) return;

  // Clear the input textarea and set its height to default
  chatInput.value = "";
  chatInput.style.height = `${inputInitHeight}px`;

  // Append the user's message to the chatbox
  chatbox.appendChild(createChatLi(userMessage, "outgoing"));
  chatbox.scrollTo(0, chatbox.scrollHeight);

  setTimeout(() => {
    // Display "Thinking..." message while waiting for the response
    const incomingChatLi = createChatLi("Thinking...", "incoming");
    chatbox.appendChild(incomingChatLi);
    chatbox.scrollTo(0, chatbox.scrollHeight);
    generateResponse(incomingChatLi);
  }, 600);
}

chatInput.addEventListener("input", () => {
  // Adjust the height of the input textarea based on its content
  chatInput.style.height = `${inputInitHeight}px`;
  chatInput.style.height = `${chatInput.scrollHeight}px`;
});

chatInput.addEventListener("keydown", (e) => {
  // If Enter key is pressed without Shift key and the window 
  // width is greater than 800px, handle the chat
  if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
    e.preventDefault();
    handleChat();
  }
});

sendChatBtn.addEventListener("click", handleChat);
closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
// --- Leave Pierce a message: store in Supabase + email notification ---
const SUPABASE_URL = "https://qowxsqejqszyrabivgxn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_db2WRsSfwQPsBjYJyA2GIw_A51Gs8J5";
const NOTIFY_EMAIL_ENDPOINT = "https://formsubmit.co/ajax/piercemiller23@gmail.com";

const leaveMessageToggle = document.querySelector(".leave-message-toggle");
const leaveMessageForm = document.querySelector(".leave-message-form");
const leaveMessageStatus = document.querySelector(".leave-message-status");

// Normalise a phone number for wa.me: digits only, NZ leading 0 -> 64.
const normaliseWhatsApp = (value) => {
  let digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("0064")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "64" + digits.slice(1);
  return digits;
};

if (leaveMessageToggle && leaveMessageForm) {
  leaveMessageToggle.addEventListener("click", () => {
    leaveMessageForm.hidden = !leaveMessageForm.hidden;
    if (!leaveMessageForm.hidden) {
      const messageField = leaveMessageForm.querySelector('[name="message"]');
      if (messageField && !messageField.value && chatInput.value.trim()) {
        messageField.value = chatInput.value.trim();
      }
      leaveMessageForm.querySelector('[name="name"]').focus();
    }
  });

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
      setStatus("Thanks! Your message has been sent — Pierce can reply on WhatsApp.", false);
      chatbox.appendChild(createChatLi("Thanks, your message has been sent to Pierce.", "incoming"));
      chatbox.scrollTo(0, chatbox.scrollHeight);
    } else {
      setStatus("Sorry, that didn't send. Please try again.", true);
    }
  });
}
