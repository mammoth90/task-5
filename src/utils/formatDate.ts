const formatDate = (date: string) => {
  return new Date(date).toLocaleString("en-EN", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

export default formatDate;
