const mainCheckBox = document.querySelector("#selectAll");
const allCheckBox = document.querySelectorAll('input[name="userIds"]');
if (mainCheckBox && allCheckBox) {
  mainCheckBox.addEventListener("change", () => {
    allCheckBox.forEach((c) => (c.checked = mainCheckBox.checked));
  });
}
