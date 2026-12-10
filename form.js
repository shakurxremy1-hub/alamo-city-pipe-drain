/* Lead form submission.
   Reads the endpoint from the form's data attributes at submit time. If none is
   configured, the browser performs a normal GET to thank-you.html — the form is
   never a dead end. */
(function () {
  var form = document.getElementById("lead-form");
  if (!form) return;

  var button = form.querySelector('button[type="submit"]');
  var label = button ? button.querySelector(".btn-label") : null;
  var status = form.querySelector(".form-status");
  var originalLabel = label ? label.textContent : "";

  function say(message, kind) {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (kind ? " is-" + kind : "");
  }

  function busy(state) {
    if (!button) return;
    button.disabled = state;
    button.setAttribute("aria-busy", state ? "true" : "false");
    if (label) label.textContent = state ? "Sending…" : originalLabel;
  }

  form.addEventListener("submit", function (event) {
    var endpoint = (form.dataset.endpoint || "").trim();

    // Unconfigured: let the browser do the native GET to thank-you.html.
    if (!endpoint) return;

    event.preventDefault();

    var trap = form.querySelector('input[name="botcheck"]');
    if (trap && trap.value) {
      window.location.href = "thank-you.html";
      return;
    }

    var data = new FormData(form);
    data.delete("botcheck");

    var payload = {};
    data.forEach(function (value, key) { payload[key] = String(value).trim(); });

    if (!payload.name || !payload.phone) {
      say("Add your name and phone so we can call you back.", "error");
      return;
    }

    var urgent = payload.urgency === "yes";
    var who = payload.name + (payload.town ? ", " + payload.town : "");
    payload.subject = (urgent ? "URGENT — water running — " : "New lead — ") + who;
    payload.from_name = "Hudson Valley Pipe & Drain website";

    var accessKey = (form.dataset.accessKey || "").trim();
    if (accessKey) payload.access_key = accessKey;

    busy(true);
    say("", "");

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () { return {}; })
          .then(function (body) { return { ok: response.ok, body: body }; });
      })
      .then(function (result) {
        if (!result.ok || result.body.success === false) {
          throw new Error((result.body && result.body.message) || "Request failed");
        }
        window.location.href = "thank-you.html";
      })
      .catch(function () {
        busy(false);
        say("That didn't send. Call us on (646) 477-9687 and we'll take it down now.", "error");
      })
      .finally(function () { clearTimeout(timer); });
  });
})();
