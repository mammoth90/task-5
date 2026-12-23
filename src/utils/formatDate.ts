const formatDate = (date: string) => {
  return new Date(date).toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

export default formatDate;
