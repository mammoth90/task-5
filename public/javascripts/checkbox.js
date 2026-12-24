const mainCheckBox = document.querySelector("#selectAll");
const allCheckBox = document.querySelectorAll('input[name="userIds"]');
const toolbar = document.querySelectorAll('button[name="toolBar"]');

if (mainCheckBox && allCheckBox && toolbar) {
  mainCheckBox.addEventListener("change", () => {
    allCheckBox.forEach((c) => (c.checked = mainCheckBox.checked));
    updateToolbar();
  });

  const updateToolbar = () => {
    const hasChacked = Array.from(allCheckBox).some((c) => c.checked === true);

    toolbar.forEach((t) => {
      t.disabled = !hasChacked;
    });
  };

  allCheckBox.forEach((c) => {
    c.addEventListener("change", updateToolbar);
  });

  updateToolbar();
}
