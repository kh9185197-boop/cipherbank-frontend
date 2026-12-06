export default function cleanInput(name, value) {
  if (name === "firstName" || name === "lastName") return value.replace(/[^A-Za-z' -]/g, "");
  if (name === "username") return value.replace(/[^A-Za-z0-9_.-]/g, "");
  if (name === "pin" || name === "confirmPin") return value.replace(/\D/g, "").slice(0, 4);
  return value;
}
