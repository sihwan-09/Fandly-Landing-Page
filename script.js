const supabaseUrl = "https://hcquhekzdrecgjqdsyai.supabase.co";
const supabasePublishableKey = "sb_publishable_-LmCjBb1Syn9pigbjsbKAw_h2AhCmWa";
const supabaseClient = window.supabase?.createClient(
  supabaseUrl,
  supabasePublishableKey,
);

const form = document.querySelector("#reservationForm");
const emailInput = document.querySelector("#email");
const streamerChannelInput = document.querySelector("#streamerChannel");
const platformInputs = [...document.querySelectorAll('input[name="streamerPlatforms"]')];
const platformOtherInput = document.querySelector("#platformOther");
const platformOtherField = document.querySelector("#platformOtherField");
const platformOtherTextInput = document.querySelector("#platformOtherText");
const platformOtherLabel = document.querySelector("#platformOtherLabel");
const consentInput = document.querySelector("#consent");
const formMessage = document.querySelector("#formMessage");
const submitButton = form.querySelector(".submit-button");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("is-error", isError);
}

function isValidEmail(email) {
  return emailPattern.test(email);
}

function getSelectedPlatforms() {
  return platformInputs
    .filter((input) => input.checked)
    .map((input) => {
      if (input === platformOtherInput) {
        const otherPlatform = platformOtherTextInput.value.trim();
        return otherPlatform ? `기타: ${otherPlatform}` : "기타";
      }

      return input.value;
    });
}

function syncOtherPlatformField() {
  const isOtherChecked = platformOtherInput.checked;
  const otherPlatform = platformOtherTextInput.value.trim();

  platformOtherField.hidden = !isOtherChecked;
  platformOtherTextInput.required = isOtherChecked;
  platformOtherLabel.textContent = otherPlatform ? `기타: ${otherPlatform}` : "기타";

  if (!isOtherChecked) {
    platformOtherTextInput.value = "";
    platformOtherLabel.textContent = "기타";
  }
}

async function saveReservation({ email, streamerChannel, streamerPlatforms }) {
  if (!supabaseClient) {
    throw new Error("Supabase client is not available.");
  }

  const { error } = await supabaseClient.from("pre_reservations").insert({
    email,
    streamer_channel: streamerChannel,
    streamer_platforms: streamerPlatforms,
  });

  if (error) {
    throw error;
  }
}

platformOtherInput.addEventListener("change", () => {
  syncOtherPlatformField();

  if (platformOtherInput.checked) {
    platformOtherTextInput.focus();
  }
});

platformOtherTextInput.addEventListener("input", syncOtherPlatformField);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const streamerChannel = streamerChannelInput.value.trim();
  const streamerPlatforms = getSelectedPlatforms();

  if (!isValidEmail(email)) {
    setMessage("올바른 이메일 주소를 입력해주세요.", true);
    emailInput.focus();
    return;
  }

  if (!streamerChannel) {
    setMessage("가장 성장 시키고 싶은 스트리머 채널명을 입력해주세요.", true);
    streamerChannelInput.focus();
    return;
  }

  if (streamerPlatforms.length === 0) {
    setMessage("스트리머의 소속 채널을 한 개 이상 선택해주세요.", true);
    platformInputs[0].focus();
    return;
  }

  if (platformOtherInput.checked && !platformOtherTextInput.value.trim()) {
    setMessage("기타 채널명을 입력해주세요.", true);
    platformOtherTextInput.focus();
    return;
  }

  if (!consentInput.checked) {
    setMessage("이메일 수집 및 이용 동의가 필요합니다.", true);
    consentInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "저장 중...";
  setMessage("");

  try {
    await saveReservation({ email, streamerChannel, streamerPlatforms });
    window.location.href = "thanks.html";
  } catch {
    setMessage("사전 예약 저장 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.", true);
    submitButton.disabled = false;
    submitButton.textContent = "사전 예약 완료";
  }
});
