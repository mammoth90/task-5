const patterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  name: /^.{1,}$/,
  password: /^.{1,}$/,
};
const inputs = document.querySelectorAll("input");
const button = document.querySelector("button");
const confirmation = document.getElementById("password-repeat");
const password = confirmation?.form.elements.namedItem("newPassword")
  ?? confirmation?.form.elements.namedItem("password");

const validate = (input) => {
  if (input === confirmation) return input.value === password.value;
  const pattern = patterns[input.name];
  if (!pattern) return true;

  const value = input.type === "password" ? input.value : input.value.trim();

  return pattern.test(value);
};
if (inputs && button) {
  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      const isValid = validate(input);

      input.classList.toggle("is-invalid", !isValid);
      input.classList.toggle("is-valid", isValid);

      if (input === password && confirmation.value) {
        const matches = validate(confirmation);
        confirmation.classList.toggle("is-invalid", !matches);
        confirmation.classList.toggle("is-valid", matches);
      }
      button.disabled = !Array.from(inputs).every(validate);
    });
  });
}

if (confirmation) {
  const checkMatch = () => {
    confirmation.required = password.required || password.value !== "";
    confirmation.setCustomValidity(validate(confirmation) ? "" : "Passwords do not match");
  };
  password.addEventListener("input", checkMatch);
  confirmation.addEventListener("input", checkMatch);
}
