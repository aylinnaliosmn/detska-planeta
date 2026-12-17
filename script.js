function get(id) {
  return document.getElementById(id)
}

const params = new URLSearchParams(location.search)
const choice = params.get("offer")
const user = JSON.parse(localStorage.getItem("demoParent")) || {}
const active = sessionStorage.getItem("demoEmail")
const loggedIn = active !== null && active === user.email

if (get("login")) {
  const register = params.get("mode") === "register"
  get("access").hidden = loggedIn
  get("account").hidden = !loggedIn

  if (register) {
    get("title").textContent = "Регистрация"
    get("enter").textContent = "Създай профил"
    get("switchMode").textContent = "Вече имате профил? Вход"
    get("switchMode").href = "profile.html?mode=login"
  }
  if (choice) get("switchMode").href += "&offer=" + encodeURIComponent(choice)

  get("login").onsubmit = function (event) {
    event.preventDefault()
    const email = get("loginEmail").value.toLowerCase()
    if (register && user.email) {
      get("error").textContent = "Вече има местен профил. Изберете Вход."
      return
    }
    if (!register && email !== user.email) {
      get("error").textContent = "Няма местен профил с този имейл."
      return
    }
    if (register) localStorage.setItem("demoParent", JSON.stringify({email: email}))
    sessionStorage.setItem("demoEmail", email)
    if (choice) location.replace("contact.html?offer=" + encodeURIComponent(choice) + "#inquiry")
    else location.replace("profile.html")
  }

  get("logout").onclick = function () {
    sessionStorage.removeItem("demoEmail")
    location.reload()
  }
}

if (get("edit") && loggedIn) {
  const fields = ["name", "email", "phone", "address", "bio", "instagram", "facebook"]
  for (const id of fields) get(id).value = user[id] || ""
  if (user.photo) get("photo").src = user.photo

  get("avatar").onchange = function () {
    const file = this.files[0]
    if (!file) return
    if (file.size > 1000000 || !["image/jpeg", "image/png"].includes(file.type)) {
      this.value = ""
      get("saved").textContent = "Изберете JPG или PNG до 1 MB."
      return
    }
    const reader = new FileReader()
    reader.onload = function () {
      user.photo = reader.result
      get("photo").src = user.photo
    }
    reader.readAsDataURL(file)
  }

  get("edit").onsubmit = function (event) {
    event.preventDefault()
    for (const id of fields) user[id] = get(id).value.trim()
    user.email = user.email.toLowerCase()
    localStorage.setItem("demoParent", JSON.stringify(user))
    sessionStorage.setItem("demoEmail", user.email)
    get("saved").textContent = "Промените са запазени."
  }

  get("change").onsubmit = function (event) {
    event.preventDefault()
    if (get("newPass").value !== get("repeat").value) {
      get("changed").textContent = "Новите пароли не съвпадат."
    } else {
      get("changed").textContent = "Паролите съвпадат. Формата не записва парола."
      this.reset()
    }
  }
}

if (get("request")) {
  const offer = get("offer")
  const result = get("result")
  offer.value = choice || "play"
  if (!offer.value) offer.value = "play"
  get("guest").hidden = loggedIn
  get("request").hidden = !loggedIn
  if (choice) get("choice").textContent = offer.selectedOptions[0].text
  get("signIn").href += "&offer=" + offer.value
  get("register").href += "&offer=" + offer.value

  if (loggedIn) {
    get("parent").value = user.name || ""
    get("mail").value = user.email
    get("date").min = new Date().toLocaleDateString("sv-SE")
  }

  function updatePrice() {
    const info = offer.selectedOptions[0].dataset
    const kids = Number(get("kids").value)
    const price = get("price")
    result.hidden = true
    get("partyDetails").hidden = !info.limit
    get("partyDetails").disabled = !info.limit
    get("schedule").hidden = !info.schedule
    get("schedule").textContent = info.schedule || ""
    get("start").max = info.latest || ""
    get("range").textContent = "От 10:00 до " + get("start").max + " ч."

    let total = Number(info.price)
    if (!info.limit) total = total * kids
    if (info.limit && get("meal").checked) total = total + kids * 5
    price.textContent = "Ориентировъчна цена " + total + " €"
    if (info.limit) price.textContent += " без торта"
    if (offer.value === "play") price.textContent += " за час"
    if (kids > info.limit || kids > info.cap) price.textContent = "Максимален брой деца за този избор – " + (info.limit || info.cap)
    if (!get("kids").validity.valid) price.textContent = "Въведете брой деца."
  }

  get("request").oninput = updatePrice
  updatePrice()

  get("request").onsubmit = function (event) {
    event.preventDefault()
    if (!loggedIn) return
    const item = offer.selectedOptions[0]
    const info = item.dataset
    const kids = Number(get("kids").value)
    const date = get("date").valueAsDate
    result.hidden = false
    if (kids > info.limit || kids > info.cap) {
      result.textContent = get("price").textContent
    } else if (info.schedule && date.getUTCDay() !== Number(info.day)) {
      result.textContent = "Изберете дата за " + info.schedule
    } else {
      result.textContent = item.text + " · " + get("date").value + " · Брой деца: " + kids
      if (info.schedule) result.textContent += " · " + info.schedule
      if (info.limit && get("start").value) result.textContent += " · " + get("start").value + " ч."
      if (info.limit && get("adults").value) result.textContent += " · Възрастни: " + get("adults").value
      if (info.limit && get("meal").checked) result.textContent += " · С детско меню"
      result.textContent += " · " + get("price").textContent
      result.textContent += " · " + get("parent").value + " · " + get("mail").value
      if (get("notes").value) result.textContent += " · " + get("notes").value
    }
  }
}

window.onpageshow = function (event) {
  if (event.persisted) location.reload()
}
