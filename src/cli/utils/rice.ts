export function ricePrompt(
  name: string,
  message: string,
  defaultValue?: number
): {
  name: string;
  message: string;
  type: "input";
  default?: number;
  validate: (value: string) => true | string;
} {
  return {
    name,
    message,
    type: "input",
    default: defaultValue,
    validate: (value: string) => {
      const parsed = Number(String(value).trim());
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return "Use 1-5";
      }
      return true;
    },
  };
}
