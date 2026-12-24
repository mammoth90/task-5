const patterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  name: /^.{1,}$/,
  password: /^.{1,}$/,
};
const inputs = document.querySelectorAll("input");
const button = document.querySelector("button");

const validate = (input) => {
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

      button.disabled = !Array.from(inputs).every(validate);
    });
  });
}
